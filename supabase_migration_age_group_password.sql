-- ============================================================================
-- ترقية قاعدة البيانات: إضافة فئة الطالب (age_group: kids / teens)
-- وحفظ الرقم السري الإداري للعرض في لوحة التحكم
-- انسخ هذا الملف وشغّله مرة واحدة داخل Supabase SQL Editor
-- ============================================================================

-- 1) إضافة العمودين لجدول public.profiles بأمان (بدون مسح أي بيانات حالية)
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS age_group text NOT NULL DEFAULT 'kids',
  ADD COLUMN IF NOT EXISTS student_password text NOT NULL DEFAULT '';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'profiles_age_group_check'
      AND conrelid = 'public.profiles'::regclass
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_age_group_check CHECK (age_group IN ('kids', 'teens'));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_profiles_role_age_group
  ON public.profiles(role, age_group);

-- 2) تحديث دالة حماية الأعمدة بحيث لا يستطيع الطالب تغيير فئته أو كلمته السرية بنفسه
CREATE OR REPLACE FUNCTION public.protect_profile_role()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    NEW.role = OLD.role;
    NEW.email = OLD.email;
    NEW.age_group = OLD.age_group;
    NEW.student_password = OLD.student_password;
  END IF;
  RETURN NEW;
END;
$$;

-- 3) تحديث trigger إنشاء المستخدم ليحفظ الفئة والرقم السري عند التسجيل
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_role text;
  v_name text;
  v_age_group text;
  v_student_password text;
  v_sess integer;
BEGIN
  v_role := COALESCE(NULLIF(NEW.raw_app_meta_data ->> 'role', ''), 'student');
  IF v_role NOT IN ('admin', 'student') THEN
    v_role := 'student';
  END IF;

  v_name := COALESCE(
    NULLIF(NEW.raw_user_meta_data ->> 'full_name', ''),
    split_part(COALESCE(NEW.email, 'طالب'), '@', 1)
  );

  v_age_group := lower(trim(COALESCE(NULLIF(NEW.raw_user_meta_data ->> 'age_group', ''), 'kids')));
  IF v_age_group NOT IN ('kids', 'teens') THEN
    v_age_group := 'kids';
  END IF;

  v_student_password := COALESCE(NEW.raw_user_meta_data ->> 'student_password', '');

  INSERT INTO public.profiles (id, full_name, email, role, age_group, student_password)
  VALUES (NEW.id, v_name, COALESCE(NEW.email, ''), v_role, v_age_group, v_student_password)
  ON CONFLICT (id) DO NOTHING;

  IF v_role = 'student' THEN
    FOR v_sess IN 1..8 LOOP
      INSERT INTO public.student_sessions (student_id, session_number, status, unlocked_levels)
      VALUES (
        NEW.id,
        v_sess,
        CASE WHEN v_sess = 1 THEN 'unlocked' ELSE 'locked' END,
        '{1}'::integer[]
      )
      ON CONFLICT (student_id, session_number) DO NOTHING;
    END LOOP;
  END IF;

  RETURN NEW;
END;
$$;

-- 4) تنظيف أي نسخ سابقة من admin_create_student ثم إنشاؤها بالتوقيع المعتمد
DO $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT p.oid::regprocedure AS sig
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.proname = 'admin_create_student'
  LOOP
    EXECUTE 'DROP FUNCTION IF EXISTS ' || r.sig;
  END LOOP;
END $$;

CREATE OR REPLACE FUNCTION public.admin_create_student(
  p_full_name text,
  p_email text,
  p_password text,
  p_next_session_at timestamptz DEFAULT NULL,
  p_age_group text DEFAULT 'kids'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id uuid := gen_random_uuid();
  v_clean_email text := lower(trim(COALESCE(p_email, '')));
  v_clean_name text := trim(COALESCE(p_full_name, ''));
  v_age_group text := lower(trim(COALESCE(NULLIF(p_age_group, ''), 'kids')));
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'غير مصرح: صلاحية المدرب مطلوبة لإضافة طالب.';
  END IF;

  IF v_age_group NOT IN ('kids', 'teens') THEN
    RAISE EXCEPTION 'يرجى اختيار فئة صحيحة للطالب (الصغيرين أو الكبار).';
  END IF;

  IF length(v_clean_name) < 2 THEN
    RAISE EXCEPTION 'يرجى إدخال اسم الطالب بشكل صحيح.';
  END IF;

  IF v_clean_email = '' OR position('@' IN v_clean_email) = 0 THEN
    RAISE EXCEPTION 'يرجى إدخال بريد إلكتروني صحيح.';
  END IF;

  IF length(COALESCE(p_password, '')) < 6 THEN
    RAISE EXCEPTION 'يجب أن تكون كلمة المرور 6 أحرف على الأقل.';
  END IF;

  IF EXISTS (SELECT 1 FROM auth.users WHERE lower(email) = v_clean_email) THEN
    RAISE EXCEPTION 'هذا البريد الإلكتروني مسجل بالفعل.';
  END IF;

  INSERT INTO auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at,
    confirmation_token,
    recovery_token,
    email_change_token_new,
    email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    v_user_id,
    'authenticated',
    'authenticated',
    v_clean_email,
    extensions.crypt(p_password, extensions.gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"],"role":"student"}'::jsonb,
    jsonb_build_object(
      'full_name', v_clean_name,
      'age_group', v_age_group,
      'student_password', p_password
    ),
    now(),
    now(),
    '',
    '',
    '',
    ''
  );

  INSERT INTO auth.identities (
    id,
    user_id,
    provider_id,
    identity_data,
    provider,
    last_sign_in_at,
    created_at,
    updated_at
  ) VALUES (
    gen_random_uuid(),
    v_user_id,
    v_user_id::text,
    jsonb_build_object('sub', v_user_id::text, 'email', v_clean_email, 'email_verified', true),
    'email',
    now(),
    now(),
    now()
  );

  UPDATE public.profiles
  SET age_group = v_age_group,
      student_password = p_password
  WHERE id = v_user_id;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'learning_track'
  ) THEN
    EXECUTE 'UPDATE public.profiles SET learning_track = $1 WHERE id = $2'
      USING CASE WHEN v_age_group = 'teens' THEN 'older' ELSE 'younger' END, v_user_id;
  END IF;

  IF p_next_session_at IS NOT NULL THEN
    UPDATE public.student_sessions
    SET next_session_at = p_next_session_at
    WHERE student_id = v_user_id AND session_number = 1;
  END IF;

  RETURN jsonb_build_object(
    'id', v_user_id,
    'full_name', v_clean_name,
    'email', v_clean_email,
    'age_group', v_age_group
  );
END;
$$;

REVOKE ALL ON FUNCTION public.admin_create_student(text, text, text, timestamptz, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_create_student(text, text, text, timestamptz, text) TO authenticated;

-- 5) تحديث Schema Cache لـ PostgREST فوراً
NOTIFY pgrst, 'reload schema';
