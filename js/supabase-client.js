/* ==========================================================================
   TAMAYYUZ | التميّز — Supabase Production Data & Auth Client
   ========================================================================== */

window.TAMAYYUZ_DB = (() => {
  const SUPABASE_URL = 'https://zuzfnbosabbfxavpihem.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_U62MUnuiecLxTNstkPWcoA_erF11yBU';

  let client = null;

  function getClient() {
    if (client) return client;
    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
      throw new Error('تعذّر تحميل مكتبة الاتصال بـ Supabase. يرجى التحقق من الاتصال بالإنترنت وإعادة تحميل الصفحة.');
    }
    client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    });
    return client;
  }

  function translateError(err, fallbackMsg = 'حدث خطأ أثناء الاتصال بقاعدة البيانات.') {
    if (!err) return fallbackMsg;
    const msg = (err.message || err.error_description || '').toLowerCase();
    if (msg.includes('invalid login credentials')) {
      return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
    }
    if (msg.includes('email not confirmed')) {
      return 'يرجى تأكيد البريد الإلكتروني أولاً من خلال بريدك الوارد.';
    }
    if (msg.includes('pgrst205') || msg.includes('could not find the table')) {
      return 'جداول قاعدة البيانات غير مهيأة بعد في Supabase. يرجى تشغيل ملف supabase_setup.sql في SQL Editor.';
    }
    if (msg.includes('row-level security') || msg.includes('permission denied')) {
      return 'ليست لديك صلاحية لتنفيذ هذه العملية.';
    }
    if (msg.includes('already') || msg.includes('duplicate')) {
      return 'هذا البريد الإلكتروني مسجل بالفعل.';
    }
    if (err.message && /[\u0600-\u06FF]/.test(err.message)) {
      return err.message;
    }
    return err.message || fallbackMsg;
  }

  async function signIn(email, password) {
    const sb = getClient();
    const { data, error } = await sb.auth.signInWithPassword({
      email: String(email || '').trim().toLowerCase(),
      password: String(password || '')
    });
    if (error) throw new Error(translateError(error));
    return data;
  }

  async function signOut() {
    const sb = getClient();
    const { error } = await sb.auth.signOut();
    if (error) throw new Error(translateError(error));
  }

  async function getSession() {
    const sb = getClient();
    const { data, error } = await sb.auth.getSession();
    if (error) throw new Error(translateError(error));
    return data.session || null;
  }

  function resolveAgeGroup(profile) {
    if (!profile) return 'kids';
    if (profile.age_group === 'teens' || profile.learning_track === 'older') return 'teens';
    return 'kids';
  }

  // Convert DB rows (profile + student_sessions + submissions) into normalized Student Progress object
  function mapStudentBundle(profile, sessionsRows, submissionsRows) {
    const sessionsByNum = {};
    const unlockedLessons = [];
    const manuallyLockedLessons = [];
    const completedLessons = [];
    const completedMissions = {};
    const unlockedMissionLevels = {};
    const manuallyLockedLevels = {};

    (sessionsRows || []).forEach((row) => {
      const n = Number(row.session_number);
      sessionsByNum[n] = row;
      if (row.status === 'completed') {
        completedLessons.push(n);
        unlockedLessons.push(n);
      } else if (row.status === 'unlocked') {
        unlockedLessons.push(n);
      } else {
        manuallyLockedLessons.push(n);
      }
      completedMissions[n] = Array.isArray(row.completed_levels) ? [...row.completed_levels] : [];
      unlockedMissionLevels[n] = Array.isArray(row.unlocked_levels) ? [...row.unlocked_levels] : [1];
      manuallyLockedLevels[n] = Array.isArray(row.locked_levels) ? [...row.locked_levels] : [];
    });

    const submittedResponses = (submissionsRows || []).map((s) => ({
      id: s.id,
      studentId: s.student_id,
      lessonId: s.session_number,
      level: s.level_number,
      title: s.task_title,
      type: s.task_type,
      answerText: s.answer_text,
      submittedAt: (s.created_at || '').split('T')[0],
      status: s.status,
      instructorNote: s.admin_feedback || '',
      bonusXp: s.bonus_xp || 0,
      bonusAwarded: Boolean(s.bonus_awarded)
    }));

    return {
      id: profile.id,
      fullName: profile.full_name,
      email: profile.email,
      role: profile.role,
      ageGroup: resolveAgeGroup(profile),
      studentPassword: profile.student_password || '',
      xp: Number(profile.xp || 0),
      currentLevel: Number(profile.current_level || 1),
      avatar: profile.avatar || {
        base: 'warm',
        hair: 'short',
        outfit: 'hoodie',
        accessory: 'glasses',
        bg: 'sky'
      },
      earnedBadges: Array.isArray(profile.earned_badges) ? [...profile.earned_badges] : [],
      completedKnowledgeChecks: Array.isArray(profile.completed_knowledge_checks)
        ? [...profile.completed_knowledge_checks]
        : [],
      dailyChallengeSolvedIds: Array.isArray(profile.daily_challenge_solved_ids)
        ? [...profile.daily_challenge_solved_ids]
        : [],
      lesson1DiscoveryTask: profile.lesson1_discovery_task || null,
      lesson1ChallengeSolved: Boolean(profile.lesson1_challenge_solved),
      savedIdea: profile.saved_idea || null,
      upgradedProject: profile.upgraded_project || null,
      finalProject: profile.final_project || null,
      graduationDate: profile.graduation_date || null,
      certificateId: profile.certificate_id || null,
      sessionsByNum,
      unlockedLessons,
      manuallyLockedLessons,
      completedLessons,
      completedMissions,
      unlockedMissionLevels,
      manuallyLockedLevels,
      submittedResponses
    };
  }

  async function fetchMyProfile(userId) {
    const sb = getClient();
    const { data, error } = await sb
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    if (error) throw new Error(translateError(error, 'تعذّر تحميل بيانات الحساب.'));
    return data;
  }

  async function ensureStudentSessions(studentId, existingRows) {
    const existingNums = new Set((existingRows || []).map((r) => Number(r.session_number)));
    const missing = [];
    for (let n = 1; n <= 8; n++) {
      if (!existingNums.has(n)) {
        missing.push({
          student_id: studentId,
          session_number: n,
          status: n === 1 ? 'unlocked' : 'locked',
          unlocked_levels: [1]
        });
      }
    }
    if (missing.length === 0) return existingRows;

    const sb = getClient();
    const { error } = await sb.from('student_sessions').insert(missing);
    if (error) throw new Error(translateError(error));

    const { data, error: refetchErr } = await sb
      .from('student_sessions')
      .select('*')
      .eq('student_id', studentId)
      .order('session_number', { ascending: true });
    if (refetchErr) throw new Error(translateError(refetchErr));
    return data || [];
  }

  async function fetchStudentBundle(studentId) {
    const sb = getClient();
    const [profRes, sessRes, subRes] = await Promise.all([
      sb.from('profiles').select('*').eq('id', studentId).single(),
      sb.from('student_sessions').select('*').eq('student_id', studentId).order('session_number', { ascending: true }),
      sb.from('submissions').select('*').eq('student_id', studentId).order('created_at', { ascending: false })
    ]);

    if (profRes.error) throw new Error(translateError(profRes.error));
    if (sessRes.error) throw new Error(translateError(sessRes.error));
    if (subRes.error) throw new Error(translateError(subRes.error));

    let sessionsRows = sessRes.data || [];
    if (profRes.data.role === 'student' && sessionsRows.length < 8) {
      sessionsRows = await ensureStudentSessions(studentId, sessionsRows);
    }

    return mapStudentBundle(profRes.data, sessionsRows, subRes.data || []);
  }

  async function updateProfileFields(studentId, patch) {
    const sb = getClient();
    const { data, error } = await sb
      .from('profiles')
      .update(patch)
      .eq('id', studentId)
      .select('*')
      .single();
    if (error) throw new Error(translateError(error, 'تعذّر حفظ التعديلات على الملف الشخصي.'));
    return data;
  }

  async function updateStudentSession(studentId, sessionNumber, patch) {
    const sb = getClient();
    const { data, error } = await sb
      .from('student_sessions')
      .update(patch)
      .eq('student_id', studentId)
      .eq('session_number', sessionNumber)
      .select('*')
      .single();
    if (error) throw new Error(translateError(error, 'تعذّر تحديث حالة الجلسة.'));
    return data;
  }

  async function upsertSubmission(studentId, sessionNumber, levelNumber, payload) {
    const sb = getClient();
    const { data, error } = await sb
      .from('submissions')
      .upsert(
        {
          student_id: studentId,
          session_number: sessionNumber,
          level_number: levelNumber,
          task_title: payload.taskTitle,
          task_type: payload.taskType,
          answer_text: payload.answerText
        },
        { onConflict: 'student_id,session_number,level_number' }
      )
      .select('*')
      .single();
    if (error) throw new Error(translateError(error, 'تعذّر إرسال التسليم إلى قاعدة البيانات.'));
    return data;
  }

  // ========================================================================
  // ADMIN METHODS
  // ========================================================================
  async function fetchAdminDataset() {
    const sb = getClient();
    const [profRes, sessRes, subRes] = await Promise.all([
      sb.from('profiles').select('*').eq('role', 'student').order('created_at', { ascending: true }),
      sb.from('student_sessions').select('*').order('session_number', { ascending: true }),
      sb.from('submissions').select('*').order('created_at', { ascending: false })
    ]);

    if (profRes.error) throw new Error(translateError(profRes.error));
    if (sessRes.error) throw new Error(translateError(sessRes.error));
    if (subRes.error) throw new Error(translateError(subRes.error));

    const studentsMap = {};
    const roster = (profRes.data || []).map((prof) => {
      const stSessions = (sessRes.data || []).filter((s) => s.student_id === prof.id);
      const stSubs = (subRes.data || []).filter((s) => s.student_id === prof.id);
      studentsMap[prof.id] = mapStudentBundle(prof, stSessions, stSubs);
      return {
        id: prof.id,
        name: prof.full_name,
        email: prof.email,
        ageGroup: resolveAgeGroup(prof),
        studentPassword: prof.student_password || '',
        createdAt: prof.created_at
      };
    });

    return { roster, studentsMap };
  }

  async function adminCreateStudent({ fullName, email, password, ageGroup, nextSessionAt }) {
    const sb = getClient();
    const cleanGroup = ageGroup === 'teens' ? 'teens' : 'kids';
    const { data, error } = await sb.rpc('admin_create_student', {
      p_full_name: fullName,
      p_email: email,
      p_password: password,
      p_next_session_at: nextSessionAt || null,
      p_age_group: cleanGroup
    });
    if (!error) return data;

    const msg = (error.message || '').toLowerCase();
    const hint = (error.hint || '').toLowerCase();
    const isOldSignature =
      msg.includes('p_learning_track') ||
      hint.includes('p_learning_track') ||
      error.code === 'PGRST202' ||
      msg.includes('could not find the function');

    if (isOldSignature) {
      const legacyTrack = cleanGroup === 'teens' ? 'older' : 'younger';
      const { data: legacyData, error: legacyErr } = await sb.rpc('admin_create_student', {
        p_full_name: fullName,
        p_email: email,
        p_password: password,
        p_next_session_at: nextSessionAt || null,
        p_learning_track: legacyTrack
      });
      if (!legacyErr && legacyData && legacyData.id) {
        try {
          await sb.from('profiles').update({ age_group: cleanGroup }).eq('id', legacyData.id);
        } catch (_) {
          // Non-fatal fallback
        }
        return legacyData;
      }
      if (legacyErr) {
        throw new Error(translateError(legacyErr, 'تعذّر إنشاء حساب الطالب.'));
      }
    }

    throw new Error(translateError(error, 'تعذّر إنشاء حساب الطالب.'));
  }

  async function adminReviewSubmission(submissionId, studentId, { status, adminFeedback, awardBonusXP }) {
    const sb = getClient();
    const { data: existingSub, error: fetchErr } = await sb
      .from('submissions')
      .select('*')
      .eq('id', submissionId)
      .single();
    if (fetchErr) throw new Error(translateError(fetchErr));

    const bonusAmount = Number(awardBonusXP || 0);
    const shouldAward = status === 'approved' && !existingSub.bonus_awarded && bonusAmount > 0;

    const { data: updatedSub, error: upErr } = await sb
      .from('submissions')
      .update({
        status,
        admin_feedback: adminFeedback || '',
        bonus_awarded: existingSub.bonus_awarded || shouldAward,
        bonus_xp: shouldAward ? bonusAmount : existingSub.bonus_xp
      })
      .eq('id', submissionId)
      .select('*')
      .single();
    if (upErr) throw new Error(translateError(upErr));

    if (shouldAward) {
      const prof = await fetchMyProfile(studentId);
      const newXP = Math.max(0, Number(prof.xp || 0) + bonusAmount);
      const levelInfo = window.TAMAYYUZ_DATA.getExplorerLevelInfo(newXP);
      await updateProfileFields(studentId, {
        xp: newXP,
        current_level: levelInfo.current.level
      });
    }

    return { updatedSub, awardedXP: shouldAward ? bonusAmount : 0 };
  }

  return {
    SUPABASE_URL,
    getClient,
    translateError,
    signIn,
    signOut,
    getSession,
    fetchMyProfile,
    fetchStudentBundle,
    updateProfileFields,
    updateStudentSession,
    upsertSubmission,
    fetchAdminDataset,
    adminCreateStudent,
    adminReviewSubmission
  };
})();
