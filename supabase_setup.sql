-- ============================================================================
-- منصة تميّز | كورس المستكشف الرقمي — تهيئة قاعدة بيانات Supabase (Production)
-- انسخ هذا الملف بالكامل وشغّله مرة واحدة داخل Supabase SQL Editor
-- ============================================================================

-- 1) التأكد من تفعيل الإضافات المطلوبة
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

-- 2) جدول الحسابات والملفات الشخصية (profiles)
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text NOT NULL UNIQUE,
  role text NOT NULL DEFAULT 'student' CHECK (role IN ('admin', 'student')),
  age_group text NOT NULL DEFAULT 'kids' CHECK (age_group IN ('kids', 'teens')),
  student_password text NOT NULL DEFAULT '',
  xp integer NOT NULL DEFAULT 0 CHECK (xp >= 0),
  current_level integer NOT NULL DEFAULT 1 CHECK (current_level BETWEEN 1 AND 5),
  avatar jsonb NOT NULL DEFAULT '{"base":"warm","hair":"short","outfit":"hoodie","accessory":"glasses","bg":"sky"}'::jsonb,
  earned_badges text[] NOT NULL DEFAULT '{}'::text[],
  completed_knowledge_checks integer[] NOT NULL DEFAULT '{}'::integer[],
  daily_challenge_solved_ids text[] NOT NULL DEFAULT '{}'::text[],
  lesson1_discovery_task jsonb,
  lesson1_challenge_solved boolean NOT NULL DEFAULT false,
  saved_idea jsonb,
  upgraded_project jsonb,
  final_project jsonb,
  graduation_date date,
  certificate_id text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 3) جدول تقدم الطالب الفردي (student_sessions) — 8 سيشنات مستقلة لكل طالب (1-on-1)
CREATE TABLE IF NOT EXISTS public.student_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  session_number integer NOT NULL CHECK (session_number BETWEEN 1 AND 8),
  status text NOT NULL DEFAULT 'locked' CHECK (status IN ('locked', 'unlocked', 'completed')),
  completed_levels integer[] NOT NULL DEFAULT '{}'::integer[],
  unlocked_levels integer[] NOT NULL DEFAULT '{1}'::integer[],
  locked_levels integer[] NOT NULL DEFAULT '{}'::integer[],
  next_session_at timestamptz,
  admin_notes text NOT NULL DEFAULT '',
  earned_xp integer NOT NULL DEFAULT 0 CHECK (earned_xp >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (student_id, session_number)
);

-- 4) جدول تسليمات الواجبات والتحديات (submissions)
CREATE TABLE IF NOT EXISTS public.submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  session_number integer NOT NULL CHECK (session_number BETWEEN 1 AND 8),
  level_number integer NOT NULL DEFAULT 0,
  task_title text NOT NULL,
  task_type text NOT NULL,
  answer_text text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'needs_revision')),
  admin_feedback text NOT NULL DEFAULT '',
  bonus_xp integer NOT NULL DEFAULT 0 CHECK (bonus_xp >= 0),
  bonus_awarded boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (student_id, session_number, level_number)
);

-- 5) الفهارس لتحسين الأداء
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_role_age_group ON public.profiles(role, age_group);
CREATE INDEX IF NOT EXISTS idx_student_sessions_student ON public.student_sessions(student_id, session_number);
CREATE INDEX IF NOT EXISTS idx_submissions_student ON public.submissions(student_id, session_number);
CREATE INDEX IF NOT EXISTS idx_submissions_status ON public.submissions(status);

-- 6) دالة تحديث updated_at تلقائياً
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_student_sessions_updated_at ON public.student_sessions;
CREATE TRIGGER trg_student_sessions_updated_at
  BEFORE UPDATE ON public.student_sessions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_submissions_updated_at ON public.submissions;
CREATE TRIGGER trg_submissions_updated_at
  BEFORE UPDATE ON public.submissions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 7) دالة التحقق من صلاحية الأدمن بأمان
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = (SELECT auth.uid())
      AND role = 'admin'
  );
$$;

-- 8) حماية عمود role ومنع ترقية الصلاحية من الطالب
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

DROP TRIGGER IF EXISTS trg_protect_profile_role ON public.profiles;
CREATE TRIGGER trg_protect_profile_role
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_profile_role();

-- 9) تهيئة البروفايل والـ 8 سيشنات تلقائياً عند إضافة مستخدم جديد في auth.users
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

  -- توليد 8 سيشنات مستقلة للطالب (السيشن 1 مفتوحة والباقي مغلق)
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

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 10) دالة آمنة للأدمن لإنشاء حساب طالب جديد + 8 سيشنات دون الخروج من جلسة الأدمن
DROP FUNCTION IF EXISTS public.admin_create_student(text, text, text, timestamptz);
DROP FUNCTION IF EXISTS public.admin_create_student(text, text, text, timestamptz, text);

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

-- 11) تفعيل سياسات الحماية (RLS) وصلاحيات الجداول
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles, public.student_sessions, public.submissions TO authenticated;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;

-- سياسات profiles
DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_own_or_admin"
  ON public.profiles FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = id OR public.is_admin());

DROP POLICY IF EXISTS "profiles_update_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_update_own_or_admin"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = id OR public.is_admin())
  WITH CHECK ((SELECT auth.uid()) = id OR public.is_admin());

-- سياسات student_sessions
DROP POLICY IF EXISTS "sessions_select_own_or_admin" ON public.student_sessions;
CREATE POLICY "sessions_select_own_or_admin"
  ON public.student_sessions FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = student_id OR public.is_admin());

DROP POLICY IF EXISTS "sessions_insert_admin" ON public.student_sessions;
CREATE POLICY "sessions_insert_admin"
  ON public.student_sessions FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin() OR (SELECT auth.uid()) = student_id);

DROP POLICY IF EXISTS "sessions_update_own_or_admin" ON public.student_sessions;
CREATE POLICY "sessions_update_own_or_admin"
  ON public.student_sessions FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = student_id OR public.is_admin())
  WITH CHECK ((SELECT auth.uid()) = student_id OR public.is_admin());

DROP POLICY IF EXISTS "sessions_delete_admin" ON public.student_sessions;
CREATE POLICY "sessions_delete_admin"
  ON public.student_sessions FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- سياسات submissions
DROP POLICY IF EXISTS "submissions_select_own_or_admin" ON public.submissions;
CREATE POLICY "submissions_select_own_or_admin"
  ON public.submissions FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = student_id OR public.is_admin());

DROP POLICY IF EXISTS "submissions_insert_own_or_admin" ON public.submissions;
CREATE POLICY "submissions_insert_own_or_admin"
  ON public.submissions FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = student_id OR public.is_admin());

DROP POLICY IF EXISTS "submissions_update_own_or_admin" ON public.submissions;
CREATE POLICY "submissions_update_own_or_admin"
  ON public.submissions FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = student_id OR public.is_admin())
  WITH CHECK ((SELECT auth.uid()) = student_id OR public.is_admin());

DROP POLICY IF EXISTS "submissions_delete_admin" ON public.submissions;
CREATE POLICY "submissions_delete_admin"
  ON public.submissions FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 12) إنشاء حساب الأدمن الرئيسي (م. خالد محمد) تلقائياً إذا لم يكن موجوداً
DO $$
DECLARE
  v_admin_id uuid := gen_random_uuid();
  v_admin_email text := 'admin@tamayyuz.app';
BEGIN
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE lower(email) = v_admin_email) THEN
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
      v_admin_id,
      'authenticated',
      'authenticated',
      v_admin_email,
      extensions.crypt('Admin@1234', extensions.gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"],"role":"admin"}'::jsonb,
      '{"full_name":"م. خالد محمد"}'::jsonb,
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
      v_admin_id,
      v_admin_id::text,
      jsonb_build_object('sub', v_admin_id::text, 'email', v_admin_email, 'email_verified', true),
      'email',
      now(),
      now(),
      now()
    );
  END IF;
END;
$$;
