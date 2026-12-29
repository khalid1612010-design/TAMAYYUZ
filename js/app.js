/* ==========================================================================
   TAMAYYUZ | التميّز — Core Application Controller (Supabase Production)
   ========================================================================== */

(() => {
  const DATA = window.TAMAYYUZ_DATA;
  const AVATAR = window.TAMAYYUZ_AVATAR;
  const MAP = window.TAMAYYUZ_MAP;
  const DB = window.TAMAYYUZ_DB;
  const AI_LAB = window.TAMAYYUZ_AI_LAB;

  let state = {
    currentUser: null,
    activeView: 'dashboard',
    activeBookLessonId: 1,
    activeMissionLessonId: 1,
    activeMissionLevel: 1,
    instructorSettings: {
      zoomTeachingMode: false,
      targetStudentId: null,
      selectedStudentId: null,
      reviewFilter: 'all'
    },
    roster: [],
    students: {}
  };

  // Ephemeral UI interaction state (does not need persistence)
  let uiState = {
    avatarTab: 'bases',
    l1Screen: 1,
    l1InstructorTrack: 'kids',
    l1PixelZoom: 1,
    l1ClassQuestionOpen: false,
    l1ActiveStage: 'input',
    l1LightSwitchOn: false,
    l1MessageSent: false,
    l1DiscoveryDraft: [
      { device: '', input: '', output: '' },
      { device: '', input: '', output: '' },
      { device: '', input: '', output: '' }
    ],
    l1ChallengeSelected: null,
    l1ChallengeFeedback: null,
    l2Screen: 1,
    l2ClassQuestionOpen: false,
    l2PredictGameSelected: null,
    l2QuickChallengeDraft: '',
    l2QuickChallengeDone: false,
    l2HomeMissionDraft: [
      { app: '', role: '' },
      { app: '', role: '' },
      { app: '', role: '' }
    ],
    l3Screen: 1,
    l3SandwichDraft: '',
    l3SandwichOpen: false,
    l3PlanetDraft: '',
    l3PlanetFeedback: null,
    l3PlanetHintOpen: false,
    l3ClassQuestionOpen: false,
    l3P3AnswerDraft: '',
    l3P3AnswerFeedback: null,
    l3LabScenario: 'story',
    l3LabStage: 'lazy',
    l3LabCompareMode: false,
    l3HomeMissionDraft: [
      { prompt: '', dish: '' },
      { prompt: '', dish: '' },
      { prompt: '', dish: '' }
    ],
    l4Screen: 1,
    l4MysteryOpen: false,
    l4ThinkDraft: '',
    l4ThinkOpen: false,
    l4LieSelected: null,
    l4LabInspected: {},
    l4LabVerdicts: {},
    l4HomeMissionDraft: [
      { question: '', reply: '', verdict: '✅ اكتشف الخطأ وصححه' },
      { question: '', reply: '', verdict: '✅ اكتشف الخطأ وصححه' },
      { question: '', reply: '', verdict: '✅ اكتشف الخطأ وصححه' }
    ],
    l5Screen: 1,
    l5Understood: {},
    l5RiddleOpen: false,
    l5P1ThinkDraft: '',
    l5P1ThinkDone: false,
    l5P2ThinkOpen: false,
    l5HeroDraft: {
      name: '',
      look: '',
      trait: '',
      setting: '',
      artStyle: ''
    },
    l6Screen: 1,
    l6Understood: {},
    l6RiddleOpen: false,
    l6P2ThinkDraft: '',
    l6P2ThinkDone: false,
    l6StoryboardRows: null,
    l6QuizSelected: {},
    l6QuizSolved: {},
    l6QuizFeedback: {},
    l7Screen: 1,
    l7Understood: {},
    l7PrivacyClassify: {},
    l7ThinkLoaded: false,
    l7ThinkDraft: '',
    l7ThinkSaved: false,
    l7SafetyChecklist: {},
    l7ScenarioSelected: {},
    l7ScenarioSolved: {},
    l7ScenarioFeedback: {},
    l7HomeSafetyChecks: null,
    l8Screen: 1,
    l8State: null,
    selectedBookAnswer: null,
    bookCheckFeedback: null,
    missionSelectedOption: null,
    missionMatchOrder: [],
    missionMatchSelectedLeft: null,
    missionPairs: {}, // { leftId: rightText }
    missionPromptDraft: '',
    missionHintVisible: false,
    missionFeedback: null,
    ideaDraft: { category: '', title: '', audience: '', aiRole: '', personalTouch: '' },
    upgradeDraft: { titleIdx: null, structureIdx: null, fixIdx: null, personalTouch: '' },
    scenarioAnswers: {},
    finalDraft: { title: '', summary: '', reflection: '' },
    dailySelectedIdx: null,
    dailyFeedback: null,
    activeDailyChallengeIndex: 0
  };

  // DOM References
  const globalLoader = document.getElementById('global-loader');
  const globalLoaderText = document.getElementById('global-loader-text');
  const loginScreen = document.getElementById('login-screen');
  const appShell = document.getElementById('app-shell');
  const loginForm = document.getElementById('login-form');
  const loginEmail = document.getElementById('login-email');
  const loginPassword = document.getElementById('login-password');
  const loginSubmitBtn = document.getElementById('login-submit-btn');
  const loginError = document.getElementById('login-error');
  const togglePasswordBtn = document.getElementById('toggle-password-btn');

  const sidebar = document.getElementById('app-sidebar');
  const sidebarOverlay = document.getElementById('sidebar-overlay');
  const sidebarNav = document.getElementById('sidebar-nav');
  const mobileBottomNav = document.getElementById('mobile-bottom-nav');
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const closeSidebarBtn = document.getElementById('close-sidebar-btn');
  const mobileAvatarSlot = document.getElementById('mobile-avatar-slot');
  const logoutBtn = document.getElementById('logout-btn');

  const topStatsBar = document.getElementById('top-stats-bar');
  const mainContent = document.getElementById('main-content');
  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalBox = document.getElementById('modal-box');
  const toastContainer = document.getElementById('toast-container');

  // ========================================================================
  // HELPERS
  // ========================================================================
  function setGlobalLoading(show, text = 'جاري التحميل...') {
    if (!globalLoader) return;
    if (globalLoaderText && text) globalLoaderText.textContent = text;
    globalLoader.classList.toggle('hidden', !show);
  }

  function formatArabicDateTime(isoStr) {
    if (!isoStr) return '';
    try {
      const d = new Date(isoStr);
      if (Number.isNaN(d.getTime())) return '';
      return d.toLocaleString('ar-EG', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return '';
    }
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getStudentProgress() {
    if (state.currentUser && state.currentUser.role === 'student') {
      return state.students[state.currentUser.id] || DATA.createDefaultStudentProgress();
    }
    const firstId = state.roster && state.roster[0] ? state.roster[0].id : null;
    return (firstId && state.students[firstId]) || DATA.createDefaultStudentProgress();
  }

  function persistState() {
    // No-op: state is persisted directly to Supabase per action
  }

  function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    const icon = type === 'success' ? '✨' : type === 'warning' ? '💡' : '⚠️';
    toast.innerHTML = `<span>${icon}</span><span>${message}</span>`;
    toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3400);
  }

  function openModal(html, wide = false) {
    modalBox.classList.toggle('modal-wide', Boolean(wide));
    modalBox.innerHTML = html;
    modalBackdrop.classList.remove('hidden');
    refreshIcons();
  }

  function closeModal() {
    modalBackdrop.classList.add('hidden');
    modalBox.classList.remove('modal-wide');
    modalBox.innerHTML = '';
  }

  function launchConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    canvas.classList.remove('hidden');

    const colors = ['#3B82F6', '#8B5CF6', '#FACC15', '#34D399', '#F43F5E'];
    const particles = Array.from({ length: 95 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * -canvas.height * 0.5,
      w: 7 + Math.random() * 6,
      h: 10 + Math.random() * 8,
      vx: (Math.random() - 0.5) * 4,
      vy: 3 + Math.random() * 4.5,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.2,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));

    let frame = 0;
    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      frame += 1;
      if (frame < 130) {
        requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        canvas.classList.add('hidden');
      }
    }
    requestAnimationFrame(tick);
  }

  function toggleMobileSidebar(open) {
    if (open) {
      sidebar.classList.add('open');
      sidebarOverlay.classList.remove('hidden');
    } else {
      sidebar.classList.remove('open');
      sidebarOverlay.classList.add('hidden');
    }
  }

  function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // ========================================================================
  // AUTHENTICATION (Supabase Auth)
  // ========================================================================
  async function loadSessionIntoApp(session) {
    if (!session || !session.user) return false;
    const profile = await DB.fetchMyProfile(session.user.id);
    if (!profile) {
      throw new Error('لم يتم العثور على ملف المستخدم في قاعدة البيانات.');
    }

    const appRole = profile.role === 'admin' ? 'instructor' : 'student';
    state.currentUser = {
      id: profile.id,
      email: profile.email || session.user.email || '',
      role: appRole,
      name: profile.full_name || 'مستكشف التميّز',
      title: appRole === 'instructor' ? 'مدرب برنامج المستكشف الرقمي' : 'طالب في برنامج المستكشف الرقمي'
    };

    if (appRole === 'instructor') {
      const dataset = await DB.fetchAdminDataset();
      state.roster = dataset.roster;
      state.students = dataset.studentsMap;
      state.activeView = 'inst-overview';
    } else {
      const bundle = await DB.fetchStudentBundle(profile.id);
      state.roster = [];
      state.students = { [profile.id]: bundle };
      const rec = getRecommendedLesson(bundle);
      state.activeBookLessonId = rec.id;
      state.activeMissionLessonId = rec.id;
      state.activeMissionLevel = 1;
      state.activeView = 'dashboard';
    }
    return true;
  }

  async function attemptLogin(email, password) {
    const cleanEmail = (email || '').trim();
    if (!cleanEmail || !password) {
      loginError.textContent = 'يرجى إدخال البريد الإلكتروني وكلمة المرور.';
      loginError.classList.remove('hidden');
      return;
    }

    loginError.classList.add('hidden');
    if (loginSubmitBtn) {
      loginSubmitBtn.disabled = true;
      loginSubmitBtn.innerHTML = '<span>جاري التحقق والدخول...</span>';
    }
    setGlobalLoading(true, 'جاري تسجيل الدخول وتحميل مسارك...');

    try {
      const authData = await DB.signIn(cleanEmail, password);
      const ok = await loadSessionIntoApp(authData.session || { user: authData.user });
      if (!ok) throw new Error('تعذّر تحميل الجلسة.');
      document.body.classList.remove('zoom-teaching-mode');
      resetLesson1UI();
      resetMissionInteraction();
      enterApp();
      showToast(`أهلاً بك يا ${state.currentUser.name}!`);
    } catch (err) {
      loginError.textContent = DB.translateError(err, 'تعذّر تسجيل الدخول. تحقق من البريد وكلمة المرور.');
      loginError.classList.remove('hidden');
    } finally {
      setGlobalLoading(false);
      if (loginSubmitBtn) {
        loginSubmitBtn.disabled = false;
        loginSubmitBtn.innerHTML = '<span>تسجيل الدخول</span><i data-lucide="arrow-left"></i>';
        refreshIcons();
      }
    }
  }

  async function handleLogout() {
    if (AI_LAB) AI_LAB.unmount();
    setGlobalLoading(true, 'جاري تسجيل الخروج...');
    try {
      await DB.signOut();
    } catch (err) {
      showToast(DB.translateError(err, 'حدث خطأ أثناء تسجيل الخروج.'), 'warning');
    } finally {
      state.currentUser = null;
      state.roster = [];
      state.students = {};
      document.body.classList.remove('zoom-teaching-mode');
      appShell.classList.add('hidden');
      loginScreen.classList.remove('hidden');
      toggleMobileSidebar(false);
      setGlobalLoading(false);
      refreshIcons();
    }
  }

  function enterApp() {
    loginScreen.classList.add('hidden');
    appShell.classList.remove('hidden');
    renderApp();
  }

  // ========================================================================
  // NAVIGATION & TOP BAR
  // ========================================================================
  const STUDENT_NAV_ITEMS = [
    { id: 'dashboard', label: 'الرئيسية', icon: 'home' },
    { id: 'map', label: 'خريطة المغامرة', icon: 'map' },
    { id: 'book', label: 'الكتاب الرقمي', icon: 'book-open' },
    { id: 'missions', label: 'مهامي', icon: 'target' },
    { id: 'achievements', label: 'إنجازاتي', icon: 'award' },
    { id: 'graduation', label: 'شهادة التخرج', icon: 'graduation-cap' },
    { id: 'profile', label: 'ملفي الشخصي', icon: 'user-cog' }
  ];

  const INSTRUCTOR_NAV_ITEMS = [
    { id: 'inst-overview', label: 'نظرة عامة', icon: 'layout-dashboard' },
    { id: 'inst-students', label: 'الطلاب', icon: 'users' },
    { id: 'inst-lessons', label: 'إدارة الدروس', icon: 'sliders' },
    { id: 'inst-reviews', label: 'مراجعة المهام', icon: 'clipboard-check' },
    { id: 'inst-reports', label: 'تقارير التقدم', icon: 'bar-chart-3' },
    { id: 'inst-settings', label: 'الإعدادات', icon: 'settings' }
  ];

  function setView(viewId, extra = {}) {
    if (AI_LAB) AI_LAB.unmount();
    if (extra.bookLessonId) state.activeBookLessonId = extra.bookLessonId;
    if (extra.missionLessonId) {
      state.activeMissionLessonId = extra.missionLessonId;
      resetMissionInteraction();
    }
    if (extra.missionLevel) {
      state.activeMissionLevel = extra.missionLevel;
      resetMissionInteraction();
    }
    if (viewId === 'book' && extra.bookLessonId) {
      uiState.selectedBookAnswer = null;
      uiState.bookCheckFeedback = null;
    }

    state.activeView = viewId;
    persistState();
    toggleMobileSidebar(false);
    renderApp();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetLesson1UI() {
    uiState.l1Screen = 1;
    uiState.l1PixelZoom = 1;
    uiState.l1ClassQuestionOpen = false;
    uiState.l1LightSwitchOn = false;
    uiState.l1MessageSent = false;
    uiState.l1DiscoveryDraft = [
      { device: '', input: '', output: '' },
      { device: '', input: '', output: '' },
      { device: '', input: '', output: '' }
    ];
    uiState.l1ChallengeSelected = null;
    uiState.l1ChallengeFeedback = null;
  }

  function resetMissionInteraction() {
    uiState.missionSelectedOption = null;
    uiState.missionMatchOrder = [];
    uiState.missionMatchSelectedLeft = null;
    uiState.missionPairs = {};
    uiState.missionPromptDraft = '';
    uiState.missionHintVisible = false;
    uiState.missionFeedback = null;
    uiState.ideaDraft = { category: '', title: '', audience: '', aiRole: '', personalTouch: '' };
    uiState.upgradeDraft = { titleIdx: null, structureIdx: null, fixIdx: null, personalTouch: '' };
    uiState.scenarioAnswers = {};
    uiState.finalDraft = { title: '', summary: '', reflection: '' };
  }

  function renderNavigation() {
    const isInstructor = state.currentUser && state.currentUser.role === 'instructor';
    const items = isInstructor ? INSTRUCTOR_NAV_ITEMS : STUDENT_NAV_ITEMS;
    const progress = getStudentProgress();
    const isGraduated = progress.completedLessons.includes(8);

    const pendingReviewsCount = isInstructor
      ? state.roster.reduce((sum, r) => {
          const p = state.students[r.id];
          const c = p && Array.isArray(p.submittedResponses)
            ? p.submittedResponses.filter((s) => s.status === 'pending').length
            : 0;
          return sum + c;
        }, 0)
      : 0;

    sidebarNav.innerHTML = items
      .map((item) => {
        let badge = '';
        if (!isInstructor && item.id === 'achievements') {
          badge = `<span class="nav-badge">${progress.earnedBadges.length}/8</span>`;
        } else if (!isInstructor && item.id === 'graduation') {
          badge = `<span class="nav-badge">${isGraduated ? 'مفتوحة 🎓' : '🔒'}</span>`;
        } else if (isInstructor && item.id === 'inst-reviews' && pendingReviewsCount > 0) {
          badge = `<span class="nav-badge">${pendingReviewsCount}</span>`;
        }
        return `
          <button type="button" class="nav-item ${state.activeView === item.id ? 'active' : ''}" data-nav="${item.id}">
            <i data-lucide="${item.icon}"></i>
            <span>${item.label}</span>
            ${badge}
          </button>
        `;
      })
      .join('');

    // Mobile Bottom Nav (primary items for student, or primary 5 for instructor)
    const mobileItems = isInstructor
      ? items.slice(0, 5)
      : [
          STUDENT_NAV_ITEMS[0],
          STUDENT_NAV_ITEMS[1],
          STUDENT_NAV_ITEMS[2],
          STUDENT_NAV_ITEMS[3],
          isGraduated ? STUDENT_NAV_ITEMS[5] : STUDENT_NAV_ITEMS[6]
        ];

    mobileBottomNav.innerHTML = mobileItems
      .map(
        (item) => `
          <button type="button" class="mobile-nav-btn ${state.activeView === item.id ? 'active' : ''}" data-nav="${item.id}">
            <i data-lucide="${item.icon}"></i>
            <span>${item.label.split(' ')[0]}</span>
          </button>
        `
      )
      .join('');

    // Bind nav events
    document.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => setView(btn.dataset.nav));
    });
  }

  function renderTopStatsBar() {
    const user = state.currentUser;
    if (!user) return;

    if (user.role === 'instructor') {
      mobileAvatarSlot.innerHTML = `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#8B5CF6;color:#fff;font-weight:900;">م</div>`;
      topStatsBar.innerHTML = `
        <div class="student-welcome-group">
          <div style="width:48px;height:48px;border-radius:14px;background:linear-gradient(135deg,#8B5CF6,#3B82F6);color:#fff;display:flex;align-items:center;justify-content:center;font-size:1.4rem;">👨‍🏫</div>
          <div class="welcome-text">
            <h2>مرحباً ${user.name}</h2>
            <p>${user.title} — لوحة إدارة المدرب والتحكم المباشر</p>
          </div>
        </div>
        <div class="stats-pills-row">
          <span class="pill pill-purple">المستكشف الرقمي • ${state.roster.length} طلاب</span>
          <button type="button" class="btn btn-sm btn-primary" id="instructor-open-book-btn">
            <i data-lucide="presentation"></i>
            <span>عرض الكتاب للحصة المباشرة</span>
          </button>
        </div>
      `;
      const btn = document.getElementById('instructor-open-book-btn');
      if (btn) {
        btn.addEventListener('click', () => {
          state.instructorSettings.zoomTeachingMode = true;
          persistState();
          setView('book');
        });
      }
      return;
    }

    const progress = getStudentProgress();
    const levelInfo = DATA.getExplorerLevelInfo(progress.xp);
    const avatarHtml = AVATAR.renderAvatarSVG(progress.avatar);
    mobileAvatarSlot.innerHTML = avatarHtml;

    topStatsBar.innerHTML = `
      <div class="top-bar-unified">
        <div class="student-welcome-group">
          <button type="button" class="top-avatar-btn" id="top-avatar-trigger" title="تخصيص الشخصية">
            ${avatarHtml}
          </button>
          <div class="welcome-text">
            <h2>أهلاً يا بطل، ${user.name}! 👋</h2>
            <p>${levelInfo.current.icon} المستوى ${levelInfo.current.level}: <strong>${levelInfo.current.titleAr}</strong></p>
          </div>
        </div>

        <div class="stats-pills-row">
          <div class="stat-pill-capsule is-gold">
            <span class="capsule-ico">⭐</span>
            <strong>${progress.xp} نجمة</strong>
          </div>

          <div class="stat-pill-capsule is-purple">
            <span class="capsule-ico">🏅</span>
            <strong>${progress.earnedBadges.length} / 8 شارات</strong>
          </div>

          <div class="stat-pill-capsule is-mint">
            <span class="capsule-ico">🏝️</span>
            <strong>${progress.completedLessons.length} / 8 جزر</strong>
          </div>

          <div class="xp-progress-chip">
            <div class="xp-chip-top">
              <span>${levelInfo.next ? `🏆 للمستوى ${levelInfo.next.level}` : '🏆 أعلى مستوى'}</span>
              <span>${levelInfo.next ? `متبقي ${levelInfo.xpToNext} ★` : '100%'}</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${levelInfo.progressPercent}%"></div>
            </div>
          </div>
        </div>

        <div class="top-brand-badge" aria-hidden="true">
          <svg class="top-star-svg" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
            <path d="M32 4 L39.8 20.6 L58 23.2 L44.8 36 L48 54 L32 45.4 L16 54 L19.2 36 L6 23.2 L24.2 20.6 Z" fill="#FACC15" stroke="#D97706" stroke-width="3" stroke-linejoin="round"/>
            <circle cx="26" cy="30" r="2.6" fill="#1E3A5F"/>
            <circle cx="38" cy="30" r="2.6" fill="#1E3A5F"/>
            <path d="M27 37 Q32 41 37 37" fill="none" stroke="#1E3A5F" stroke-width="2.5" stroke-linecap="round"/>
          </svg>
          <div class="top-brand-text">
            <strong>TAMAYYUZ</strong>
            <span>التميّز</span>
          </div>
        </div>
      </div>
    `;

    const trigger = document.getElementById('top-avatar-trigger');
    if (trigger) trigger.addEventListener('click', () => setView('profile'));
  }

  // ========================================================================
  // VIEW 1: STUDENT DASHBOARD
  // ========================================================================
  function getRecommendedLesson(progress) {
    const unlockedAvail = DATA.LESSONS.filter(
      (l) => l.isAvailable && DATA.isLessonUnlocked(l.id, progress)
    );
    const nextIncomplete = unlockedAvail.find((l) => !progress.completedLessons.includes(l.id));
    return nextIncomplete || unlockedAvail[unlockedAvail.length - 1] || DATA.LESSONS[0];
  }

  function renderDashboard() {
    const progress = getStudentProgress();
    const activeLesson = getRecommendedLesson(progress);
    const doneMissions = (progress.completedMissions[activeLesson.id] || []).length;
    const totalMissions = activeLesson.missions.length;

    const totalAllMissions = DATA.LESSONS.reduce((s, l) => s + l.missions.length, 0);
    const completedAllMissions = DATA.LESSONS.reduce(
      (s, l) => s + (progress.completedMissions[l.id] || []).length,
      0
    );
    const isGraduated = progress.completedLessons.includes(8);

    const dailyChallenge =
      DATA.DAILY_CHALLENGES[uiState.activeDailyChallengeIndex % DATA.DAILY_CHALLENGES.length];
    const isDailySolved = progress.dailyChallengeSolvedIds.includes(dailyChallenge.id);

    const previewBadges = isGraduated ? DATA.BADGES.slice(4, 8) : DATA.BADGES.slice(0, 4);

    let dashScheduleHtml = '';
    if (!isGraduated) {
      const sessRow = (progress.sessionsByNum && progress.sessionsByNum[activeLesson.id]) || null;
      const nextDateStr = sessRow && sessRow.next_session_at ? formatArabicDateTime(sessRow.next_session_at) : '';
      const coachNote = sessRow && sessRow.admin_notes ? sessRow.admin_notes.trim() : '';

      dashScheduleHtml = `
        <div class="card session-1on1-card">
          <div class="card-title-row" style="margin-bottom:12px;">
            <h3 class="card-title"><span>📅</span> جلستي القادمة</h3>
            ${
              nextDateStr
                ? `<span class="session-schedule-pill">🕒 ${escapeHtml(nextDateStr)}</span>`
                : `<span class="pill pill-blue">سيتم تحديد الموعد مع المدرب</span>`
            }
          </div>
          <div class="session-warm-box">
            <strong class="session-lesson-tag">موعد الجلسة مع المدرب — ${activeLesson.titleAr}</strong>
            ${
              coachNote
                ? `<div class="admin-note-box"><strong>ملاحظة مدربك لك:</strong> ${escapeHtml(coachNote)}</div>`
                : `<p class="session-empty-note">لا توجد ملاحظات إضافية من المدرب على هذه السيشن حالياً.</p>`
            }
          </div>
        </div>
      `;
    } else {
      dashScheduleHtml = `
        <div class="card session-1on1-card session-graduated-card">
          <div class="card-title-row" style="margin-bottom:10px;">
            <h3 class="card-title"><span>🎓</span> شهادة التخرج جاهزة!</h3>
            <span class="pill pill-mint">تم إتمام 8 / 8 جزر ✓</span>
          </div>
          <div class="session-warm-box" style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
            <p class="session-empty-note" style="color:#14213D;font-weight:800;">
              مبروك يا بطل التميّز! أتممت رحلة المستكشف الرقمي بنجاح وتستطيع استعراض شهادتك الرسمية الآن.
            </p>
            <button type="button" class="btn btn-sm btn-yellow" id="dash-card-grad-btn">عرض الشهادة 🎓</button>
          </div>
        </div>
      `;
    }

    const activeMissionPct = totalMissions > 0 ? Math.round((doneMissions / totalMissions) * 100) : 0;

    mainContent.innerHTML = `
      <div class="student-dashboard-shell">
        <div class="view-header dash-compact-header">
          <div>
            <h1>لوحة المستكشف الرقمي 🚀</h1>
            <p>رحلتك في عالم التكنولوجيا والذكاء الاصطناعي — استكشف، تعلّم، وأبدع!</p>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            ${
              isGraduated
                ? `<button type="button" class="btn btn-yellow" id="dash-open-grad-btn">
                     <i data-lucide="graduation-cap"></i>
                     <span>شهادة التخرج 🎓</span>
                   </button>`
                : ''
            }
            <button type="button" class="btn btn-primary" id="dash-open-map-btn">
              <i data-lucide="compass"></i>
              <span>استكشف خريطة الجزر</span>
            </button>
          </div>
        </div>

        <div class="dashboard-grid dash-pastel-grid">
          <!-- Right / Center Wide Stage: Adventure Map + Next Session -->
          <div class="dashboard-col dash-center-stage">
            <div class="card adventure-hero-card">
              <div class="card-title-row">
                <div class="adventure-ribbon-title">
                  <span class="ribbon-icon">🏝️</span>
                  <h3 class="card-title">مسار رحلتي</h3>
                </div>
                <button type="button" class="btn btn-sm btn-outline" id="minimap-full-btn">عرض الخريطة كاملة</button>
              </div>
              <div class="minimap-preview-box" id="minimap-click-area" title="اضغط لفتح خريطة المغامرة الكاملة">
                ${MAP.renderMiniMapSVG(progress)}
              </div>
              <p class="adventure-map-caption">
                رحلتك عبر 8 جزر تعليمية — ${isGraduated ? 'أنت الآن خريج رسمي للبرنامج 🏆' : `أنت الآن في الدرس ${activeLesson.id}: <strong>${activeLesson.titleAr}</strong>`}
              </p>
            </div>

            ${dashScheduleHtml}
          </div>

          <!-- Left Spotlight Column: Current Lesson + Recent Achievements -->
          <div class="dashboard-col dash-side-stack">
            <!-- Current Lesson Card -->
            <div class="card continue-card">
              <div class="continue-top">
                <span class="continue-eyebrow">${isGraduated ? '🏆 خريج المستكشف الرقمي' : '▶ واصل المغامرة'}</span>
                <span class="pill pill-yellow">الدرس ${activeLesson.id}</span>
              </div>
              <div class="continue-visual-banner" aria-hidden="true">
                <div class="continue-emoji-box">${activeLesson.emoji}</div>
              </div>
              <div class="continue-body">
                <h3>${isGraduated ? 'مبروك إتمام الرحلة كاملة! 🎉' : activeLesson.titleAr}</h3>
                <div class="continue-mission-meta">
                  <span>${doneMissions}/${totalMissions} مهام مكتملة</span>
                  <span>${activeMissionPct}%</span>
                </div>
                <div class="progress-track continue-mini-track">
                  <div class="progress-fill" style="width:${activeMissionPct}%"></div>
                </div>
                <p class="continue-desc">${
                  isGraduated
                    ? 'أتممت الجزر الثماني جميعها بنجاح! يمكنك استعراض شهادة التخرج وطباعتها أو مراجعة أي جزيرة.'
                    : activeLesson.shortDesc
                }</p>
              </div>
              <div class="continue-actions">
                ${
                  isGraduated
                    ? `<button type="button" class="btn btn-yellow" id="continue-grad-btn">
                         <i data-lucide="graduation-cap"></i>
                         <span>عرض وطباعة شهادة التخرج</span>
                       </button>`
                    : `<button type="button" class="btn btn-yellow" id="continue-missions-btn">
                         <i data-lucide="play"></i>
                         <span>ابدأ مهام الجزيرة</span>
                       </button>`
                }
                <button type="button" class="btn btn-outline" id="continue-book-btn">
                  <i data-lucide="book-open"></i>
                  <span>افتح الكتاب الرقمي</span>
                </button>
              </div>
            </div>

            <!-- Recent Achievements (Medals Grid) -->
            <div class="card achievements-side-card">
              <div class="card-title-row">
                <h3 class="card-title"><span>✨</span> أحدث الإنجازات</h3>
                <button type="button" class="btn btn-sm btn-outline" id="dash-all-badges-btn">كل الشارات</button>
              </div>
              <div class="mini-badges-grid dash-medals-grid">
                ${previewBadges
                  .map((b) => {
                    const earned = progress.earnedBadges.includes(b.id);
                    return `
                      <div class="mini-badge-item dash-medal-card ${earned ? 'earned' : 'locked'}">
                        <div class="mini-badge-icon dash-medal-ring">${earned ? b.icon : '🔒'}</div>
                        <div class="dash-medal-text">
                          <strong>${b.titleAr}</strong>
                          <small>${earned ? 'مكتسبة ✓' : 'مقفلة'}</small>
                        </div>
                      </div>
                    `;
                  })
                  .join('')}
              </div>
            </div>
          </div>

          <!-- Bottom Full-Width Band: Daily Challenge + Overall Progress -->
          <div class="dash-bottom-band">
            <!-- Daily Challenge -->
            <div class="card daily-challenge-card">
              <div class="card-title-row">
                <h3 class="card-title"><i data-lucide="zap"></i> التحدي اليومي</h3>
                <span class="pill pill-yellow">+${dailyChallenge.xp} نجمة</span>
              </div>
              <div class="daily-lavender-stage">
                <p class="daily-question-text">${dailyChallenge.question}</p>
                <div class="daily-options">
                  ${dailyChallenge.options
                    .map((opt, idx) => {
                      let cls = 'daily-opt-btn';
                      if (isDailySolved && idx === dailyChallenge.correctIndex) cls += ' correct';
                      else if (uiState.dailySelectedIdx === idx && idx !== dailyChallenge.correctIndex) cls += ' wrong';
                      return `
                        <button type="button" class="${cls}" data-daily-opt="${idx}" ${isDailySolved ? 'disabled' : ''}>
                          <span>${opt}</span>
                          ${isDailySolved && idx === dailyChallenge.correctIndex ? '<span>✓</span>' : ''}
                        </button>
                      `;
                    })
                    .join('')}
                </div>
              </div>

              ${
                isDailySolved
                  ? `<div class="daily-feedback" style="background:var(--mint-soft);color:#065F46;">
                       ✅ تم حل هذا التحدي وحصلت على +${dailyChallenge.xp} نجمة! ${dailyChallenge.explanation}
                     </div>`
                  : uiState.dailyFeedback
                  ? `<div class="daily-feedback" style="background:var(--danger-soft);color:#991B1B;">
                       ${uiState.dailyFeedback}
                     </div>`
                  : ''
              }

              <div style="margin-top:12px;display:flex;justify-content:flex-end;">
                <button type="button" class="btn btn-sm btn-outline" id="next-daily-btn">
                  <i data-lucide="refresh-cw"></i>
                  <span>سؤال تحدٍ آخر</span>
                </button>
              </div>
            </div>

            <!-- Overall Progress Card -->
            <div class="card overall-progress-bar-card">
              <div class="card-title-row">
                <div class="treasure-title-group">
                  <svg class="treasure-chest-svg" viewBox="0 0 64 56" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                    <path d="M10 22 C10 10, 54 10, 54 22 Z" fill="#D97706" stroke="#92400E" stroke-width="2.5"/>
                    <rect x="8" y="22" width="48" height="28" rx="6" fill="#B45309" stroke="#78350F" stroke-width="2.5"/>
                    <rect x="16" y="13" width="6" height="37" fill="#FACC15"/>
                    <rect x="42" y="13" width="6" height="37" fill="#FACC15"/>
                    <rect x="8" y="22" width="48" height="6" fill="#FDE047"/>
                    <rect x="27" y="24" width="10" height="12" rx="3" fill="#FACC15" stroke="#78350F" stroke-width="2"/>
                    <circle cx="32" cy="30" r="2" fill="#78350F"/>
                  </svg>
                  <h3 class="card-title" style="margin:0;">التقدم العام في الدورة</h3>
                </div>
                <span class="pill pill-mint">${Math.round((progress.completedLessons.length / 8) * 100)}% مكتمل</span>
              </div>
              <div class="overall-bars overall-bars-stack">
                <div>
                  <div class="progress-row-head">
                    <span>الجزر المكتملة (8 جزر)</span>
                    <span>${progress.completedLessons.length} / 8</span>
                  </div>
                  <div class="progress-track">
                    <div class="progress-fill" style="width:${Math.round((progress.completedLessons.length / 8) * 100)}%"></div>
                  </div>
                </div>
                <div>
                  <div class="progress-row-head">
                    <span>المهام التفاعلية المنجزة</span>
                    <span>${completedAllMissions} / ${totalAllMissions}</span>
                  </div>
                  <div class="progress-track">
                    <div class="progress-fill" style="width:${Math.round((completedAllMissions / totalAllMissions) * 100)}%"></div>
                  </div>
                </div>
                <div>
                  <div class="progress-row-head">
                    <span>اختبارات الكتاب الرقمي</span>
                    <span>${progress.completedKnowledgeChecks.length} / 8</span>
                  </div>
                  <div class="progress-track">
                    <div class="progress-fill" style="width:${Math.round((progress.completedKnowledgeChecks.length / 8) * 100)}%"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Event bindings
    document.getElementById('dash-open-map-btn').addEventListener('click', () => setView('map'));
    const gradHeaderBtn = document.getElementById('dash-open-grad-btn');
    if (gradHeaderBtn) gradHeaderBtn.addEventListener('click', () => setView('graduation'));
    const gradCardBtn = document.getElementById('dash-card-grad-btn');
    if (gradCardBtn) gradCardBtn.addEventListener('click', () => setView('graduation'));
    const gradContBtn = document.getElementById('continue-grad-btn');
    if (gradContBtn) gradContBtn.addEventListener('click', () => setView('graduation'));
    document.getElementById('minimap-full-btn').addEventListener('click', () => setView('map'));
    document.getElementById('minimap-click-area').addEventListener('click', () => setView('map'));
    document.getElementById('dash-all-badges-btn').addEventListener('click', () => setView('achievements'));
    const contMissionsBtn = document.getElementById('continue-missions-btn');
    if (contMissionsBtn) {
      contMissionsBtn.addEventListener('click', () => {
        const nextLv = Math.min(activeLesson.missions.length, (progress.completedMissions[activeLesson.id] || []).length + 1);
        setView('missions', { missionLessonId: activeLesson.id, missionLevel: nextLv });
      });
    }
    document.getElementById('continue-book-btn').addEventListener('click', () => {
      setView('book', { bookLessonId: activeLesson.id });
    });

    document.querySelectorAll('[data-daily-opt]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const idx = Number(btn.dataset.dailyOpt);
        uiState.dailySelectedIdx = idx;
        if (idx === dailyChallenge.correctIndex) {
          if (!progress.dailyChallengeSolvedIds.includes(dailyChallenge.id)) {
            const nextSolved = [...progress.dailyChallengeSolvedIds, dailyChallenge.id];
            const nextXP = (progress.xp || 0) + dailyChallenge.xp;
            const lvInfo = DATA.getExplorerLevelInfo(nextXP);
            try {
              setGlobalLoading(true, 'جاري حفظ نقاط التحدي اليومي...');
              await DB.updateProfileFields(state.currentUser.id, {
                daily_challenge_solved_ids: nextSolved,
                xp: nextXP,
                current_level: lvInfo.current.level
              });
              progress.dailyChallengeSolvedIds = nextSolved;
              progress.xp = nextXP;
              progress.currentLevel = lvInfo.current.level;
              showToast(`أحسنت! +${dailyChallenge.xp} نجمة من التحدي اليومي`);
            } catch (err) {
              showToast(DB.translateError(err, 'تعذر حفظ نتيجة التحدي اليومي.'), 'error');
            } finally {
              setGlobalLoading(false);
            }
          }
          uiState.dailyFeedback = null;
        } else {
          uiState.dailyFeedback = 'ليست الإجابة الأدق — فكر كالمستكشف الرقمي وجرّب خياراً آخر!';
        }
        renderApp();
      });
    });

    document.getElementById('next-daily-btn').addEventListener('click', () => {
      uiState.activeDailyChallengeIndex = (uiState.activeDailyChallengeIndex + 1) % DATA.DAILY_CHALLENGES.length;
      uiState.dailySelectedIdx = null;
      uiState.dailyFeedback = null;
      renderDashboard();
      refreshIcons();
    });
  }

  // ========================================================================
  // VIEW 2: INTERACTIVE 8-ISLAND WORLD MAP
  // ========================================================================
  function handleIslandClick(lessonId) {
    const lesson = DATA.LESSONS.find((l) => l.id === lessonId);
    if (!lesson) return;
    const progress = getStudentProgress();
    const isInstructor = state.currentUser && state.currentUser.role === 'instructor';
    const stateType = isInstructor && lesson.isAvailable ? 'unlocked' : MAP.getIslandState(lesson, progress);

    if (!lesson.isAvailable) {
      openModal(`
        <div style="text-align:center;">
          <div style="font-size:3rem;margin-bottom:8px;">${lesson.emoji}</div>
          <span class="pill pill-purple" style="margin-bottom:10px;">قريباً في الجزء الثاني (Part 2)</span>
          <h3 style="font-size:1.35rem;font-weight:900;margin-bottom:6px;">${lesson.code}. ${lesson.titleAr}</h3>
          <p style="color:var(--purple);font-weight:800;font-size:0.9rem;margin-bottom:12px;">${lesson.titleEn}</p>
          <p style="color:var(--text-muted);margin-bottom:20px;">${lesson.shortDesc}<br><br><strong>${lesson.placeholderNote}</strong></p>
          <button type="button" class="btn btn-primary btn-block" id="modal-close-btn">حسناً، فهمت!</button>
        </div>
      `);
      document.getElementById('modal-close-btn').addEventListener('click', closeModal);
      return;
    }

    if (stateType === 'locked') {
      const prevLesson = DATA.LESSONS.find((l) => l.id === lesson.id - 1);
      openModal(`
        <div style="text-align:center;">
          <div style="font-size:3rem;margin-bottom:8px;">🔒</div>
          <h3 style="font-size:1.3rem;font-weight:900;margin-bottom:8px;">الجزيرة ${lesson.code}: ${lesson.titleAr}</h3>
          <p style="color:var(--text-muted);margin-bottom:18px;">
            هذه الجزيرة مقفلة حالياً! أكمل مهام الجزيرة السابقة
            <strong>(${prevLesson ? prevLesson.code + '. ' + prevLesson.titleAr : ''})</strong>
            لفتح هذا المسار على الخريطة.
          </p>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" id="modal-go-book-preview">قراءة الكتاب الرقمي فقط</button>
            <button type="button" class="btn btn-outline" id="modal-close-btn">إغلاق</button>
          </div>
        </div>
      `);
      document.getElementById('modal-close-btn').addEventListener('click', closeModal);
      document.getElementById('modal-go-book-preview').addEventListener('click', () => {
        closeModal();
        setView('book', { bookLessonId: lesson.id });
      });
      return;
    }

    const doneCount = (progress.completedMissions[lesson.id] || []).length;
    const totalCount = lesson.missions.length;

    openModal(`
      <div style="text-align:center;">
        <div style="font-size:3.1rem;margin-bottom:6px;">${lesson.emoji}</div>
        <span class="pill ${stateType === 'completed' ? 'pill-mint' : 'pill-yellow'}" style="margin-bottom:10px;">
          ${stateType === 'completed' ? 'جزيرة مكتملة ✓' : 'جزيرة مفتوحة للمغامرة ★'}
        </span>
        <h3 style="font-size:1.4rem;font-weight:900;margin-bottom:8px;">الدرس ${lesson.id}: ${lesson.titleAr}</h3>
        <p style="color:var(--text-muted);font-size:0.94rem;margin-bottom:16px;">${lesson.shortDesc}</p>
        ${
          !isInstructor
            ? `<div style="background:var(--bg);padding:10px 14px;border-radius:12px;margin-bottom:18px;font-weight:700;font-size:0.88rem;">
                 تقدم المهام: ${doneCount} / ${totalCount} مستويات مكتملة
               </div>`
            : ''
        }
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
          ${
            !isInstructor
              ? `<button type="button" class="btn btn-primary" id="island-start-missions">
                   <i data-lucide="target"></i>
                   <span>ابدأ المهام</span>
                 </button>`
              : ''
          }
          <button type="button" class="btn btn-mint" id="island-open-book">
            <i data-lucide="book-open"></i>
            <span>افتح الكتاب الرقمي</span>
          </button>
          <button type="button" class="btn btn-outline" id="modal-close-btn">إغلاق</button>
        </div>
      </div>
    `);

    document.getElementById('modal-close-btn').addEventListener('click', closeModal);
    document.getElementById('island-open-book').addEventListener('click', () => {
      closeModal();
      setView('book', { bookLessonId: lesson.id });
    });
    const missionBtn = document.getElementById('island-start-missions');
    if (missionBtn) {
      missionBtn.addEventListener('click', () => {
        closeModal();
        const nextLv = Math.min(totalCount, doneCount + 1);
        setView('missions', { missionLessonId: lesson.id, missionLevel: nextLv });
      });
    }
  }

  function renderWorldMap() {
    const progress = getStudentProgress();

    mainContent.innerHTML = `
      <div class="view-header">
        <div>
          <h1>خريطة المغامرة العالمية 🗺️</h1>
          <p>اضغط على أي جزيرة مفتوحة لاستعراض كتابها الرقمي وخوض مهامها التفاعلية.</p>
        </div>
        <div class="map-legend">
          <span class="legend-item"><span class="legend-dot completed"></span> مكتملة</span>
          <span class="legend-item"><span class="legend-dot unlocked"></span> متاحة الآن</span>
          <span class="legend-item"><span class="legend-dot locked"></span> مقفلة</span>
        </div>
      </div>

      <div class="world-map-stage">
        <div class="world-map-svg-wrap">
          ${MAP.renderWorldMapSVG(progress)}
        </div>
      </div>

      <div style="margin-top:20px;" class="card">
        <div class="card-title-row">
          <h3 class="card-title"><i data-lucide="list-checks"></i> دليل الدروس الثمانية</h3>
          <span class="pill pill-mint">رحلتك التفاعلية عبر 8 جزر تعليمية</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px;">
          ${DATA.LESSONS.map((l) => {
            const st = MAP.getIslandState(l, progress);
            return `
              <button type="button" class="mini-badge-item" style="text-align:right;width:100%;cursor:pointer;" data-island-card="${l.id}">
                <div class="mini-badge-icon">${l.emoji}</div>
                <div style="flex:1;">
                  <strong>الدرس ${l.id}: ${l.titleAr}</strong>
                  <small>${st === 'completed' ? 'مكتملة ✓' : st === 'unlocked' ? 'مفتوحة ★' : 'مقفلة 🔒'}</small>
                </div>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;

    document.querySelectorAll('.island-node').forEach((node) => {
      node.addEventListener('click', () => handleIslandClick(Number(node.dataset.lessonId)));
      node.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleIslandClick(Number(node.dataset.lessonId));
        }
      });
    });

    document.querySelectorAll('[data-island-card]').forEach((btn) => {
      btn.addEventListener('click', () => handleIslandClick(Number(btn.dataset.islandCard)));
    });
  }

  // ========================================================================
  // VIEW 3: DIGITAL INTERACTIVE TEXTBOOK (PLUS LESSON 1 4-SCREEN INTERACTIVE)
  // ========================================================================
  function drawCatPixelLab(zoomLevel) {
    const origCanvas = document.getElementById('cat-original-canvas');
    const zoomCanvas = document.getElementById('cat-zoom-canvas');
    if (!origCanvas || !zoomCanvas) return;

    // 24x24 cute orange cat pixel map
    const palette = {
      '.': '#F8FAFC', // background
      'O': '#F59E0B', // orange fur
      'D': '#D97706', // darker orange fur
      'S': '#9A3412', // tabby stripe
      'P': '#FDBA74', // inner ear
      'W': '#FFFBEB', // muzzle / chest
      'G': '#22C55E', // green iris
      'L': '#86EFAC', // light green iris
      'B': '#14213D', // pupil / outline
      'H': '#FFFFFF', // eye shine
      'N': '#FB7185'  // pink nose
    };

    const grid = [
      '........................',
      '...DD..............DD...',
      '..DOOD............DOOD..',
      '..DPOOD..OOSSOO..DOOPD..',
      '..DPPOOOOOOOOOOOOOOPPD..',
      '..DOOOOOSOOOOOOSOOOOOD..',
      '.DOOOOOOOSOOOOSOOOOOOOD.',
      '.DOOOOOOOOOOOOOOOOOOOOD.',
      '.DOOOBGOOOOOOOOOOGBOOOD.',
      '.DOOOGBHOOOOOOOOHBGOOOD.',
      '.DOOOGLOOOOOOOOOOLGOOOD.',
      '.DOOOOOOOOOOOOOOOOOOOOD.',
      '..DOOOOOOWWWWWWWOOOOOD..',
      '..DOOOOOWWWNNWWWWOOOOD..',
      '...DOOOOWWWBBWWWWOOOD...',
      '...DOOOOWWWWWWWWWOOOD...',
      '....DOOOOOWWWWWOOOOD....',
      '.....DDDDDDDDDDDDDD.....',
      '....DOOOOWWWWWWWOOOD....',
      '...DOOOOOWWWWWWWOOOOD...',
      '...DOOODOWWWWWWWODOOD...',
      '...DOOODOWWWWWWWODOOD...',
      '....DDD..WWWWWWW..DDD...',
      '........................'
    ];

    const size = 24;
    const offscreen = document.createElement('canvas');
    offscreen.width = size;
    offscreen.height = size;
    const octx = offscreen.getContext('2d');

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        octx.fillStyle = palette[grid[y][x]] || '#F8FAFC';
        octx.fillRect(x, y, 1, 1);
      }
    }

    // 1. Original Cat Canvas
    const ctx1 = origCanvas.getContext('2d');
    ctx1.imageSmoothingEnabled = true;
    ctx1.clearRect(0, 0, origCanvas.width, origCanvas.height);
    ctx1.drawImage(offscreen, 0, 0, origCanvas.width, origCanvas.height);

    // Dashed focus box around eye
    const cell = origCanvas.width / size;
    ctx1.save();
    ctx1.strokeStyle = '#64748B';
    ctx1.lineWidth = 1.8;
    ctx1.setLineDash([4, 3]);
    ctx1.strokeRect(4 * cell, 6.5 * cell, 7 * cell, 7 * cell);
    ctx1.restore();

    // 2. Zoomed Pixel Canvas (progressively focuses on eye region)
    const ctx2 = zoomCanvas.getContext('2d');
    ctx2.clearRect(0, 0, zoomCanvas.width, zoomCanvas.height);
    ctx2.imageSmoothingEnabled = zoomLevel <= 1;

    const t = Math.max(0, Math.min(1, (zoomLevel - 1) / 9));
    const viewSpan = size - t * 17; // 24 -> 7 pixels wide
    const sx = t * 4.5;             // focus toward left/right eye area
    const sy = t * 6.5;

    ctx2.drawImage(
      offscreen,
      sx, sy, viewSpan, viewSpan,
      0, 0, zoomCanvas.width, zoomCanvas.height
    );

    // Draw pixel grid lines clearly as zoom increases
    if (zoomLevel >= 3) {
      const gridAlpha = Math.min(0.65, (zoomLevel - 2) * 0.085);
      ctx2.strokeStyle = `rgba(255, 255, 255, ${gridAlpha})`;
      ctx2.lineWidth = 1.2;
      const pxSize = zoomCanvas.width / viewSpan;
      const startX = -(sx % 1) * pxSize;
      const startY = -(sy % 1) * pxSize;

      for (let gx = startX; gx <= zoomCanvas.width; gx += pxSize) {
        ctx2.beginPath();
        ctx2.moveTo(gx, 0);
        ctx2.lineTo(gx, zoomCanvas.height);
        ctx2.stroke();
      }
      for (let gy = startY; gy <= zoomCanvas.height; gy += pxSize) {
        ctx2.beginPath();
        ctx2.moveTo(0, gy);
        ctx2.lineTo(zoomCanvas.width, gy);
        ctx2.stroke();
      }
    }
  }

  function renderLesson1InteractiveBook(lesson, progress, isInstructor, zoomActive, tabsHtml) {
    const screens = lesson.book.screens;
    const screenNum = Math.min(4, Math.max(1, uiState.l1Screen || 1));
    const currentScreen = screens[screenNum - 1];

    // Hydrate saved discovery task if any
    if (
      progress.lesson1DiscoveryTask &&
      Array.isArray(progress.lesson1DiscoveryTask.devices) &&
      uiState.l1DiscoveryDraft.every((d) => !d.device && !d.input && !d.output)
    ) {
      uiState.l1DiscoveryDraft = progress.lesson1DiscoveryTask.devices.map((d) => ({ ...d }));
    }

    const screenTabsHtml = screens
      .map(
        (s) => `
          <button type="button" class="l1-screen-tab ${s.id === screenNum ? 'active' : ''}" data-l1-screen="${s.id}">
            ${s.tabTitle}
          </button>
        `
      )
      .join('');

    let screenContentHtml = '';

    if (screenNum === 1) {
      screenContentHtml = `
        <div style="text-align:center;">
          <div class="l1-poster-title">الدرس الأول: ${lesson.titleAr}</div><br>
          <span class="l1-pill-subtitle">${currentScreen.title}</span>
        </div>

        <div style="display:grid;gap:12px;font-size:1.02rem;line-height:1.85;color:var(--navy);">
          ${currentScreen.introParagraphs.map((p) => `<p>${p}</p>`).join('')}
        </div>

        <!-- Interactive Cat Pixel Zoom Lab -->
        <div class="pixel-lab-box">
          <div class="pixel-lab-grid">
            <div class="pixel-canvas-card">
              <div style="font-weight:800;font-size:0.88rem;margin-bottom:8px;color:var(--text-muted);">الصورة العادية على الشاشة</div>
              <canvas id="cat-original-canvas" width="220" height="220"></canvas>
            </div>
            <div class="pixel-canvas-card">
              <div style="font-weight:800;font-size:0.88rem;margin-bottom:8px;color:var(--blue);">عدسة التكبير — <span id="pixel-zoom-label">${uiState.l1PixelZoom}x</span></div>
              <canvas id="cat-zoom-canvas" width="220" height="220"></canvas>
            </div>
          </div>

          <div class="pixel-slider-bar">
            <label for="cat-zoom-slider" style="font-weight:800;font-size:0.9rem;">🔍 حرّك الشريط لتكبير الصورة ورؤية البيكسل (Pixel):</label>
            <input type="range" id="cat-zoom-slider" min="1" max="10" step="1" value="${uiState.l1PixelZoom}" />
            <span class="pill pill-blue" id="pixel-zoom-pill">${uiState.l1PixelZoom >= 4 ? 'ظهرت مربعات البيكسل!' : 'كبّر أكثر لتشاهد المربعات'}</span>
          </div>
        </div>

        <!-- Class Question Box -->
        <div class="class-question-box">
          <div style="flex:1;">
            <strong style="display:block;font-size:1rem;color:var(--navy);margin-bottom:4px;">💬 ${currentScreen.classQuestion}</strong>
            ${
              uiState.l1ClassQuestionOpen
                ? `<div style="margin-top:8px;background:#FFFFFF;padding:10px 14px;border-radius:12px;border:1px solid #7DD3FC;color:#0369A1;font-weight:700;">
                     ✨ ${currentScreen.classQuestionReveal}
                   </div>`
                : ''
            }
          </div>
          <button type="button" class="btn btn-sm btn-primary" id="l1-class-q-btn">
            ${uiState.l1ClassQuestionOpen ? 'إخفاء المعلومة' : 'اكتشف المعلومة المدهشة'}
          </button>
        </div>
      `;
    } else if (screenNum === 2) {
      screenContentHtml = `
        <div style="text-align:center;">
          <div class="l1-poster-title">${currentScreen.title}</div>
        </div>

        <div class="ipo-intro-banner">${currentScreen.subtitle}</div>

        <div class="ipo-flow-row">
          ${currentScreen.steps
            .map(
              (st, idx) => `
                <div class="ipo-step-card ${st.color}">
                  <h4>${st.num}. ${st.title}</h4>
                  <p style="font-size:0.92rem;color:var(--navy);font-weight:600;">${st.desc}</p>
                </div>
                ${idx < currentScreen.steps.length - 1 ? `<div class="ipo-flow-arrow">←</div>` : ''}
              `
            )
            .join('')}
        </div>

        <div class="ipo-examples-grid">
          ${currentScreen.examples
            .map(
              (ex) => `
                <div class="ipo-example-card ${ex.color}">
                  <h4>${ex.title}</h4>
                  <ul>
                    ${ex.points.map((pt) => `<li><strong>${pt.label}:</strong> ${pt.text}</li>`).join('')}
                  </ul>
                </div>
              `
            )
            .join('')}
        </div>

        <!-- 3-Stage Visual Illustration -->
        <div style="background:var(--bg);border:1.5px solid var(--border);border-radius:16px;padding:14px;text-align:center;">
          <svg viewBox="0 0 640 120" style="width:100%;max-width:640px;height:auto;display:block;margin:0 auto;" aria-label="رسم توضيحي لمراحل الإدخال والمعالجة والإخراج">
            <!-- Output (Left in RTL flow) -->
            <g transform="translate(20, 12)">
              <rect x="0" y="0" width="150" height="72" rx="14" fill="#D1FAE5" stroke="#10B981" stroke-width="2.5"/>
              <text x="75" y="34" text-anchor="middle" font-size="24">📺⚽</text>
              <text x="75" y="58" text-anchor="middle" font-size="12" font-weight="800" fill="#065F46">تشوف اللاعب بيشوط</text>
              <rect x="35" y="80" width="80" height="24" rx="8" fill="#BBF7D0"/>
              <text x="75" y="96" text-anchor="middle" font-size="12" font-weight="900" fill="#065F46">إخراج</text>
            </g>
            <path d="M235 48 H182" stroke="#F59E0B" stroke-width="4" stroke-linecap="round"/>
            <polygon points="182,48 192,42 192,54" fill="#F59E0B"/>

            <!-- Processing (Center) -->
            <g transform="translate(245, 12)">
              <rect x="0" y="0" width="150" height="72" rx="14" fill="#FEF9C3" stroke="#F59E0B" stroke-width="2.5"/>
              <text x="75" y="36" text-anchor="middle" font-size="26">🧠⚡</text>
              <text x="75" y="58" text-anchor="middle" font-size="12" font-weight="800" fill="#92400E">عقل الجهاز يحسب</text>
              <rect x="35" y="80" width="80" height="24" rx="8" fill="#FDE68A"/>
              <text x="75" y="96" text-anchor="middle" font-size="12" font-weight="900" fill="#92400E">معالجة</text>
            </g>
            <path d="M460 48 H407" stroke="#3B82F6" stroke-width="4" stroke-linecap="round"/>
            <polygon points="407,48 417,42 417,54" fill="#3B82F6"/>

            <!-- Input (Right in RTL flow) -->
            <g transform="translate(470, 12)">
              <rect x="0" y="0" width="150" height="72" rx="14" fill="#DBEAFE" stroke="#3B82F6" stroke-width="2.5"/>
              <text x="75" y="36" text-anchor="middle" font-size="26">🎮</text>
              <text x="75" y="58" text-anchor="middle" font-size="12" font-weight="800" fill="#1E3A8A">تدوس على الدراع</text>
              <rect x="35" y="80" width="80" height="24" rx="8" fill="#BFDBFE"/>
              <text x="75" y="96" text-anchor="middle" font-size="12" font-weight="900" fill="#1E3A8A">إدخال</text>
            </g>
          </svg>
        </div>
      `;
    } else if (screenNum === 3) {
      const bin = currentScreen.binarySection;
      const net = currentScreen.internetSection;
      const isOn = uiState.l1LightSwitchOn;

      screenContentHtml = `
        <div style="text-align:center;">
          <div class="l1-poster-title">${currentScreen.title}</div>
        </div>

        <div class="l1-dual-sections">
          <!-- Binary Section + Interactive Light Switch -->
          <div class="l1-subbox" style="border-color:#7DD3FC;">
            <span class="l1-subbox-badge" style="background:#0284C7;">${bin.heading}</span>
            <div class="binary-interactive-row">
              <div style="flex:1;min-width:240px;display:grid;gap:8px;font-size:0.98rem;">
                ${bin.paragraphs.map((p) => `<p>${p}</p>`).join('')}
              </div>

              <div style="text-align:center;">
                <button type="button" class="light-switch-btn ${isOn ? 'is-on' : ''}" id="l1-light-switch-btn" aria-pressed="${isOn}">
                  <span style="font-size:1.1rem;">${isOn ? '💡 مضيء' : '🌑 مطفأ'}</span>
                  <div class="switch-rocker">${isOn ? '1' : '0'}</div>
                  <span style="font-size:0.82rem;">${isOn ? 'مفتوح (1)' : 'مقفول (0)'}</span>
                </button>
                <div style="font-size:0.78rem;color:var(--text-muted);margin-top:6px;font-weight:700;">اضغط على المفتاح للتجربة!</div>
              </div>
            </div>
          </div>

          <!-- Internet Delivery Analogy + Two Phones Diagram -->
          <div class="l1-subbox" style="border-color:#FDBA74;">
            <span class="l1-subbox-badge" style="background:#EA580C;">${net.heading}</span>
            <div style="display:grid;gap:8px;font-size:0.98rem;">
              ${net.paragraphs.map((p) => `<p>${p}</p>`).join('')}
            </div>

            <div class="internet-sim-box">
              <svg viewBox="0 0 600 135" style="width:100%;max-width:580px;height:auto;display:block;margin:0 auto 10px;" aria-label="رسم توضيحي لهاتفين يتبادلان رسالة عبر شبكة الإنترنت">
                <!-- Cables / Network Waves -->
                <path d="M125 70 C220 25, 380 115, 475 70" fill="none" stroke="${uiState.l1MessageSent ? '#10B981' : '#3B82F6'}" stroke-width="4" stroke-dasharray="7 6"/>
                <circle cx="240" cy="48" r="16" fill="#EFF6FF" stroke="#3B82F6" stroke-width="2"/>
                <text x="240" y="54" text-anchor="middle" font-size="14">📡</text>
                <circle cx="360" cy="88" r="16" fill="#F5F3FF" stroke="#8B5CF6" stroke-width="2"/>
                <text x="360" y="94" text-anchor="middle" font-size="14">🌐</text>

                <!-- Envelope -->
                <g transform="translate(${uiState.l1MessageSent ? 395 : 285}, ${uiState.l1MessageSent ? 62 : 52})">
                  <rect x="0" y="0" width="42" height="28" rx="6" fill="#FEF08A" stroke="#14213D" stroke-width="2"/>
                  <path d="M2 2 L21 16 L40 2" fill="none" stroke="#14213D" stroke-width="2"/>
                </g>

                <!-- Receiver Phone (Left) -->
                <g transform="translate(36, 16)">
                  <rect x="0" y="0" width="84" height="104" rx="14" fill="#EDE9FE" stroke="#7C3AED" stroke-width="3"/>
                  <text x="42" y="45" text-anchor="middle" font-size="22">📱</text>
                  <text x="42" y="70" text-anchor="middle" font-size="10.5" font-weight="800" fill="#4C1D95">موبايل صاحبك</text>
                  <rect x="6" y="78" width="72" height="19" rx="6" fill="#FFFFFF" stroke="#A78BFA"/>
                  <text x="42" y="91" text-anchor="middle" font-size="9.5" font-weight="800" fill="#14213D">🏠 شقة 204</text>
                </g>

                <!-- Sender Phone (Right) -->
                <g transform="translate(480, 16)">
                  <rect x="0" y="0" width="84" height="104" rx="14" fill="#DBEAFE" stroke="#2563EB" stroke-width="3"/>
                  <text x="42" y="45" text-anchor="middle" font-size="22">📱</text>
                  <text x="42" y="70" text-anchor="middle" font-size="10.5" font-weight="800" fill="#1E3A8A">موبايلك</text>
                  <rect x="6" y="78" width="72" height="19" rx="6" fill="#FFFFFF" stroke="#60A5FA"/>
                  <text x="42" y="91" text-anchor="middle" font-size="9.5" font-weight="800" fill="#14213D">🏠 شقة 101</text>
                </g>
              </svg>
              <button type="button" class="btn btn-sm ${uiState.l1MessageSent ? 'btn-mint' : 'btn-primary'}" id="l1-send-msg-btn">
                ${uiState.l1MessageSent ? '✓ وصلت الرسالة إلى شقة 204 بنجاح!' : '📩 اضغط لإرسال رسالة إلى شقة 204'}
              </button>
            </div>
          </div>
        </div>
      `;
    } else if (screenNum === 4) {
      const ds = currentScreen.dataSection;
      const dt = currentScreen.discoveryTask;
      const ch = currentScreen.unlockedChallenge;
      const isTaskSaved = Boolean(progress.lesson1DiscoveryTask);
      const isChallengeSolved = Boolean(progress.lesson1ChallengeSolved);

      screenContentHtml = `
        <div style="text-align:center;">
          <div class="l1-poster-title">${currentScreen.title}</div>
        </div>

        <!-- Data Explanation Card -->
        <div class="l1-subbox" style="border-color:#FDE047;background:#FEFCE8;margin-bottom:20px;">
          <div style="display:flex;align-items:center;gap:18px;flex-wrap:wrap;">
            <div style="flex:1;min-width:240px;">
              <h3 style="font-size:1.2rem;font-weight:900;color:var(--navy);margin-bottom:8px;">${ds.heading}</h3>
              <div style="display:grid;gap:8px;font-size:0.97rem;color:var(--navy);">
                ${ds.paragraphs.map((p) => `<p>${p}</p>`).join('')}
              </div>
            </div>
            <div style="width:170px;text-align:center;flex-shrink:0;margin:0 auto;">
              <div style="background:#FFFFFF;border:2px solid #FACC15;border-radius:18px;padding:14px;">
                <div style="font-size:2.4rem;">🧑‍🚀🔎</div>
                <div style="font-size:1.3rem;margin:6px 0;">📺 ❄️ 📱</div>
                <small style="font-weight:800;color:#92400E;">بيانات (Data) في كل مكان</small>
              </div>
            </div>
          </div>
        </div>

        <!-- Interactive Discovery Task Table -->
        <div class="l1-subbox" style="border-color:#FDBA74;background:#FFFFFF;">
          <div class="card-title-row" style="margin-bottom:8px;">
            <h3 class="card-title" style="margin:0;">${dt.heading}</h3>
            <span class="pill ${isTaskSaved ? 'pill-mint' : 'pill-yellow'}">${isTaskSaved ? 'تم الحفظ ✓' : `+${dt.xp} نجمة`}</span>
          </div>
          <p style="font-size:0.95rem;font-weight:700;color:var(--navy);">${dt.prompt}</p>

          <div class="discovery-table-wrap">
            <table class="discovery-table">
              <thead>
                <tr>
                  <th class="col-device">اسم الجهاز</th>
                  <th class="col-input">الإدخال (بنديله إيه؟)</th>
                  <th class="col-output">الإخراج (بيطلعلنا إيه؟)</th>
                </tr>
              </thead>
              <tbody>
                <tr class="example-row">
                  <td>${dt.exampleRow.device}</td>
                  <td>${dt.exampleRow.input}</td>
                  <td>${dt.exampleRow.output}</td>
                </tr>
                ${[0, 1, 2]
                  .map((rowIdx) => {
                    const row = uiState.l1DiscoveryDraft[rowIdx] || { device: '', input: '', output: '' };
                    return `
                      <tr>
                        <td>
                          <input type="text" class="discovery-input" data-disc-row="${rowIdx}" data-disc-field="device" placeholder="جهاز ${rowIdx + 1} (مثلاً: الميكروويف)" value="${escapeHtml(row.device)}" />
                        </td>
                        <td>
                          <input type="text" class="discovery-input" data-disc-row="${rowIdx}" data-disc-field="input" placeholder="بنديله إيه؟" value="${escapeHtml(row.input)}" />
                        </td>
                        <td>
                          <input type="text" class="discovery-input" data-disc-row="${rowIdx}" data-disc-field="output" placeholder="بيطلعلنا إيه؟" value="${escapeHtml(row.output)}" />
                        </td>
                      </tr>
                    `;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>

          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" id="l1-save-discovery-btn">
              <i data-lucide="save"></i>
              <span>${isTaskSaved ? 'تحديث مهمة الاستكشاف' : 'حفظ المهمة'}</span>
            </button>
            ${
              !isInstructor && isTaskSaved
                ? `<button type="button" class="btn btn-mint" id="l1-open-missions-after-save">
                     <i data-lucide="rocket"></i>
                     <span>انتقل إلى مهام الدرس الأول</span>
                   </button>`
                : ''
            }
          </div>
        </div>

        <!-- Unlocked Lesson Challenge -->
        <div class="card knowledge-check-card" style="margin-top:18px;${!isTaskSaved ? 'opacity:0.78;' : ''}">
          <div class="card-title-row">
            <h3 class="card-title">${ch.title}</h3>
            <span class="pill ${isChallengeSolved ? 'pill-mint' : isTaskSaved ? 'pill-yellow' : 'pill-navy'}">
              ${isChallengeSolved ? 'مكتمل ✓' : isTaskSaved ? `مفتوح (+${ch.xp} نجمة)` : 'مقفل — احفظ مهمة الاستكشاف أولاً 🔒'}
            </span>
          </div>
          ${
            !isTaskSaved
              ? `<p style="color:var(--text-muted);font-weight:700;">أكمل جدول "مهمة الاستكشاف" بالأعلى واضغط "حفظ المهمة" ليُفتح لك هذا التحدي فوراً!</p>`
              : `
                <p class="daily-question-text">${ch.question}</p>
                <div class="daily-options">
                  ${ch.options
                    .map((opt, idx) => {
                      let cls = 'daily-opt-btn';
                      if (isChallengeSolved && idx === ch.correctIndex) cls += ' correct';
                      else if (uiState.l1ChallengeSelected === idx && idx !== ch.correctIndex) cls += ' wrong';
                      return `
                        <button type="button" class="${cls}" data-l1-ch-opt="${idx}" ${isChallengeSolved ? 'disabled' : ''}>
                          <span>${opt}</span>
                          ${isChallengeSolved && idx === ch.correctIndex ? '<span>✓</span>' : ''}
                        </button>
                      `;
                    })
                    .join('')}
                </div>
                ${
                  isChallengeSolved
                    ? `<div class="daily-feedback" style="background:var(--mint-soft);color:#065F46;">✅ ${ch.feedback}</div>`
                    : uiState.l1ChallengeFeedback
                    ? `<div class="daily-feedback" style="background:var(--danger-soft);color:#991B1B;">${uiState.l1ChallengeFeedback}</div>`
                    : ''
                }
              `
          }
        </div>
      `;
    }

    mainContent.innerHTML = `
      ${
        isInstructor
          ? `<div class="zoom-mode-toolbar">
               <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                 <span style="font-size:1.35rem;">📺</span>
                 <div>
                   <strong>${zoomActive ? 'وضع التدريس المباشر عبر الزووم مفعّل' : 'وضع عرض الكتاب للمدرب'}</strong>
                   <div style="font-size:0.8rem;color:#CBD5E1;">الدرس ${lesson.id}: ${lesson.titleAr} — الشاشة ${screenNum} من 4</div>
                 </div>
               </div>
               <div style="display:flex;gap:8px;flex-wrap:wrap;">
                 <button type="button" class="btn btn-sm ${zoomActive ? 'btn-yellow' : 'btn-primary'}" id="toggle-zoom-mode-btn">
                   <i data-lucide="${zoomActive ? 'minimize-2' : 'maximize-2'}"></i>
                   <span>${zoomActive ? 'إلغاء ملء الشاشة' : 'تفعيل وضع ملء الشاشة'}</span>
                 </button>
                 <button type="button" class="btn btn-sm btn-outline" id="zoom-back-inst-btn">
                   <i data-lucide="arrow-right"></i>
                   <span>العودة للوحة المدرب</span>
                 </button>
               </div>
             </div>`
          : ''
      }

      <div class="view-header">
        <div>
          <h1>الكتاب الرقمي التفاعلي 📖</h1>
          <p>محتوى بصري تفاعلي لحصص الزووم المباشرة — تنقّل بين الشاشات الأربع للدرس الأول.</p>
        </div>
        ${
          !isInstructor
            ? `<button type="button" class="btn btn-primary" id="book-go-missions-top">
                 <i data-lucide="target"></i>
                 <span>مهام الدرس الأول</span>
               </button>`
            : ''
        }
      </div>

      <div class="lesson-tabs-strip">${tabsHtml}</div>

      <div class="l1-screen-tabs">${screenTabsHtml}</div>

      <div class="l1-poster-card">
        ${screenContentHtml}

        <div class="l1-screen-footer-nav">
          <button type="button" class="btn btn-outline" id="l1-prev-screen" ${screenNum <= 1 ? 'disabled' : ''}>
            <i data-lucide="arrow-right"></i>
            <span>الشاشة السابقة</span>
          </button>
          <span class="pill pill-navy">الشاشة ${screenNum} من 4</span>
          ${
            screenNum < 4
              ? `<button type="button" class="btn btn-primary" id="l1-next-screen">
                   <span>الشاشة التالية</span>
                   <i data-lucide="arrow-left"></i>
                 </button>`
              : !isInstructor
              ? `<button type="button" class="btn btn-yellow" id="book-go-missions-bottom">
                   <i data-lucide="rocket"></i>
                   <span>ابدأ مهام الدرس الأول!</span>
                 </button>`
              : `<button type="button" class="btn btn-mint" id="l1-restart-screens">العودة للشاشة 1</button>`
          }
        </div>
      </div>
    `;

    bindBookTabEvents();

    // Zoom toolbar buttons
    const toggleZoomBtn = document.getElementById('toggle-zoom-mode-btn');
    if (toggleZoomBtn) {
      toggleZoomBtn.addEventListener('click', () => {
        state.instructorSettings.zoomTeachingMode = !state.instructorSettings.zoomTeachingMode;
        persistState();
        renderApp();
      });
    }
    const backInstBtn = document.getElementById('zoom-back-inst-btn');
    if (backInstBtn) {
      backInstBtn.addEventListener('click', () => {
        state.instructorSettings.zoomTeachingMode = false;
        persistState();
        setView('inst-overview');
      });
    }

    // Screen tabs & prev/next
    document.querySelectorAll('[data-l1-screen]').forEach((btn) => {
      btn.addEventListener('click', () => {
        uiState.l1Screen = Number(btn.dataset.l1Screen);
        renderApp();
      });
    });
    const prevBtn = document.getElementById('l1-prev-screen');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (uiState.l1Screen > 1) {
          uiState.l1Screen -= 1;
          renderApp();
        }
      });
    }
    const nextBtn = document.getElementById('l1-next-screen');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (uiState.l1Screen < 4) {
          uiState.l1Screen += 1;
          renderApp();
        }
      });
    }
    const restartBtn = document.getElementById('l1-restart-screens');
    if (restartBtn) {
      restartBtn.addEventListener('click', () => {
        uiState.l1Screen = 1;
        renderApp();
      });
    }

    // Screen 1 bindings: Cat Pixel Zoom + Class Question
    if (screenNum === 1) {
      drawCatPixelLab(uiState.l1PixelZoom);
      const slider = document.getElementById('cat-zoom-slider');
      if (slider) {
        slider.addEventListener('input', (e) => {
          uiState.l1PixelZoom = Number(e.target.value);
          const lbl = document.getElementById('pixel-zoom-label');
          const pill = document.getElementById('pixel-zoom-pill');
          if (lbl) lbl.textContent = `${uiState.l1PixelZoom}x`;
          if (pill) {
            pill.textContent =
              uiState.l1PixelZoom >= 4 ? 'ظهرت مربعات البيكسل!' : 'كبّر أكثر لتشاهد المربعات';
          }
          drawCatPixelLab(uiState.l1PixelZoom);
        });
      }
      const qBtn = document.getElementById('l1-class-q-btn');
      if (qBtn) {
        qBtn.addEventListener('click', () => {
          uiState.l1ClassQuestionOpen = !uiState.l1ClassQuestionOpen;
          renderApp();
        });
      }
    }

    // Screen 3 bindings: Light Switch & Send Message
    if (screenNum === 3) {
      const swBtn = document.getElementById('l1-light-switch-btn');
      if (swBtn) {
        swBtn.addEventListener('click', () => {
          uiState.l1LightSwitchOn = !uiState.l1LightSwitchOn;
          renderApp();
        });
      }
      const msgBtn = document.getElementById('l1-send-msg-btn');
      if (msgBtn) {
        msgBtn.addEventListener('click', () => {
          uiState.l1MessageSent = !uiState.l1MessageSent;
          renderApp();
        });
      }
    }

    // Screen 4 bindings: Discovery Table + Save Mission + Lesson Challenge
    if (screenNum === 4) {
      document.querySelectorAll('[data-disc-row]').forEach((input) => {
        input.addEventListener('input', (e) => {
          const idx = Number(e.target.dataset.discRow);
          const field = e.target.dataset.discField;
          if (!uiState.l1DiscoveryDraft[idx]) {
            uiState.l1DiscoveryDraft[idx] = { device: '', input: '', output: '' };
          }
          uiState.l1DiscoveryDraft[idx][field] = e.target.value;
        });
      });

      const saveBtn = document.getElementById('l1-save-discovery-btn');
      if (saveBtn) {
        saveBtn.addEventListener('click', async () => {
          const rows = uiState.l1DiscoveryDraft.map((r) => ({
            device: (r.device || '').trim(),
            input: (r.input || '').trim(),
            output: (r.output || '').trim()
          }));

          const incomplete = rows.some((r) => r.device.length < 2 || r.input.length < 3 || r.output.length < 3);
          if (incomplete) {
            showToast('اكتب اسم الجهاز والإدخال والإخراج لكل الأجهزة الثلاثة قبل الحفظ!', 'error');
            return;
          }

          const firstSave = !progress.lesson1DiscoveryTask;
          const nextTask = { devices: rows, savedAt: new Date().toISOString().split('T')[0] };

          if (!isInstructor) {
            const summaryText = rows
              .map((r, i) => `${i + 1}) ${r.device}: الإدخال [${r.input}] ← الإخراج [${r.output}]`)
              .join(' | ');
            const rewardXP = firstSave ? lesson.book.screens[3].discoveryTask.xp : 0;
            const nextXP = (progress.xp || 0) + rewardXP;
            const lvInfo = DATA.getExplorerLevelInfo(nextXP);
            try {
              setGlobalLoading(true, 'جاري حفظ مهمة الاستكشاف في السحابة...');
              await saveShortSubmissionToDB(
                progress,
                lesson,
                { level: 0, title: 'مهمة الاستكشاف: أجهزة البيت الذكية', type: 'discovery_task' },
                summaryText
              );
              await DB.updateProfileFields(state.currentUser.id, {
                lesson1_discovery_task: nextTask,
                xp: nextXP,
                current_level: lvInfo.current.level
              });
              progress.lesson1DiscoveryTask = nextTask;
              progress.xp = nextXP;
              progress.currentLevel = lvInfo.current.level;
              if (firstSave) {
                showToast(`رائع! حصلت على +${rewardXP} نجمة وفُتح التحدي الخاص بالدرس!`);
              } else {
                showToast('تم تحديث مهمة الاستكشاف وحفظها بنجاح!');
              }
            } catch (err) {
              showToast(DB.translateError(err, 'تعذر حفظ مهمة الاستكشاف.'), 'error');
              return;
            } finally {
              setGlobalLoading(false);
            }
          } else {
            progress.lesson1DiscoveryTask = nextTask;
            showToast('معاينة المدرب لمهمة الاستكشاف تمت بنجاح');
          }

          renderApp();
        });
      }

      document.querySelectorAll('[data-l1-ch-opt]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const idx = Number(btn.dataset.l1ChOpt);
          const ch = lesson.book.screens[3].unlockedChallenge;
          uiState.l1ChallengeSelected = idx;
          if (idx === ch.correctIndex) {
            if (!isInstructor && !progress.lesson1ChallengeSolved) {
              const nextXP = (progress.xp || 0) + ch.xp;
              const lvInfo = DATA.getExplorerLevelInfo(nextXP);
              const nextKC = progress.completedKnowledgeChecks.includes(1)
                ? progress.completedKnowledgeChecks
                : [...progress.completedKnowledgeChecks, 1];
              try {
                setGlobalLoading(true, 'جاري حفظ نتيجة التحدي...');
                await DB.updateProfileFields(state.currentUser.id, {
                  lesson1_challenge_solved: true,
                  completed_knowledge_checks: nextKC,
                  xp: nextXP,
                  current_level: lvInfo.current.level
                });
                progress.lesson1ChallengeSolved = true;
                progress.completedKnowledgeChecks = nextKC;
                progress.xp = nextXP;
                progress.currentLevel = lvInfo.current.level;
                showToast(`إجابة صحيحة! +${ch.xp} نجمة`);
              } catch (err) {
                showToast(DB.translateError(err, 'تعذر حفظ نتيجة التحدي.'), 'error');
              } finally {
                setGlobalLoading(false);
              }
            } else if (isInstructor) {
              showToast('إجابة صحيحة! (معاينة المدرب)');
              uiState.l1ChallengeSelected = null;
            }
            uiState.l1ChallengeFeedback = null;
          } else {
            uiState.l1ChallengeFeedback = 'قريبة! تذكر: مرحلة التفكير والحساب داخل الجهاز اسمها المعالجة (Processing).';
          }
          renderApp();
        });
      });

      const afterSaveMissionsBtn = document.getElementById('l1-open-missions-after-save');
      if (afterSaveMissionsBtn) {
        afterSaveMissionsBtn.addEventListener('click', () => {
          const nextLv = Math.min(lesson.missions.length, (progress.completedMissions[1] || []).length + 1);
          setView('missions', { missionLessonId: 1, missionLevel: nextLv });
        });
      }
    }

    const jumpToMissions = () => {
      if (!DATA.isLessonUnlocked(lesson.id, progress)) {
        showToast(`الدرس ${lesson.id} مقفل حالياً — أكمل الدرس السابق أو اطلب من المدرب فتحه`, 'warning');
        return;
      }
      const nextLv = Math.min(lesson.missions.length, (progress.completedMissions[lesson.id] || []).length + 1);
      setView('missions', { missionLessonId: lesson.id, missionLevel: nextLv });
    };

    const topBtn = document.getElementById('book-go-missions-top');
    const botBtn = document.getElementById('book-go-missions-bottom');
    if (topBtn) topBtn.addEventListener('click', jumpToMissions);
    if (botBtn) botBtn.addEventListener('click', jumpToMissions);
  }

  async function handleLesson2LabComplete(starsEarned, isInstructor) {
    const progress = getStudentProgress();
    const rewardMsg = `مبروك! كسبت ${starsEarned} نجمة ⭐ وحصلت على وسام مروض الذكاء الاصطناعي 🏅`;

    if (isInstructor) {
      launchConfetti();
      showToast(rewardMsg);
      return;
    }

    const alreadyGotBadge = Array.isArray(progress.earnedBadges) && progress.earnedBadges.includes('badge-2');
    const alreadyGotKC = Array.isArray(progress.completedKnowledgeChecks) && progress.completedKnowledgeChecks.includes(2);

    if (!alreadyGotBadge || !alreadyGotKC) {
      const nextXP = (progress.xp || 0) + (!alreadyGotKC ? starsEarned : 0);
      const lvInfo = DATA.getExplorerLevelInfo(nextXP);
      const nextBadges = alreadyGotBadge ? [...progress.earnedBadges] : [...(progress.earnedBadges || []), 'badge-2'];
      const nextKC = alreadyGotKC ? [...progress.completedKnowledgeChecks] : [...(progress.completedKnowledgeChecks || []), 2];

      try {
        await DB.updateProfileFields(state.currentUser.id, {
          xp: nextXP,
          current_level: lvInfo.current.level,
          earned_badges: nextBadges,
          completed_knowledge_checks: nextKC
        });
        progress.xp = nextXP;
        progress.currentLevel = lvInfo.current.level;
        progress.earnedBadges = nextBadges;
        progress.completedKnowledgeChecks = nextKC;
        renderTopStatsBar();
        renderNavigation();
        refreshIcons();
      } catch (err) {
        showToast(DB.translateError(err, 'تعذر حفظ مكافأة المختبر في السحابة.'), 'error');
        return;
      }
    }

    launchConfetti();
    showToast(rewardMsg);
  }

  function renderLesson2InteractiveBook(lesson, progress, isInstructor, zoomActive, tabsHtml) {
    const screens = lesson.book.screens;
    const screenNum = Math.min(4, Math.max(1, uiState.l2Screen || 1));
    const currentScreen = screens[screenNum - 1];

    // Hydrate Lesson 2 Home Mission from submissions if draft is empty
    const savedHomeSub = (progress.submittedResponses || []).find(
      (s) => s.lessonId === 2 && s.level === 0 && s.type === 'home_mission'
    );
    if (
      savedHomeSub &&
      uiState.l2HomeMissionDraft.every((d) => !d.app && !d.role)
    ) {
      const parts = String(savedHomeSub.answerText || '').split('|');
      parts.forEach((p, idx) => {
        if (idx >= 3) return;
        const m = p.trim().match(/^\d+\)\s*(.+?):\s*\[(.+?)\]$/);
        if (m) {
          uiState.l2HomeMissionDraft[idx] = { app: m[1].trim(), role: m[2].trim() };
        }
      });
    }

    const screenTabsHtml = screens
      .map(
        (s) => `
          <button type="button" class="l1-screen-tab ${s.id === screenNum ? 'active' : ''}" data-l2-screen="${s.id}">
            ${s.tabTitle}
          </button>
        `
      )
      .join('');

    const renderPosterCard = (screenObj) => `
      <div class="l2-book-image-card" data-l2-zoom-img="${escapeHtml(screenObj.imagePath)}" data-l2-zoom-title="${escapeHtml(screenObj.title)}" role="button" tabindex="0" title="اضغط لتكبير صفحة الكتاب">
        <div class="l2-poster-toolbar">
          <span class="pill pill-blue">📖 صفحة من الكتاب التفاعلي</span>
          <span class="l2-zoom-pill">🔍 اضغط لتكبير الصورة</span>
        </div>
        <img src="${escapeHtml(screenObj.imagePath)}" alt="${escapeHtml(screenObj.imageAlt || screenObj.title)}" class="l2-book-poster-img" loading="eager" />
      </div>
    `;

    let screenContentHtml = '';

    if (screenNum === 1) {
      screenContentHtml = `
        <div style="text-align:center;">
          <div class="l1-poster-title">الدرس الثاني: ${lesson.titleAr}</div><br>
          <span class="l1-pill-subtitle">${currentScreen.title}</span>
        </div>

        <div class="ipo-intro-banner">${currentScreen.intro}</div>

        <div class="l2-compare-grid">
          ${currentScreen.comparisons
            ? ''
            : currentScreen.explanationCards
                .map(
                  (c) => `
                    <div class="l2-compare-card ${c.color}">
                      <h4><span>${c.icon}</span><span>${c.title}</span></h4>
                      <p style="font-size:0.96rem;line-height:1.85;color:var(--navy);">${c.desc}</p>
                    </div>
                  `
                )
                .join('')}
        </div>

        ${renderPosterCard(currentScreen)}

        <div class="class-question-box">
          <div style="flex:1;">
            <strong style="display:block;font-size:1rem;color:var(--navy);margin-bottom:4px;">💬 ${currentScreen.classQuestion}</strong>
            ${
              uiState.l2ClassQuestionOpen
                ? `<div style="margin-top:8px;background:#FFFFFF;padding:10px 14px;border-radius:12px;border:1px solid #7DD3FC;color:#0369A1;font-weight:700;">
                     ✨ ${currentScreen.classQuestionReveal}
                   </div>`
                : ''
            }
          </div>
          <button type="button" class="btn btn-sm btn-primary" id="l2-class-q-btn">
            ${uiState.l2ClassQuestionOpen ? 'إخفاء الإجابة' : 'اكتشف الإجابة'}
          </button>
        </div>
      `;
    } else if (screenNum === 2) {
      screenContentHtml = `
        <div style="text-align:center;">
          <div class="l1-poster-title">${currentScreen.title}</div>
        </div>

        <div class="ipo-intro-banner">${currentScreen.intro}</div>

        <div class="ipo-flow-row">
          ${currentScreen.steps
            .map(
              (st, idx) => `
                <div class="ipo-step-card ${st.color}">
                  <div style="font-size:2rem;margin-bottom:6px;">${st.icon}</div>
                  <h4>${st.num}. ${st.title}</h4>
                  <p style="font-size:0.94rem;color:var(--navy);font-weight:600;line-height:1.7;">${st.desc}</p>
                </div>
                ${idx < currentScreen.steps.length - 1 ? `<div class="ipo-flow-arrow">←</div>` : ''}
              `
            )
            .join('')}
        </div>

        ${renderPosterCard(currentScreen)}

        <div class="l2-hero-alerts-box">
          <div class="l2-hero-alerts-title">${currentScreen.heroAlerts.heading}</div>
          <div class="l2-hero-alerts-grid">
            ${currentScreen.heroAlerts.items
              .map(
                (item) => `
                  <div class="l2-hero-alert-item">
                    <div class="l2-alert-icon">${item.icon}</div>
                    <div>
                      <strong>${item.title}</strong>
                      <p>${item.text}</p>
                    </div>
                  </div>
                `
              )
              .join('')}
          </div>
        </div>
      `;
    } else if (screenNum === 3) {
      const pg = currentScreen.predictGame;
      const predChosen = uiState.l2PredictGameSelected;
      const predCorrect = predChosen === pg.correctIndex;

      screenContentHtml = `
        <div style="text-align:center;">
          <div class="l1-poster-title">${currentScreen.title}</div>
        </div>

        <div class="ipo-intro-banner">${currentScreen.intro}</div>

        ${renderPosterCard(currentScreen)}

        <!-- Quick Prediction Word Game -->
        <div class="l2-predict-game-card">
          <div class="card-title-row" style="margin-bottom:8px;">
            <h3 class="card-title" style="margin:0;">${pg.heading}</h3>
            <span class="pill pill-purple">لعبة العقل الذكي</span>
          </div>
          <p class="daily-question-text" style="margin-bottom:10px;">${pg.question}</p>
          <div class="l2-predict-options">
            ${pg.options
              .map((opt, idx) => {
                let cls = 'daily-opt-btn';
                if (predChosen === idx) {
                  cls += idx === pg.correctIndex ? ' correct' : ' wrong';
                }
                return `
                  <button type="button" class="${cls}" data-l2-pred-opt="${idx}">
                    <span>${opt}</span>
                    ${predChosen === idx && idx === pg.correctIndex ? '<span>✓</span>' : ''}
                  </button>
                `;
              })
              .join('')}
          </div>
          ${
            predChosen !== null
              ? `<div class="daily-feedback" style="background:${predCorrect ? 'var(--mint-soft)' : 'var(--yellow-soft)'};color:${predCorrect ? '#065F46' : '#92400E'};">
                   ${predCorrect ? `🎉 ${pg.explanation}` : '😄 قريبة! فكر في المثل الشعبي المشهور: «القرد في عين أمه...» وجرّب تاني!'}
                 </div>`
              : ''
          }
        </div>

        <div class="l2-quick-challenge">
          <strong style="font-size:1.02rem;color:var(--navy);">${currentScreen.quickChallenge.heading}: ${currentScreen.quickChallenge.prompt}</strong>
          <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
            <input type="text" id="l2-quick-ch-input" class="discovery-input" style="flex:1;min-width:240px;" placeholder="${escapeHtml(currentScreen.quickChallenge.placeholder)}" value="${escapeHtml(uiState.l2QuickChallengeDraft)}" />
            <button type="button" class="btn btn-sm btn-primary" id="l2-quick-ch-btn">تأكيد الفكرة</button>
          </div>
          ${
            uiState.l2QuickChallengeDone
              ? `<div style="background:#ECFDF5;border:1.5px solid #6EE7B7;color:#065F46;padding:10px 14px;border-radius:12px;font-weight:800;">
                   🌟 فكرة رائعة يا مستكشف! الذكاء الاصطناعي موجود حوالينا دايماً لمساعدتنا وتسهيل حياتنا.
                 </div>`
              : ''
          }
        </div>
      `;
    } else {
      const hm = currentScreen.homeMission;
      const isHomeSaved = Boolean(savedHomeSub);

      screenContentHtml = `
        <div style="text-align:center;">
          <div class="l1-poster-title">${currentScreen.title}</div>
        </div>

        ${renderPosterCard(currentScreen)}

        <!-- Highlighted Practical Class Mission Card -->
        <div class="l2-lab-launcher-card">
          <div>
            <h3>${currentScreen.lab.heading}</h3>
            <p>${currentScreen.lab.desc}</p>
          </div>
          <button type="button" class="btn btn-primary" id="l2-scroll-to-lab-btn">
            <i data-lucide="camera"></i>
            <span>${currentScreen.lab.ctaLabel}</span>
          </button>
        </div>

        <!-- Client-Side AI Image Trainer Lab Mount -->
        <div id="lesson2-ai-lab-mount"></div>

        <!-- Home Mission Table -->
        <div class="l1-subbox" style="border-color:#FDBA74;background:#FFFFFF;margin-top:10px;">
          <div class="card-title-row" style="margin-bottom:8px;">
            <h3 class="card-title" style="margin:0;">${hm.heading}</h3>
            <span class="pill ${isHomeSaved ? 'pill-mint' : 'pill-yellow'}">${isHomeSaved ? 'تم الحفظ ✓' : `+${hm.xp} نجمة`}</span>
          </div>
          <p style="font-size:0.95rem;font-weight:700;color:var(--navy);">${hm.prompt}</p>

          <div class="discovery-table-wrap">
            <table class="discovery-table">
              <thead>
                <tr>
                  <th style="width:36%;">اسم التطبيق أو الجهاز</th>
                  <th>بيعمل إيه بالذكاء الاصطناعي؟</th>
                </tr>
              </thead>
              <tbody>
                <tr class="example-row">
                  <td>${hm.exampleRow.app}</td>
                  <td>${hm.exampleRow.role}</td>
                </tr>
                ${[0, 1, 2]
                  .map((rowIdx) => {
                    const row = uiState.l2HomeMissionDraft[rowIdx] || { app: '', role: '' };
                    return `
                      <tr>
                        <td>
                          <input type="text" class="discovery-input" data-l2-row="${rowIdx}" data-l2-field="app" placeholder="تطبيق أو جهاز ${rowIdx + 1}" value="${escapeHtml(row.app)}" />
                        </td>
                        <td>
                          <input type="text" class="discovery-input" data-l2-row="${rowIdx}" data-l2-field="role" placeholder="بيعمل إيه بالذكاء الاصطناعي؟" value="${escapeHtml(row.role)}" />
                        </td>
                      </tr>
                    `;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>

          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" id="l2-save-home-btn">
              <i data-lucide="save"></i>
              <span>${isHomeSaved ? 'تحديث مهمة البيت' : 'حفظ مهمة البيت'}</span>
            </button>
            <button type="button" class="btn btn-outline no-print" id="l2-print-mission-btn">
              <i data-lucide="printer"></i>
              <span>طباعة جدول المهمة</span>
            </button>
            ${
              !isInstructor && isHomeSaved
                ? `<button type="button" class="btn btn-mint" id="l2-open-missions-after-save">
                     <i data-lucide="rocket"></i>
                     <span>انتقل إلى مهام الدرس الثاني</span>
                   </button>`
                : ''
            }
          </div>
        </div>

        <!-- Encouraging Session Reward Badge Footer -->
        <div class="l2-footer-badge-bar">
          <div class="l3-island-tag">
            <span>🏝️</span>
            <span>${currentScreen.islandName}</span>
          </div>
          <div class="l3-badge-banner">
            <span>🏅</span>
            <div>
              <small>وسام الحصة:</small>
              <strong>${currentScreen.badgeName}</strong>
            </div>
          </div>
        </div>
      `;
    }

    mainContent.innerHTML = `
      ${
        isInstructor
          ? `<div class="zoom-mode-toolbar">
               <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                 <span style="font-size:1.35rem;">📺</span>
                 <div>
                   <strong>${zoomActive ? 'وضع التدريس المباشر عبر الزووم مفعّل' : 'وضع عرض الكتاب للمدرب'}</strong>
                   <div style="font-size:0.8rem;color:#CBD5E1;">الدرس 2: ${lesson.titleAr} — ${currentScreen.tabTitle}</div>
                 </div>
               </div>
               <div style="display:flex;gap:8px;flex-wrap:wrap;">
                 <button type="button" class="btn btn-sm ${zoomActive ? 'btn-yellow' : 'btn-primary'}" id="toggle-zoom-mode-btn">
                   <i data-lucide="${zoomActive ? 'minimize-2' : 'maximize-2'}"></i>
                   <span>${zoomActive ? 'إلغاء ملء الشاشة' : 'تفعيل وضع ملء الشاشة'}</span>
                 </button>
                 <button type="button" class="btn btn-sm btn-outline" id="zoom-back-inst-btn">
                   <i data-lucide="arrow-right"></i>
                   <span>العودة للوحة المدرب</span>
                 </button>
               </div>
             </div>`
          : ''
      }

      <div class="view-header">
        <div>
          <h1>الكتاب الرقمي التفاعلي 📖</h1>
          <p>تصفح صفحات الدرس الثاني واستكشف بنفسك إزاي الذكاء الاصطناعي بيتعلّم ويتوقع.</p>
        </div>
      </div>

      <div class="lesson-tabs-strip">${tabsHtml}</div>

      <div class="l1-interactive-shell">
        <div class="l1-screen-tabs">${screenTabsHtml}</div>
        <div class="l1-page-card">
          ${screenContentHtml}
        </div>
        <div class="l1-nav-footer">
          <button type="button" class="btn btn-outline" id="l2-prev-screen" ${screenNum <= 1 ? 'disabled' : ''}>
            <i data-lucide="arrow-right"></i>
            <span>الصفحة السابقة</span>
          </button>
          <span class="pill pill-blue">صفحة ${screenNum} من 4</span>
          ${
            screenNum < 4
              ? `<button type="button" class="btn btn-primary" id="l2-next-screen">
                   <span>الصفحة التالية</span>
                   <i data-lucide="arrow-left"></i>
                 </button>`
              : !isInstructor
              ? `<button type="button" class="btn btn-yellow" id="book-go-missions-bottom">
                   <i data-lucide="rocket"></i>
                   <span>ابدأ مهام الدرس الثاني!</span>
                 </button>`
              : `<button type="button" class="btn btn-mint" id="l2-restart-screens">العودة للصفحة 1</button>`
          }
        </div>
      </div>
    `;

    bindBookTabEvents();

    const toggleZoomBtn = document.getElementById('toggle-zoom-mode-btn');
    if (toggleZoomBtn) {
      toggleZoomBtn.addEventListener('click', () => {
        state.instructorSettings.zoomTeachingMode = !state.instructorSettings.zoomTeachingMode;
        renderApp();
      });
    }
    const backInstBtn = document.getElementById('zoom-back-inst-btn');
    if (backInstBtn) {
      backInstBtn.addEventListener('click', () => {
        if (AI_LAB) AI_LAB.unmount();
        state.instructorSettings.zoomTeachingMode = false;
        setView('inst-overview');
      });
    }

    document.querySelectorAll('[data-l2-screen]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (AI_LAB) AI_LAB.unmount();
        uiState.l2Screen = Number(btn.dataset.l2Screen);
        renderApp();
      });
    });
    const prevBtn = document.getElementById('l2-prev-screen');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (uiState.l2Screen > 1) {
          if (AI_LAB) AI_LAB.unmount();
          uiState.l2Screen -= 1;
          renderApp();
        }
      });
    }
    const nextBtn = document.getElementById('l2-next-screen');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (uiState.l2Screen < 4) {
          if (AI_LAB) AI_LAB.unmount();
          uiState.l2Screen += 1;
          renderApp();
        }
      });
    }
    const restartBtn = document.getElementById('l2-restart-screens');
    if (restartBtn) {
      restartBtn.addEventListener('click', () => {
        if (AI_LAB) AI_LAB.unmount();
        uiState.l2Screen = 1;
        renderApp();
      });
    }

    mainContent.querySelectorAll('[data-l2-zoom-img]').forEach((card) => {
      const openImgModal = () => {
        const src = card.getAttribute('data-l2-zoom-img');
        const title = card.getAttribute('data-l2-zoom-title') || 'صفحة من الكتاب الرقمي';
        openModal(
          `
            <div style="text-align:center;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;">
                <strong style="font-size:1.05rem;color:var(--navy);">${escapeHtml(title)}</strong>
                <button type="button" class="btn btn-sm btn-outline" id="modal-close-btn">إغلاق ✕</button>
              </div>
              <img src="${escapeHtml(src)}" alt="${escapeHtml(title)}" style="width:100%;max-height:78vh;object-fit:contain;border-radius:16px;border:1.5px solid var(--border);" />
            </div>
          `,
          true
        );
        const closeBtn = document.getElementById('modal-close-btn');
        if (closeBtn) closeBtn.addEventListener('click', closeModal);
      };
      card.addEventListener('click', openImgModal);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openImgModal();
        }
      });
    });

    if (screenNum === 1) {
      const qBtn = document.getElementById('l2-class-q-btn');
      if (qBtn) {
        qBtn.addEventListener('click', () => {
          uiState.l2ClassQuestionOpen = !uiState.l2ClassQuestionOpen;
          renderApp();
        });
      }
    }

    if (screenNum === 3) {
      mainContent.querySelectorAll('[data-l2-pred-opt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          uiState.l2PredictGameSelected = Number(btn.dataset.l2PredOpt);
          if (uiState.l2PredictGameSelected === currentScreen.predictGame.correctIndex) {
            showToast('برافو! توقعت الكلمة الجاية في ثانية 🧠✨');
          }
          renderApp();
        });
      });

      const qInput = document.getElementById('l2-quick-ch-input');
      const qSubmit = document.getElementById('l2-quick-ch-btn');
      if (qInput) {
        qInput.addEventListener('input', (e) => {
          uiState.l2QuickChallengeDraft = e.target.value;
        });
      }
      if (qSubmit) {
        qSubmit.addEventListener('click', () => {
          if (!uiState.l2QuickChallengeDraft || uiState.l2QuickChallengeDraft.trim().length < 4) {
            showToast('اكتب اسم التطبيق أو مثالاً بسيطاً الأول يا مستكشف!', 'warning');
            return;
          }
          uiState.l2QuickChallengeDone = true;
          showToast('إجابة ذكية جداً يا مستكشف! 🌟');
          renderApp();
        });
      }
    }

    if (screenNum === 4) {
      const scrollToLabBtn = document.getElementById('l2-scroll-to-lab-btn');
      if (scrollToLabBtn) {
        scrollToLabBtn.addEventListener('click', () => {
          const mount = document.getElementById('lesson2-ai-lab-mount');
          if (mount) mount.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }

      const printMissionBtn = document.getElementById('l2-print-mission-btn');
      if (printMissionBtn) {
        printMissionBtn.addEventListener('click', () => window.print());
      }

      if (AI_LAB) {
        const labAlreadyDone =
          Array.isArray(progress.earnedBadges) &&
          progress.earnedBadges.includes('badge-2') &&
          Array.isArray(progress.completedKnowledgeChecks) &&
          progress.completedKnowledgeChecks.includes(2);
        AI_LAB.mount({
          alreadyCompleted: labAlreadyDone,
          escapeHtml,
          onTrainingComplete: (stars) => handleLesson2LabComplete(stars, isInstructor)
        });
      }

      document.querySelectorAll('[data-l2-row]').forEach((inp) => {
        inp.addEventListener('input', (e) => {
          const r = Number(e.target.dataset.l2Row);
          const f = e.target.dataset.l2Field;
          if (!uiState.l2HomeMissionDraft[r]) uiState.l2HomeMissionDraft[r] = { app: '', role: '' };
          uiState.l2HomeMissionDraft[r][f] = e.target.value;
        });
      });

      const saveHomeBtn = document.getElementById('l2-save-home-btn');
      if (saveHomeBtn) {
        saveHomeBtn.addEventListener('click', async () => {
          const rows = uiState.l2HomeMissionDraft.map((r) => ({
            app: (r.app || '').trim(),
            role: (r.role || '').trim()
          }));
          const incomplete = rows.some((r) => r.app.length < 2 || r.role.length < 4);
          if (incomplete) {
            showToast('اكتب اسم التطبيق أو الجهاز وماذا يفعل بالذكاء الاصطناعي في الصفوف الثلاثة قبل الحفظ!', 'error');
            return;
          }

          const firstSave = !savedHomeSub;
          const summaryText = rows
            .map((r, i) => `${i + 1}) ${r.app}: [${r.role}]`)
            .join(' | ');

          if (!isInstructor) {
            const rewardStars = firstSave ? currentScreen.homeMission.xp : 0;
            const nextXP = (progress.xp || 0) + rewardStars;
            const lvInfo = DATA.getExplorerLevelInfo(nextXP);
            try {
              setGlobalLoading(true, 'جاري حفظ مهمة البيت في السحابة...');
              await saveShortSubmissionToDB(
                progress,
                lesson,
                { level: 0, title: 'تحدي صائد الذكاء الاصطناعي - مهمة البيت', type: 'home_mission' },
                summaryText
              );
              if (rewardStars > 0) {
                await DB.updateProfileFields(state.currentUser.id, {
                  xp: nextXP,
                  current_level: lvInfo.current.level
                });
                progress.xp = nextXP;
                progress.currentLevel = lvInfo.current.level;
              }
              showToast(
                firstSave
                  ? `عاش يا بطل! تم حفظ مهمة البيت وكسبت +${rewardStars} نجمة ⭐`
                  : 'تم تحديث مهمة البيت وحفظها بنجاح!'
              );
            } catch (err) {
              showToast(DB.translateError(err, 'تعذر حفظ مهمة البيت.'), 'error');
              return;
            } finally {
              setGlobalLoading(false);
            }
          } else {
            showToast('معاينة المدرب لمهمة البيت تمت بنجاح');
          }

          renderApp();
        });
      }

      const afterSaveBtn = document.getElementById('l2-open-missions-after-save');
      if (afterSaveBtn) {
        afterSaveBtn.addEventListener('click', () => {
          const nextLv = Math.min(lesson.missions.length, (progress.completedMissions[2] || []).length + 1);
          setView('missions', { missionLessonId: 2, missionLevel: nextLv });
        });
      }
    }

    const botBtn = document.getElementById('book-go-missions-bottom');
    if (botBtn) {
      botBtn.addEventListener('click', () => {
        if (AI_LAB) AI_LAB.unmount();
        if (!DATA.isLessonUnlocked(lesson.id, progress)) {
          showToast(`الدرس ${lesson.id} مقفل حالياً — أكمل الدرس السابق أو اطلب من المدرب فتحه`, 'warning');
          return;
        }
        const nextLv = Math.min(lesson.missions.length, (progress.completedMissions[lesson.id] || []).length + 1);
        setView('missions', { missionLessonId: lesson.id, missionLevel: nextLv });
      });
    }
  }

  function renderDigitalBook() {
    const progress = getStudentProgress();
    const lesson = DATA.LESSONS.find((l) => l.id === state.activeBookLessonId) || DATA.LESSONS[0];
    const isInstructor = state.currentUser && state.currentUser.role === 'instructor';

    const tabsHtml = DATA.LESSONS.map((l) => `
      <button type="button" class="lesson-tab-btn ${l.id === lesson.id ? 'active' : ''}" data-book-tab="${l.id}">
        <span>${l.emoji}</span>
        <span>الدرس ${l.id}: ${l.titleAr}</span>
      </button>
    `).join('');

    const zoomActive = isInstructor && Boolean(state.instructorSettings && state.instructorSettings.zoomTeachingMode);

    if (lesson.id === 1 && lesson.book.mode === 'interactive_4screens') {
      if (window.TAMAYYUZ_LESSON1) {
        window.TAMAYYUZ_LESSON1.render({
          lesson,
          progress,
          isInstructor,
          zoomActive,
          tabsHtml,
          state,
          uiState,
          DATA,
          DB,
          mainContent,
          escapeHtml,
          showToast,
          setGlobalLoading,
          saveShortSubmissionToDB,
          drawCatPixelLab,
          persistState,
          renderApp,
          bindBookTabEvents,
          setView,
          openModal,
          closeModal,
          launchConfetti
        });
        return;
      }
      renderLesson1InteractiveBook(lesson, progress, isInstructor, zoomActive, tabsHtml);
      return;
    }
    if (lesson.id === 2 && lesson.book.mode === 'interactive_4screens') {
      renderLesson2InteractiveBook(lesson, progress, isInstructor, zoomActive, tabsHtml);
      return;
    }
    if (lesson.id === 3 && lesson.book.mode === 'interactive_4screens' && window.TAMAYYUZ_LESSON3) {
      window.TAMAYYUZ_LESSON3.render({
        lesson,
        progress,
        isInstructor,
        zoomActive,
        tabsHtml,
        state,
        uiState,
        DATA,
        DB,
        mainContent,
        escapeHtml,
        showToast,
        setGlobalLoading,
        saveShortSubmissionToDB,
        renderApp,
        bindBookTabEvents,
        setView,
        openModal,
        closeModal,
        launchConfetti
      });
      return;
    }
    if (lesson.id === 4 && lesson.book.mode === 'interactive_4screens' && window.TAMAYYUZ_LESSON4) {
      window.TAMAYYUZ_LESSON4.render({
        lesson,
        progress,
        isInstructor,
        zoomActive,
        tabsHtml,
        state,
        uiState,
        DATA,
        DB,
        mainContent,
        escapeHtml,
        showToast,
        setGlobalLoading,
        saveShortSubmissionToDB,
        renderApp,
        bindBookTabEvents,
        setView,
        openModal,
        closeModal,
        launchConfetti
      });
      return;
    }
    if (lesson.id === 5 && lesson.book.mode === 'interactive_4screens' && window.TAMAYYUZ_LESSON5) {
      window.TAMAYYUZ_LESSON5.render({
        lesson,
        progress,
        isInstructor,
        zoomActive,
        tabsHtml,
        state,
        uiState,
        DATA,
        DB,
        mainContent,
        escapeHtml,
        showToast,
        setGlobalLoading,
        saveShortSubmissionToDB,
        renderApp,
        bindBookTabEvents,
        setView,
        openModal,
        closeModal,
        launchConfetti
      });
      return;
    }
    if (lesson.id === 6 && lesson.book.mode === 'interactive_4screens' && window.TAMAYYUZ_LESSON6) {
      window.TAMAYYUZ_LESSON6.render({
        lesson,
        progress,
        isInstructor,
        zoomActive,
        tabsHtml,
        state,
        uiState,
        DATA,
        DB,
        mainContent,
        escapeHtml,
        showToast,
        setGlobalLoading,
        saveShortSubmissionToDB,
        renderApp,
        bindBookTabEvents,
        setView,
        openModal,
        closeModal,
        launchConfetti
      });
      return;
    }
    if (lesson.id === 7 && lesson.book.mode === 'interactive_4screens' && window.TAMAYYUZ_LESSON7) {
      window.TAMAYYUZ_LESSON7.render({
        lesson,
        progress,
        isInstructor,
        zoomActive,
        tabsHtml,
        state,
        uiState,
        DATA,
        DB,
        mainContent,
        escapeHtml,
        showToast,
        setGlobalLoading,
        saveShortSubmissionToDB,
        renderApp,
        bindBookTabEvents,
        setView,
        openModal,
        closeModal,
        launchConfetti
      });
      return;
    }
    if (lesson.id === 8 && lesson.book.mode === 'interactive_4screens' && window.TAMAYYUZ_LESSON8) {
      window.TAMAYYUZ_LESSON8.render({
        lesson,
        progress,
        isInstructor,
        zoomActive,
        tabsHtml,
        state,
        uiState,
        DATA,
        DB,
        mainContent,
        escapeHtml,
        showToast,
        setGlobalLoading,
        saveShortSubmissionToDB,
        renderApp,
        bindBookTabEvents,
        setView,
        openModal,
        closeModal,
        launchConfetti
      });
      return;
    }

    const kc = lesson.book.knowledgeCheck;
    const isKcSolved = progress.completedKnowledgeChecks.includes(lesson.id);

    mainContent.innerHTML = `
      ${
        isInstructor
          ? `<div class="zoom-mode-toolbar">
               <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                 <span style="font-size:1.35rem;">📺</span>
                 <div>
                   <strong>${zoomActive ? 'وضع التدريس المباشر عبر الزووم مفعّل' : 'وضع عرض الكتاب للمدرب'}</strong>
                   <div style="font-size:0.8rem;color:#CBD5E1;">الدرس ${lesson.id}: ${lesson.titleAr} — عرض نظيف وواضح لمشاركة الشاشة مع الطلاب</div>
                 </div>
               </div>
               <div style="display:flex;gap:8px;flex-wrap:wrap;">
                 <button type="button" class="btn btn-sm ${zoomActive ? 'btn-yellow' : 'btn-primary'}" id="toggle-zoom-mode-btn">
                   <i data-lucide="${zoomActive ? 'minimize-2' : 'maximize-2'}"></i>
                   <span>${zoomActive ? 'إلغاء ملء الشاشة' : 'تفعيل وضع ملء الشاشة'}</span>
                 </button>
                 <button type="button" class="btn btn-sm btn-outline" id="zoom-back-inst-btn">
                   <i data-lucide="arrow-right"></i>
                   <span>العودة للوحة المدرب</span>
                 </button>
               </div>
             </div>`
          : ''
      }

      <div class="view-header">
        <div>
          <h1>الكتاب الرقمي التفاعلي 📖</h1>
          <p>محتوى بصري منظم لحصص الزووم المباشرة — اقرأ المفاهيم ثم اختبر فهمك السريع.</p>
        </div>
      </div>

      <div class="lesson-tabs-strip">${tabsHtml}</div>

      <div class="book-banner">
        <div class="book-banner-meta">
          <div class="book-banner-emoji">${lesson.emoji}</div>
          <div>
            <div class="book-en">الدرس ${lesson.id}</div>
            <h2>${lesson.titleAr}</h2>
          </div>
        </div>
        ${
          !isInstructor
            ? `<button type="button" class="btn btn-yellow" id="book-go-missions-top">
                 <i data-lucide="target"></i>
                 <span>انتقل لمهام هذا الدرس</span>
               </button>`
            : `<span class="pill pill-yellow">وضع عرض المدرب لحصة الزووم</span>`
        }
      </div>

      <div class="book-sections-grid">
        <!-- Intro -->
        <div class="card">
          <h3 class="card-title" style="margin-bottom:10px;"><i data-lucide="sparkles"></i> المقدمة</h3>
          <p style="font-size:1rem;color:var(--navy);">${lesson.book.intro}</p>
        </div>

        <!-- Learning Objectives -->
        <div class="card">
          <h3 class="card-title" style="margin-bottom:14px;"><i data-lucide="check-circle-2"></i> أهداف التعلم</h3>
          <ul class="objectives-list">
            ${lesson.book.objectives
              .map(
                (obj) => `
                  <li>
                    <i data-lucide="check"></i>
                    <span>${obj}</span>
                  </li>
                `
              )
              .join('')}
          </ul>
        </div>

        <!-- Illustrated Concept Cards -->
        <div class="card">
          <h3 class="card-title" style="margin-bottom:14px;"><i data-lucide="layers"></i> بطاقات المفاهيم</h3>
          <div class="concepts-grid">
            ${lesson.book.concepts
              .map(
                (c) => `
                  <div class="concept-card">
                    <div class="concept-svg-box">${MAP.renderConceptSVG(c.svgType)}</div>
                    <h4>${c.titleAr}</h4>
                    <p>${c.desc}</p>
                  </div>
                `
              )
              .join('')}
          </div>
        </div>

        <!-- Real Examples -->
        <div class="card">
          <h3 class="card-title" style="margin-bottom:14px;"><i data-lucide="lightbulb"></i> أمثلة واقعية من حياتنا</h3>
          <div class="examples-grid">
            ${lesson.book.examples
              .map(
                (ex) => `
                  <div class="example-box">
                    <h4>${ex.title}</h4>
                    <p>${ex.desc}</p>
                  </div>
                `
              )
              .join('')}
          </div>
        </div>

        <!-- Quick Knowledge Check -->
        <div class="card knowledge-check-card">
          <div class="card-title-row">
            <h3 class="card-title"><i data-lucide="help-circle"></i> تحقق سريع من الفهم</h3>
            <span class="pill ${isKcSolved ? 'pill-mint' : 'pill-yellow'}">${isKcSolved ? 'مكتمل ✓' : `+${kc.xp} نجمة`}</span>
          </div>
          <p class="daily-question-text">${kc.question}</p>
          <div class="daily-options">
            ${kc.options
              .map((opt, idx) => {
                let cls = 'daily-opt-btn';
                if (isKcSolved && idx === kc.correctIndex) cls += ' correct';
                else if (uiState.selectedBookAnswer === idx && idx !== kc.correctIndex) cls += ' wrong';
                return `
                  <button type="button" class="${cls}" data-kc-opt="${idx}" ${isKcSolved ? 'disabled' : ''}>
                    <span>${opt}</span>
                    ${isKcSolved && idx === kc.correctIndex ? '<span>✓</span>' : ''}
                  </button>
                `;
              })
              .join('')}
          </div>
          ${
            isKcSolved
              ? `<div class="daily-feedback" style="background:var(--mint-soft);color:#065F46;">✅ ${kc.feedback}</div>`
              : uiState.bookCheckFeedback
              ? `<div class="daily-feedback" style="background:var(--danger-soft);color:#991B1B;">${uiState.bookCheckFeedback}</div>`
              : ''
          }
        </div>

        <!-- Summary -->
        <div class="card summary-box">
          <h3 class="card-title" style="margin-bottom:8px;"><i data-lucide="bookmark-check"></i> خلاصة الدرس</h3>
          <p style="font-weight:600;color:var(--navy);margin-bottom:14px;">${lesson.book.summary}</p>
          ${
            !isInstructor
              ? `<button type="button" class="btn btn-primary" id="book-go-missions-bottom">
                   <i data-lucide="rocket"></i>
                   <span>جاهز؟ ابدأ مهام الدرس ${lesson.id} الآن!</span>
                 </button>`
              : ''
          }
        </div>
      </div>
    `;

    bindBookTabEvents();

    const toggleZoomBtn = document.getElementById('toggle-zoom-mode-btn');
    if (toggleZoomBtn) {
      toggleZoomBtn.addEventListener('click', () => {
        state.instructorSettings.zoomTeachingMode = !state.instructorSettings.zoomTeachingMode;
        persistState();
        renderApp();
      });
    }
    const backInstBtn = document.getElementById('zoom-back-inst-btn');
    if (backInstBtn) {
      backInstBtn.addEventListener('click', () => {
        state.instructorSettings.zoomTeachingMode = false;
        persistState();
        setView('inst-overview');
      });
    }

    const jumpToMissions = () => {
      if (!DATA.isLessonUnlocked(lesson.id, progress)) {
        showToast(`الجزيرة ${lesson.code} مقفلة حالياً — أكمل الدرس السابق أو اطلب من المدرب فتحها`, 'warning');
        return;
      }
      const nextLv = Math.min(lesson.missions.length, (progress.completedMissions[lesson.id] || []).length + 1);
      setView('missions', { missionLessonId: lesson.id, missionLevel: nextLv });
    };

    const topBtn = document.getElementById('book-go-missions-top');
    const botBtn = document.getElementById('book-go-missions-bottom');
    if (topBtn) topBtn.addEventListener('click', jumpToMissions);
    if (botBtn) botBtn.addEventListener('click', jumpToMissions);

    document.querySelectorAll('[data-kc-opt]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const idx = Number(btn.dataset.kcOpt);
        uiState.selectedBookAnswer = idx;
        if (idx === kc.correctIndex) {
          if (!isInstructor && !progress.completedKnowledgeChecks.includes(lesson.id)) {
            const nextKC = [...progress.completedKnowledgeChecks, lesson.id];
            const nextXP = (progress.xp || 0) + kc.xp;
            const lvInfo = DATA.getExplorerLevelInfo(nextXP);
            try {
              setGlobalLoading(true, 'جاري حفظ نتيجة الاختبار...');
              await DB.updateProfileFields(state.currentUser.id, {
                completed_knowledge_checks: nextKC,
                xp: nextXP,
                current_level: lvInfo.current.level
              });
              progress.completedKnowledgeChecks = nextKC;
              progress.xp = nextXP;
              progress.currentLevel = lvInfo.current.level;
              showToast(`إجابة صحيحة! حصلت على +${kc.xp} نجمة`);
            } catch (err) {
              showToast(DB.translateError(err, 'تعذر حفظ نتيجة الاختبار.'), 'error');
            } finally {
              setGlobalLoading(false);
            }
          } else if (isInstructor) {
            showToast('إجابة صحيحة! (وضع معاينة المدرب)');
          }
          uiState.bookCheckFeedback = null;
          if (isInstructor) {
            uiState.selectedBookAnswer = null;
          }
        } else {
          uiState.bookCheckFeedback = 'إجابة غير دقيقة — راجع بطاقات المفاهيم بالأعلى وجرّب مرة أخرى!';
        }
        renderApp();
      });
    });
  }

  function bindBookTabEvents() {
    document.querySelectorAll('[data-book-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        uiState.selectedBookAnswer = null;
        uiState.bookCheckFeedback = null;
        setView('book', { bookLessonId: Number(btn.dataset.bookTab) });
      });
    });
  }

  // ========================================================================
  // VIEW 4: MY MISSIONS & LEVEL ENGINE
  // ========================================================================
  function getPromptCriteriaResults(text, criteria) {
    const normalized = (text || '').trim().toLowerCase();
    return criteria.map((c) => {
      let passed = false;
      if (c.type === 'minLength') {
        passed = normalized.length >= c.value;
      } else if (c.type === 'keywordsAny') {
        passed = c.keywords.some((kw) => normalized.includes(kw.toLowerCase()));
      }
      return { ...c, passed };
    });
  }

  async function completeMission(lesson, mission, profileExtraPatch = {}) {
    const progress = getStudentProgress();
    const isStudent = state.currentUser && state.currentUser.role === 'student';

    if (!progress.completedMissions[lesson.id]) {
      progress.completedMissions[lesson.id] = [];
    }

    const firstTimeLevel = !progress.completedMissions[lesson.id].includes(mission.level);
    const nextLevels = firstTimeLevel
      ? [...progress.completedMissions[lesson.id], mission.level].sort((a, b) => a - b)
      : [...progress.completedMissions[lesson.id]];

    const addedXP = firstTimeLevel ? mission.xp : 0;
    const nextXP = (progress.xp || 0) + addedXP;
    const lvInfo = DATA.getExplorerLevelInfo(nextXP);

    const allLevelsDone = lesson.missions.every((m) => nextLevels.includes(m.level));
    const currentSessRow = (progress.sessionsByNum && progress.sessionsByNum[lesson.id]) || {};
    const nextSessionStatus = allLevelsDone ? 'completed' : (currentSessRow.status === 'locked' ? 'unlocked' : (currentSessRow.status || 'unlocked'));
    const nextSessionXP = (currentSessRow.earned_xp || 0) + addedXP;

    let newlyEarnedBadge = null;
    const nextBadges = Array.isArray(progress.earnedBadges) ? [...progress.earnedBadges] : [];
    const firstTimeLessonComplete = allLevelsDone && !progress.completedLessons.includes(lesson.id);

    const profilePatch = {
      xp: nextXP,
      current_level: lvInfo.current.level,
      ...profileExtraPatch
    };

    if (allLevelsDone) {
      const badge = DATA.BADGES.find((b) => b.id === lesson.badgeId);
      if (badge && !nextBadges.includes(badge.id)) {
        nextBadges.push(badge.id);
        newlyEarnedBadge = badge;
        profilePatch.earned_badges = nextBadges;
      }
      if (lesson.id === 8) {
        if (!progress.graduationDate) {
          profilePatch.graduation_date = new Date().toISOString().split('T')[0];
        }
        if (!progress.certificateId) {
          const randCode = Math.floor(1000 + Math.random() * 9000);
          profilePatch.certificate_id = `TMYZ-DE-2026-${randCode}`;
        }
      }
    }

    if (isStudent) {
      setGlobalLoading(true, 'جاري حفظ تقدمك في السحابة...');
      try {
        await DB.updateStudentSession(state.currentUser.id, lesson.id, {
          status: nextSessionStatus,
          completed_levels: nextLevels,
          earned_xp: nextSessionXP
        });
        if (allLevelsDone && lesson.id === 6) {
          const sess7Row = (progress.sessionsByNum && progress.sessionsByNum[7]) || {};
          if (sess7Row.status === 'locked' || !sess7Row.status) {
            await DB.updateStudentSession(state.currentUser.id, 7, { status: 'unlocked' });
          }
        }
        if (allLevelsDone && lesson.id === 7) {
          const sess8Row = (progress.sessionsByNum && progress.sessionsByNum[8]) || {};
          if (sess8Row.status === 'locked' || !sess8Row.status) {
            await DB.updateStudentSession(state.currentUser.id, 8, { status: 'unlocked' });
          }
        }
        await DB.updateProfileFields(state.currentUser.id, profilePatch);
        const freshBundle = await DB.fetchStudentBundle(state.currentUser.id);
        state.students[state.currentUser.id] = freshBundle;
      } finally {
        setGlobalLoading(false);
      }
    } else {
      progress.completedMissions[lesson.id] = nextLevels;
      progress.xp = nextXP;
      if (firstTimeLessonComplete) progress.completedLessons.push(lesson.id);
    }

    if (firstTimeLevel) {
      showToast(`مهمة ناجحة! +${mission.xp} نجمة ⭐`);
    }

    const updatedProgress = getStudentProgress();
    const nextLesson = DATA.LESSONS.find((l) => l.id === lesson.id + 1);
    const nextLessonIsOpen =
      nextLesson && nextLesson.isAvailable && DATA.isLessonUnlocked(nextLesson.id, updatedProgress);

    if (newlyEarnedBadge) {
      launchConfetti();
      const isGradModal = lesson.id === 8;
      openModal(`
        <div style="text-align:center;">
          <div style="font-size:3.5rem;margin-bottom:6px;">${newlyEarnedBadge.icon}</div>
          <span class="pill pill-yellow" style="margin-bottom:10px;">${isGradModal ? 'تخرج رسمي من البرنامج! 🎓' : 'إنجاز جديد مكتسب!'}</span>
          <h2 style="font-size:1.5rem;font-weight:900;margin-bottom:4px;">${isGradModal ? 'مبروك التخرج يا بطل التميّز!' : `أكملت جزيرة ${lesson.titleAr}! 🎉`}</h2>
          <p style="color:var(--purple);font-weight:800;margin-bottom:10px;">حصلت على شارة: ${newlyEarnedBadge.titleAr}</p>
          <p style="color:var(--text-muted);font-size:0.93rem;margin-bottom:18px;">
            ${
              isGradModal
                ? 'أتممت الجزر الثماني جميعها بنجاح باهر! شهادة التخرج الرسمية الخاصة بك جاهزة الآن للعرض والطباعة.'
                : nextLessonIsOpen
                ? `تم فتح الجزيرة التالية على خريطة المغامرة: <strong>${nextLesson.code}. ${nextLesson.titleAr}</strong>!`
                : `أحسنت يا بطل! أتممت مهام هذه السيشن بنجاح — سيقوم مدربك بفتح السيشن التالية (${nextLesson ? nextLesson.titleAr : ''}) لك في موعدكم القادم.`
            }
          </p>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            ${
              isGradModal
                ? `<button type="button" class="btn btn-yellow" id="celeb-open-grad">عرض وطباعة شهادة التخرج 🎓</button>`
                : nextLessonIsOpen
                ? `<button type="button" class="btn btn-primary" id="celeb-next-lesson">انطلق للجزيرة ${nextLesson.code}</button>`
                : `<button type="button" class="btn btn-primary" id="celeb-view-badges">استعرض شاراتي</button>`
            }
            <button type="button" class="btn btn-outline" id="modal-close-btn">متابعة</button>
          </div>
        </div>
      `);
      document.getElementById('modal-close-btn').addEventListener('click', closeModal);
      const gradModalBtn = document.getElementById('celeb-open-grad');
      if (gradModalBtn) {
        gradModalBtn.addEventListener('click', () => {
          closeModal();
          setView('graduation');
        });
      }
      const nextBtn = document.getElementById('celeb-next-lesson');
      if (nextBtn && nextLesson) {
        nextBtn.addEventListener('click', () => {
          closeModal();
          setView('missions', { missionLessonId: nextLesson.id, missionLevel: 1 });
        });
      }
      const badgeBtn = document.getElementById('celeb-view-badges');
      if (badgeBtn) {
        badgeBtn.addEventListener('click', () => {
          closeModal();
          setView('achievements');
        });
      }
    }
  }

  function renderMissions() {
    const progress = getStudentProgress();
    const lesson = DATA.LESSONS.find((l) => l.id === state.activeMissionLessonId) || DATA.LESSONS[0];

    const tabsHtml = DATA.LESSONS.map((l) => `
      <button type="button" class="lesson-tab-btn ${l.id === lesson.id ? 'active' : ''}" data-mission-tab="${l.id}">
        <span>${l.emoji}</span>
        <span>الدرس ${l.id}: ${l.titleAr}</span>
      </button>
    `).join('');

    if (!lesson.isAvailable) {
      mainContent.innerHTML = `
        <div class="view-header">
          <div>
            <h1>مهامي التفاعلية 🎯</h1>
            <p>تدرّج عبر المستويات الأربعة في كل جزيرة لتجمع نقاط الخبرة وتفتح الشارات.</p>
          </div>
        </div>
        <div class="lesson-tabs-strip">${tabsHtml}</div>
        <div class="card placeholder-card">
          <div class="placeholder-emoji">${lesson.emoji}</div>
          <span class="pill pill-purple" style="margin-bottom:10px;">قريباً في الجزء الثاني (Part 2)</span>
          <h2 style="font-size:1.5rem;font-weight:900;margin-bottom:6px;">مهام ${lesson.code}: ${lesson.titleAr}</h2>
          <p style="color:var(--text-muted);max-width:520px;margin:0 auto 18px;">${lesson.placeholderNote}</p>
          <button type="button" class="btn btn-primary" id="mission-back-avail">العودة للمهام المتاحة</button>
        </div>
      `;
      bindMissionTabEvents();
      const b = document.getElementById('mission-back-avail');
      if (b) b.addEventListener('click', () => setView('missions', { missionLessonId: 1, missionLevel: 1 }));
      return;
    }

    const isLessonUnlocked = DATA.isLessonUnlocked(lesson.id, progress);
    if (!isLessonUnlocked) {
      const rec = getRecommendedLesson(progress);
      const anyUnlocked = DATA.LESSONS.some((l) => DATA.isLessonUnlocked(l.id, progress));
      mainContent.innerHTML = `
        <div class="view-header">
          <div>
            <h1>مهامي التفاعلية 🎯</h1>
            <p>أكمل كل جزيرة لتفتح الجزيرة التي تليها في مغامرتك!</p>
          </div>
        </div>
        <div class="lesson-tabs-strip">${tabsHtml}</div>
        <div class="card placeholder-card">
          <div class="placeholder-emoji">🔒</div>
          <h2 style="font-size:1.45rem;font-weight:900;margin-bottom:8px;">مهام الجزيرة ${lesson.code} مقفلة حالياً</h2>
          <p style="color:var(--text-muted);max-width:500px;margin:0 auto 18px;">
            هذه الجزيرة مقفلة حالياً من نظام التقدم أو من قبل المدرب. أكمل الجزيرة السابقة أو انتظر فتحها بعد الحصة المباشرة لفتح مهام <strong>${lesson.titleAr}</strong>.
          </p>
          ${
            anyUnlocked
              ? `<button type="button" class="btn btn-primary" id="go-current-mission-btn">الانتقال إلى الجزيرة المفتوحة (${rec.code}. ${rec.titleAr})</button>`
              : `<button type="button" class="btn btn-outline" id="go-current-mission-btn">العودة إلى الرئيسية</button>`
          }
        </div>
      `;
      bindMissionTabEvents();
      document.getElementById('go-current-mission-btn').addEventListener('click', () => {
        if (anyUnlocked) setView('missions', { missionLessonId: rec.id, missionLevel: 1 });
        else setView('dashboard');
      });
      return;
    }

    const completedLevels = progress.completedMissions[lesson.id] || [];
    let currentMission =
      lesson.missions.find((m) => m.level === state.activeMissionLevel) || lesson.missions[0];
    if (!DATA.isLevelUnlocked(lesson.id, currentMission.level, progress)) {
      const firstUnlockedMission = lesson.missions.find((m) => DATA.isLevelUnlocked(lesson.id, m.level, progress));
      if (firstUnlockedMission) currentMission = firstUnlockedMission;
    }

    const isCurrentLevelDone = completedLevels.includes(currentMission.level);

    // Prepare match order once per render session if needed
    if (currentMission.type === 'match' && uiState.missionMatchOrder.length !== currentMission.pairs.length) {
      uiState.missionMatchOrder = shuffleArray(currentMission.pairs.map((p) => p.right));
    }

    const taskTypeLabels = {
      mcq: 'اختيار من متعدد',
      tf: 'صح أم خطأ',
      match: 'توصيل ومطابقة',
      find_mistake: 'اكتشف الخطأ',
      prompt_write: 'كتابة أمر احترافي',
      idea_planner: 'مخطط فكرتي',
      project_upgrade: 'ترقية المشروع',
      scenario_decisions: 'مواقف وقرارات',
      final_summary: 'ملخص التخرج النهائي'
    };

    let stageBodyHtml = '';

    if (currentMission.type === 'mcq' || currentMission.type === 'find_mistake') {
      const letters = ['أ', 'ب', 'ج', 'د'];
      const correctIdx =
        currentMission.type === 'mcq' ? currentMission.correctIndex : currentMission.mistakeIndex;
      stageBodyHtml = `
        <div class="task-options-grid">
          ${currentMission.options
            .map((opt, idx) => {
              let cls = 'task-option-card';
              if (uiState.missionSelectedOption === idx) cls += ' selected';
              if (isCurrentLevelDone && idx === correctIdx) cls += ' is-correct';
              else if (uiState.missionFeedback && !uiState.missionFeedback.ok && uiState.missionSelectedOption === idx) {
                cls += ' is-wrong';
              }
              return `
                <button type="button" class="${cls}" data-mission-opt="${idx}">
                  <span class="option-letter">${letters[idx] || idx + 1}</span>
                  <span>${opt}</span>
                </button>
              `;
            })
            .join('')}
        </div>
        <button type="button" class="btn btn-primary btn-lg" id="verify-mission-btn">
          <i data-lucide="check-circle"></i>
          <span>تحقق من الإجابة</span>
        </button>
      `;
    } else if (currentMission.type === 'tf') {
      stageBodyHtml = `
        <div class="mission-scenario-box">${currentMission.scenario}</div>
        <div class="task-options-grid tf-grid">
          <button type="button" class="task-option-card ${uiState.missionSelectedOption === true ? 'selected' : ''} ${isCurrentLevelDone && currentMission.correctBool === true ? 'is-correct' : ''}" data-tf-opt="true">
            <span class="option-letter">✓</span>
            <span>صواب (True)</span>
          </button>
          <button type="button" class="task-option-card ${uiState.missionSelectedOption === false ? 'selected' : ''} ${isCurrentLevelDone && currentMission.correctBool === false ? 'is-correct' : ''}" data-tf-opt="false">
            <span class="option-letter">✕</span>
            <span>خطأ (False)</span>
          </button>
        </div>
        <button type="button" class="btn btn-primary btn-lg" id="verify-mission-btn">
          <i data-lucide="check-circle"></i>
          <span>تحقق من الإجابة</span>
        </button>
      `;
    } else if (currentMission.type === 'match') {
      // Build visual pair badges
      const pairIndexMap = {};
      currentMission.pairs.forEach((p, idx) => {
        if (uiState.missionPairs[p.id]) {
          pairIndexMap[p.id] = idx + 1;
        }
      });

      stageBodyHtml = `
        <p style="font-size:0.87rem;color:var(--text-muted);margin-bottom:12px;">
          اضغط على عنصر من العمود الأيمن، ثم اضغط على ما يناسبه في العمود الأيسر لربطهما معاً.
        </p>
        <div class="match-board">
          <div class="match-column">
            <div class="match-col-title">العنصر / المفهوم</div>
            ${currentMission.pairs
              .map((p, idx) => {
                const isSel = uiState.missionMatchSelectedLeft === p.id;
                const isPaired = Boolean(uiState.missionPairs[p.id]);
                return `
                  <button type="button" class="match-item-btn ${isSel ? 'selected' : ''} ${isPaired ? 'paired' : ''} ${isCurrentLevelDone ? 'correct-pair' : ''}" data-match-left="${p.id}">
                    <span>${idx + 1}. ${p.left}</span>
                    ${isPaired ? `<span class="match-pair-tag">مربوط #${idx + 1}</span>` : ''}
                  </button>
                `;
              })
              .join('')}
          </div>
          <div class="match-column">
            <div class="match-col-title">الوصف / الوظيفة</div>
            ${uiState.missionMatchOrder
              .map((rightText) => {
                const matchedEntry = Object.entries(uiState.missionPairs).find(([, val]) => val === rightText);
                const pairedNum = matchedEntry ? pairIndexMap[matchedEntry[0]] : null;
                return `
                  <button type="button" class="match-item-btn ${pairedNum ? 'paired' : ''} ${isCurrentLevelDone ? 'correct-pair' : ''}" data-match-right="${encodeURIComponent(rightText)}">
                    <span>${rightText}</span>
                    ${pairedNum ? `<span class="match-pair-tag">مع #${pairedNum}</span>` : ''}
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button type="button" class="btn btn-primary btn-lg" id="verify-mission-btn">
            <i data-lucide="check-circle"></i>
            <span>تحقق من المطابقة</span>
          </button>
          <button type="button" class="btn btn-outline" id="reset-match-btn">إعادة التوصيل</button>
        </div>
      `;
    } else if (currentMission.type === 'prompt_write') {
      const liveResults = getPromptCriteriaResults(uiState.missionPromptDraft, currentMission.criteria);
      stageBodyHtml = `
        <div class="mission-scenario-box">${currentMission.scenario}</div>
        <div class="prompt-writer-box">
          <div class="prompt-criteria-pills">
            ${liveResults
              .map(
                (c) => `
                  <span class="pill ${c.passed ? 'pill-mint' : 'pill-navy'}">
                    ${c.passed ? '✓' : '○'} ${c.label}
                  </span>
                `
              )
              .join('')}
          </div>
          <textarea id="prompt-draft-input" class="prompt-textarea" placeholder="اكتب الـ Prompt الاحترافي هنا...">${escapeHtml(uiState.missionPromptDraft)}</textarea>
          ${
            uiState.missionHintVisible
              ? `<div class="prompt-helper-hint">💡 ${currentMission.hint}</div>`
              : ''
          }
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button type="button" class="btn btn-primary btn-lg" id="verify-mission-btn">
            <i data-lucide="wand-2"></i>
            <span>اختبار الأمر وإرسال المهمة</span>
          </button>
          <button type="button" class="btn btn-outline" id="toggle-prompt-hint-btn">
            <i data-lucide="help-circle"></i>
            <span>${uiState.missionHintVisible ? 'إخفاء المثال الاسترشادي' : 'عرض تلميح استرشادي'}</span>
          </button>
        </div>
      `;
    } else if (currentMission.type === 'idea_planner') {
      if (!uiState.ideaDraft.title && progress.savedIdea) {
        uiState.ideaDraft = { ...progress.savedIdea };
      }
      if (!uiState.ideaDraft.category) {
        uiState.ideaDraft.category = currentMission.categories[0];
      }
      stageBodyHtml = `
        <div class="mission-scenario-box">${currentMission.scenario}</div>
        <div class="planner-form-grid">
          <div class="planner-field">
            <label>1. اختر مجال مشروعك:</label>
            <div class="category-chips">
              ${currentMission.categories
                .map(
                  (cat) => `
                    <button type="button" class="category-chip ${uiState.ideaDraft.category === cat ? 'active' : ''}" data-idea-cat="${cat}">
                      ${cat}
                    </button>
                  `
                )
                .join('')}
            </div>
          </div>
          <div class="planner-field">
            <label for="idea-title-input">2. اسم الفكرة / العنوان الأولي (5 أحرف فأكثر):</label>
            <input type="text" id="idea-title-input" class="planner-input" placeholder="مثال: مساعد فرز النفايات الذكي في مدرستنا" value="${escapeHtml(uiState.ideaDraft.title || '')}" />
          </div>
          <div class="planner-field">
            <label for="idea-audience-input">3. من المستفيد من هذا المشروع؟ (الجمهور المستهدف):</label>
            <input type="text" id="idea-audience-input" class="planner-input" placeholder="مثال: طلاب المرحلة الإعدادية بعمر 11-14 سنة" value="${escapeHtml(uiState.ideaDraft.audience || '')}" />
          </div>
          <div class="planner-field">
            <label for="idea-ai-input">4. كيف سيساعدك الذكاء الاصطناعي في بنائه؟ (12 حرفاً فأكثر):</label>
            <textarea id="idea-ai-input" class="planner-textarea" placeholder="مثال: سيساعدني AI في توليد أفكار التحديات وتنظيم المعلومات في بطاقات...">${escapeHtml(uiState.ideaDraft.aiRole || '')}</textarea>
          </div>
          <div class="planner-field">
            <label for="idea-touch-input">5. ما لمستك الإبداعية الشخصية؟ (10 أحرف فأكثر):</label>
            <textarea id="idea-touch-input" class="planner-textarea" placeholder="مثال: سأصمم رسوماً بيدي وأضيف نظام نقاط أسبوعي لفصلنا...">${escapeHtml(uiState.ideaDraft.personalTouch || '')}</textarea>
          </div>
        </div>
        <button type="button" class="btn btn-primary btn-lg" id="verify-mission-btn">
          <i data-lucide="sparkles"></i>
          <span>حفظ خطة فكرتي وإتمام المهمة</span>
        </button>
      `;
    } else if (currentMission.type === 'project_upgrade') {
      if (isCurrentLevelDone && uiState.upgradeDraft.titleIdx === null && progress.upgradedProject) {
        uiState.upgradeDraft = { ...progress.upgradedProject };
      }
      stageBodyHtml = `
        <div class="upgrade-draft-box">
          <strong>📄 المسودة الضعيفة قبل الترقية:</strong><br>${currentMission.draftText}
        </div>
        <div class="upgrade-step-card">
          <h4>1. اختر عنواناً قوياً وجذاباً بدلاً من "بحث الحيوانات":</h4>
          <div class="task-options-grid">
            ${currentMission.titleChoices
              .map(
                (t, idx) => `
                  <button type="button" class="task-option-card ${uiState.upgradeDraft.titleIdx === idx ? 'selected' : ''}" data-upg-title="${idx}">
                    <span class="option-letter">${idx + 1}</span>
                    <span>${t}</span>
                  </button>
                `
              )
              .join('')}
          </div>
        </div>
        <div class="upgrade-step-card">
          <h4>2. اختر الهيكل التنظيمي الأفضل لأقسام المشروع:</h4>
          <div class="task-options-grid">
            ${currentMission.structureChoices
              .map(
                (s, idx) => `
                  <button type="button" class="task-option-card ${uiState.upgradeDraft.structureIdx === idx ? 'selected' : ''}" data-upg-struct="${idx}">
                    <span class="option-letter">${idx + 1}</span>
                    <span>${s}</span>
                  </button>
                `
              )
              .join('')}
          </div>
        </div>
        <div class="upgrade-step-card">
          <h4>3. اكتشف الخطأ العلمي في المسودة وأصلحه مع اختيار المرئيات:</h4>
          <div class="task-options-grid">
            ${currentMission.fixChoices
              .map(
                (f, idx) => `
                  <button type="button" class="task-option-card ${uiState.upgradeDraft.fixIdx === idx ? 'selected' : ''}" data-upg-fix="${idx}">
                    <span class="option-letter">${idx + 1}</span>
                    <span>${f}</span>
                  </button>
                `
              )
              .join('')}
          </div>
        </div>
        <div class="upgrade-step-card">
          <h4>4. أضف لمستك الشخصية لهذا المشروع (10 أحرف فأكثر):</h4>
          <textarea id="upg-touch-input" class="planner-textarea" placeholder="مثال: سأضيف مقارنة بين حيوان يعيش في بيئتنا المحلية وحيوان قطبي مع سؤال تفاعلي للجمهور...">${escapeHtml(uiState.upgradeDraft.personalTouch || '')}</textarea>
        </div>
        <button type="button" class="btn btn-primary btn-lg" id="verify-mission-btn">
          <i data-lucide="wand-2"></i>
          <span>اعتماد ترقية المشروع</span>
        </button>
      `;
    } else if (currentMission.type === 'scenario_decisions') {
      if (isCurrentLevelDone && Object.keys(uiState.scenarioAnswers).length === 0) {
        currentMission.scenarios.forEach((sc) => {
          uiState.scenarioAnswers[sc.id] = sc.correctIndex;
        });
      }
      stageBodyHtml = `
        <div class="scenario-list">
          ${currentMission.scenarios
            .map(
              (sc) => `
                <div class="scenario-card">
                  <h4>${sc.title}</h4>
                  <p class="scenario-situation">${sc.situation}</p>
                  <div class="task-options-grid">
                    ${sc.options
                      .map((opt, oIdx) => {
                        const isSel = uiState.scenarioAnswers[sc.id] === oIdx;
                        const isDoneCorr = isCurrentLevelDone && oIdx === sc.correctIndex;
                        return `
                          <button type="button" class="task-option-card ${isSel ? 'selected' : ''} ${isDoneCorr ? 'is-correct' : ''}" data-sc-id="${sc.id}" data-sc-opt="${oIdx}">
                            <span class="option-letter">${oIdx + 1}</span>
                            <span>${opt}</span>
                          </button>
                        `;
                      })
                      .join('')}
                  </div>
                </div>
              `
            )
            .join('')}
        </div>
        <button type="button" class="btn btn-primary btn-lg" id="verify-mission-btn">
          <i data-lucide="shield-check"></i>
          <span>تحقق من قراراتي الثلاثة</span>
        </button>
      `;
    } else if (currentMission.type === 'final_summary') {
      if (!uiState.finalDraft.title && progress.finalProject) {
        uiState.finalDraft = { ...progress.finalProject };
      } else if (!uiState.finalDraft.title && progress.savedIdea && progress.savedIdea.title) {
        uiState.finalDraft.title = progress.savedIdea.title;
      }
      stageBodyHtml = `
        <div class="mission-scenario-box">${currentMission.scenario}</div>
        <div class="planner-form-grid">
          <div class="planner-field">
            <label for="final-title-input">1. عنوان مشروع التخرج النهائي (6 أحرف فأكثر):</label>
            <input type="text" id="final-title-input" class="planner-input" placeholder="مثال: منصة أبطال البيئة الذكية" value="${escapeHtml(uiState.finalDraft.title || '')}" />
          </div>
          <div class="planner-field">
            <label for="final-summary-input">2. ملخص المشروع وأهم أقسامه (25 حرفاً فأكثر):</label>
            <textarea id="final-summary-input" class="planner-textarea" placeholder="اشرح فكرة مشروعك، لمن صممته، وكيف نظمت محتواه ومرئياته وتحققك من المعلومات...">${escapeHtml(uiState.finalDraft.summary || '')}</textarea>
          </div>
          <div class="planner-field">
            <label for="final-reflection-input">3. أهم قاعدة تعلّمتها عن استخدام AI بذكاء وأمان (15 حرفاً فأكثر):</label>
            <textarea id="final-reflection-input" class="planner-textarea" placeholder="مثال: أكتب أوامر واضحة، أتحقق من المصادر دائماً، ولا أشارك بياناتي الشخصية...">${escapeHtml(uiState.finalDraft.reflection || '')}</textarea>
          </div>
        </div>
        <button type="button" class="btn btn-yellow btn-lg" id="verify-mission-btn">
          <i data-lucide="award"></i>
          <span>إرسال مشروع التخرج واستلام الشهادة 🏆</span>
        </button>
      `;
    }

    const nextLevelObj = lesson.missions.find((m) => m.level === currentMission.level + 1);

    mainContent.innerHTML = `
      <div class="view-header">
        <div>
          <h1>مهامي التفاعلية 🎯</h1>
          <p>${lesson.emoji} الدرس ${lesson.id}: ${lesson.titleAr}</p>
        </div>
        <button type="button" class="btn btn-outline" id="mission-open-book-btn">
          <i data-lucide="book-open"></i>
          <span>راجع الكتاب الرقمي</span>
        </button>
      </div>

      <div class="lesson-tabs-strip">${tabsHtml}</div>

      <div class="mission-layout">
        <!-- Levels Sidebar -->
        <div class="card levels-sidebar-card">
          <h3 class="card-title" style="margin-bottom:14px;"><i data-lucide="layers"></i> مستويات الجزيرة</h3>
          <div class="level-step-list">
            ${lesson.missions
              .map((m) => {
                const done = completedLevels.includes(m.level);
                const unlocked = DATA.isLevelUnlocked(lesson.id, m.level, progress);
                const active = m.level === currentMission.level;
                return `
                  <button type="button"
                    class="level-step-btn ${active ? 'active' : ''} ${done ? 'completed' : ''} ${!unlocked ? 'locked' : ''}"
                    data-select-level="${m.level}"
                    ${!unlocked ? 'disabled' : ''}>
                    <div class="level-num-badge">${done ? '✓' : unlocked ? m.level : '🔒'}</div>
                    <div class="level-step-info">
                      <strong>${m.rankAr}</strong>
                      <small>${m.title} (+${m.xp} نجمة)</small>
                    </div>
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>

        <!-- Active Mission Stage -->
        <div class="card mission-stage-card">
          <div class="mission-header-bar">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span class="pill pill-purple">المستوى ${currentMission.level}: ${currentMission.rankAr}</span>
              <span class="pill pill-blue">${taskTypeLabels[currentMission.type]}</span>
            </div>
            <span class="pill ${isCurrentLevelDone ? 'pill-mint' : 'pill-yellow'}">
              ${isCurrentLevelDone ? 'مكتملة ✓' : `المكافأة: +${currentMission.xp} نجمة ⭐`}
            </span>
          </div>

          <h2 style="font-size:1.15rem;color:var(--purple);font-weight:800;margin-bottom:6px;">${currentMission.title}</h2>
          <p class="mission-prompt-text">${currentMission.prompt}</p>

          ${stageBodyHtml}

          ${
            uiState.missionFeedback
              ? `<div class="mission-feedback-banner ${uiState.missionFeedback.ok ? 'success' : 'error'}">
                   <span>${uiState.missionFeedback.ok ? '🎉' : '💡'}</span>
                   <div>
                     <div>${uiState.missionFeedback.message}</div>
                     ${
                       uiState.missionFeedback.ok && nextLevelObj
                         ? `<button type="button" class="btn btn-sm btn-mint" id="go-next-level-btn" style="margin-top:10px;">
                              انتقل إلى المستوى ${nextLevelObj.level}: ${nextLevelObj.rankAr} ←
                            </button>`
                         : ''
                     }
                   </div>
                 </div>`
              : isCurrentLevelDone
              ? `<div class="mission-feedback-banner success">
                   <span>✅</span>
                   <div>
                     <div>أتممت هذا المستوى بنجاح! ${currentMission.explanation}</div>
                     ${
                       nextLevelObj
                         ? `<button type="button" class="btn btn-sm btn-mint" id="go-next-level-btn" style="margin-top:10px;">
                              انتقل إلى المستوى ${nextLevelObj.level}: ${nextLevelObj.rankAr} ←
                            </button>`
                         : ''
                     }
                   </div>
                 </div>`
              : ''
          }
        </div>
      </div>
    `;

    bindMissionTabEvents();

    document.getElementById('mission-open-book-btn').addEventListener('click', () => {
      setView('book', { bookLessonId: lesson.id });
    });

    document.querySelectorAll('[data-select-level]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setView('missions', { missionLevel: Number(btn.dataset.selectLevel) });
      });
    });

    const nextLvBtn = document.getElementById('go-next-level-btn');
    if (nextLvBtn && nextLevelObj) {
      nextLvBtn.addEventListener('click', () => {
        setView('missions', { missionLevel: nextLevelObj.level });
      });
    }

    // Bind MCQ / Find Mistake
    document.querySelectorAll('[data-mission-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        uiState.missionSelectedOption = Number(btn.dataset.missionOpt);
        uiState.missionFeedback = null;
        renderMissions();
        refreshIcons();
      });
    });

    // Bind TF
    document.querySelectorAll('[data-tf-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        uiState.missionSelectedOption = btn.dataset.tfOpt === 'true';
        uiState.missionFeedback = null;
        renderMissions();
        refreshIcons();
      });
    });

    // Bind Match
    document.querySelectorAll('[data-match-left]').forEach((btn) => {
      btn.addEventListener('click', () => {
        uiState.missionMatchSelectedLeft = btn.dataset.matchLeft;
        renderMissions();
        refreshIcons();
      });
    });

    document.querySelectorAll('[data-match-right]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rightText = decodeURIComponent(btn.dataset.matchRight);
        if (!uiState.missionMatchSelectedLeft) {
          showToast('اختر أولاً عنصراً من العمود الأيمن لربطه!', 'warning');
          return;
        }
        // Remove any previous assignment of this rightText
        Object.keys(uiState.missionPairs).forEach((k) => {
          if (uiState.missionPairs[k] === rightText) delete uiState.missionPairs[k];
        });
        uiState.missionPairs[uiState.missionMatchSelectedLeft] = rightText;
        uiState.missionMatchSelectedLeft = null;
        uiState.missionFeedback = null;
        renderMissions();
        refreshIcons();
      });
    });

    const resetMatchBtn = document.getElementById('reset-match-btn');
    if (resetMatchBtn) {
      resetMatchBtn.addEventListener('click', () => {
        uiState.missionPairs = {};
        uiState.missionMatchSelectedLeft = null;
        uiState.missionFeedback = null;
        renderMissions();
        refreshIcons();
      });
    }

    // Bind Prompt Writing
    const promptInput = document.getElementById('prompt-draft-input');
    if (promptInput) {
      promptInput.addEventListener('input', (e) => {
        uiState.missionPromptDraft = e.target.value;
        // Live update pills without losing textarea focus
        const pillsBox = document.querySelector('.prompt-criteria-pills');
        if (pillsBox) {
          const live = getPromptCriteriaResults(uiState.missionPromptDraft, currentMission.criteria);
          pillsBox.innerHTML = live
            .map(
              (c) => `<span class="pill ${c.passed ? 'pill-mint' : 'pill-navy'}">${c.passed ? '✓' : '○'} ${c.label}</span>`
            )
            .join('');
        }
      });
    }

    const hintBtn = document.getElementById('toggle-prompt-hint-btn');
    if (hintBtn) {
      hintBtn.addEventListener('click', () => {
        uiState.missionHintVisible = !uiState.missionHintVisible;
        renderMissions();
        refreshIcons();
      });
    }

    // Bind Idea Planner (Lesson 05)
    document.querySelectorAll('[data-idea-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        uiState.ideaDraft.category = btn.dataset.ideaCat;
        renderMissions();
        refreshIcons();
      });
    });
    const ideaTitleIn = document.getElementById('idea-title-input');
    if (ideaTitleIn) ideaTitleIn.addEventListener('input', (e) => { uiState.ideaDraft.title = e.target.value; });
    const ideaAudIn = document.getElementById('idea-audience-input');
    if (ideaAudIn) ideaAudIn.addEventListener('input', (e) => { uiState.ideaDraft.audience = e.target.value; });
    const ideaAiIn = document.getElementById('idea-ai-input');
    if (ideaAiIn) ideaAiIn.addEventListener('input', (e) => { uiState.ideaDraft.aiRole = e.target.value; });
    const ideaTouchIn = document.getElementById('idea-touch-input');
    if (ideaTouchIn) ideaTouchIn.addEventListener('input', (e) => { uiState.ideaDraft.personalTouch = e.target.value; });

    // Bind Project Upgrade (Lesson 06)
    document.querySelectorAll('[data-upg-title]').forEach((btn) => {
      btn.addEventListener('click', () => {
        uiState.upgradeDraft.titleIdx = Number(btn.dataset.upgTitle);
        uiState.missionFeedback = null;
        renderMissions();
        refreshIcons();
      });
    });
    document.querySelectorAll('[data-upg-struct]').forEach((btn) => {
      btn.addEventListener('click', () => {
        uiState.upgradeDraft.structureIdx = Number(btn.dataset.upgStruct);
        uiState.missionFeedback = null;
        renderMissions();
        refreshIcons();
      });
    });
    document.querySelectorAll('[data-upg-fix]').forEach((btn) => {
      btn.addEventListener('click', () => {
        uiState.upgradeDraft.fixIdx = Number(btn.dataset.upgFix);
        uiState.missionFeedback = null;
        renderMissions();
        refreshIcons();
      });
    });
    const upgTouchIn = document.getElementById('upg-touch-input');
    if (upgTouchIn) upgTouchIn.addEventListener('input', (e) => { uiState.upgradeDraft.personalTouch = e.target.value; });

    // Bind Scenario Decisions (Lesson 07)
    document.querySelectorAll('[data-sc-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        uiState.scenarioAnswers[btn.dataset.scId] = Number(btn.dataset.scOpt);
        uiState.missionFeedback = null;
        renderMissions();
        refreshIcons();
      });
    });

    // Bind Final Summary (Lesson 08 Stage 5)
    const finTitleIn = document.getElementById('final-title-input');
    if (finTitleIn) finTitleIn.addEventListener('input', (e) => { uiState.finalDraft.title = e.target.value; });
    const finSumIn = document.getElementById('final-summary-input');
    if (finSumIn) finSumIn.addEventListener('input', (e) => { uiState.finalDraft.summary = e.target.value; });
    const finRefIn = document.getElementById('final-reflection-input');
    if (finRefIn) finRefIn.addEventListener('input', (e) => { uiState.finalDraft.reflection = e.target.value; });

    // Verify Button
    const verifyBtn = document.getElementById('verify-mission-btn');
    if (verifyBtn) {
      verifyBtn.addEventListener('click', () => {
        validateMissionSubmission(lesson, currentMission);
      });
    }
  }

  async function saveShortSubmissionToDB(progress, lesson, mission, answerText) {
    if (!state.currentUser || state.currentUser.role !== 'student') return;
    const saved = await DB.upsertSubmission(state.currentUser.id, lesson.id, mission.level, {
      taskTitle: mission.title,
      taskType: mission.type,
      answerText: String(answerText || '').trim()
    });
    if (!Array.isArray(progress.submittedResponses)) progress.submittedResponses = [];
    const idx = progress.submittedResponses.findIndex((s) => s.id === saved.id);
    const mapped = {
      id: saved.id,
      lessonId: saved.session_number,
      level: saved.level_number,
      title: saved.task_title,
      type: saved.task_type,
      answerText: saved.answer_text,
      submittedAt: (saved.created_at || '').split('T')[0],
      status: saved.status,
      instructorNote: saved.admin_feedback || '',
      bonusAwarded: Boolean(saved.bonus_awarded)
    };
    if (idx >= 0) progress.submittedResponses[idx] = mapped;
    else progress.submittedResponses.unshift(mapped);
  }

  async function validateMissionSubmission(lesson, mission) {
    const progress = getStudentProgress();

    try {
      if (mission.type === 'mcq' || mission.type === 'find_mistake') {
        if (uiState.missionSelectedOption === null) {
          uiState.missionFeedback = { ok: false, message: 'اختر إجابة أولاً قبل الضغط على التحقق.' };
          renderApp();
          return;
        }
        const targetIdx = mission.type === 'mcq' ? mission.correctIndex : mission.mistakeIndex;
        if (uiState.missionSelectedOption === targetIdx) {
          uiState.missionFeedback = { ok: true, message: mission.explanation };
          await completeMission(lesson, mission);
        } else {
          uiState.missionFeedback = {
            ok: false,
            message: lesson.id === 6 ? 'قريب جداً، جرب تاني' : 'محاولة قريبة! أعد قراءة السؤال أو راجع بطاقة المفهوم في الكتاب الرقمي.'
          };
        }
        renderApp();
        return;
      }

      if (mission.type === 'tf') {
        if (typeof uiState.missionSelectedOption !== 'boolean') {
          uiState.missionFeedback = { ok: false, message: 'اختر (صواب) أو (خطأ) أولاً.' };
          renderApp();
          return;
        }
        if (uiState.missionSelectedOption === mission.correctBool) {
          uiState.missionFeedback = { ok: true, message: mission.explanation };
          await completeMission(lesson, mission);
        } else {
          uiState.missionFeedback = { ok: false, message: 'فكّر مرة أخرى في هذه القاعدة، يمكنك مراجعة الكتاب الرقمي!' };
        }
        renderApp();
        return;
      }

      if (mission.type === 'match') {
        const pairedCount = Object.keys(uiState.missionPairs).length;
        if (pairedCount < mission.pairs.length) {
          uiState.missionFeedback = {
            ok: false,
            message: `ربطت ${pairedCount} من أصل ${mission.pairs.length} عناصر. أكمل ربط جميع العناصر أولاً!`
          };
          renderApp();
          return;
        }
        const allCorrect = mission.pairs.every((p) => uiState.missionPairs[p.id] === p.right);
        if (allCorrect) {
          uiState.missionFeedback = { ok: true, message: mission.explanation };
          await completeMission(lesson, mission);
        } else {
          uiState.missionFeedback = {
            ok: false,
            message: 'يوجد زوج واحد على الأقل غير مطابق. راجع الروابط وحاول مجدداً!'
          };
        }
        renderApp();
        return;
      }

      if (mission.type === 'prompt_write') {
        const results = getPromptCriteriaResults(uiState.missionPromptDraft, mission.criteria);
        const missing = results.filter((r) => !r.passed);
        if (missing.length === 0) {
          setGlobalLoading(true, 'جاري إرسال إجابتك للمدرب...');
          await saveShortSubmissionToDB(progress, lesson, mission, uiState.missionPromptDraft);
          uiState.missionFeedback = { ok: true, message: mission.explanation };
          await completeMission(lesson, mission);
        } else {
          uiState.missionFeedback = {
            ok: false,
            message: `جميل! لكن لتطوير الأمر ينقصك: ${missing.map((m) => m.label).join('، ')}.`
          };
        }
        renderApp();
        return;
      }

      if (mission.type === 'idea_planner') {
        const d = uiState.ideaDraft;
        const errors = [];
        if (!d.title || d.title.trim().length < 5) errors.push('عنوان الفكرة (5 أحرف فأكثر)');
        if (!d.audience || d.audience.trim().length < 4) errors.push('الجمهور المستهدف');
        if (!d.aiRole || d.aiRole.trim().length < 12) errors.push('دور الذكاء الاصطناعي (12 حرفاً فأكثر)');
        if (!d.personalTouch || d.personalTouch.trim().length < 10) errors.push('لمستك الإبداعية (10 أحرف فأكثر)');

        if (errors.length > 0) {
          uiState.missionFeedback = {
            ok: false,
            message: `أكمل تفاصيل خطة فكرتك أولاً: ${errors.join('، ')}.`
          };
          renderApp();
          return;
        }
        const savedIdea = {
          category: d.category,
          title: d.title.trim(),
          audience: d.audience.trim(),
          aiRole: d.aiRole.trim(),
          personalTouch: d.personalTouch.trim()
        };
        setGlobalLoading(true, 'جاري حفظ خطة فكرتك...');
        await saveShortSubmissionToDB(
          progress,
          lesson,
          mission,
          `المجال: ${savedIdea.category} | العنوان: ${savedIdea.title} | الجمهور: ${savedIdea.audience} | اللمسة: ${savedIdea.personalTouch}`
        );
        uiState.missionFeedback = { ok: true, message: mission.explanation };
        await completeMission(lesson, mission, { saved_idea: savedIdea });
        renderApp();
        return;
      }

      if (mission.type === 'project_upgrade') {
        const u = uiState.upgradeDraft;
        if (u.titleIdx === null || u.structureIdx === null || u.fixIdx === null) {
          uiState.missionFeedback = {
            ok: false,
            message: 'اختر خياراً لكل من الخطوات الثلاث (العنوان، الهيكل، وتصحيح الخطأ) قبل الاعتماد.'
          };
          renderApp();
          return;
        }
        if (u.titleIdx !== mission.correctTitleIdx || u.structureIdx !== mission.correctStructureIdx || u.fixIdx !== mission.correctFixIdx) {
          uiState.missionFeedback = {
            ok: false,
            message: 'راجع اختياراتك في الترقية! تأكد من اختيار العنوان الجذاب، الهيكل المرتب، وتصحيح معلومة البطريق الخاطئة.'
          };
          renderApp();
          return;
        }
        if (!u.personalTouch || u.personalTouch.trim().length < 10) {
          uiState.missionFeedback = {
            ok: false,
            message: 'اكتب لمستك الشخصية في الخطوة الرابعة (10 أحرف فأكثر) لإتمام ترقية المشروع!'
          };
          renderApp();
          return;
        }
        const upgradedProject = {
          titleIdx: u.titleIdx,
          structureIdx: u.structureIdx,
          fixIdx: u.fixIdx,
          personalTouch: u.personalTouch.trim()
        };
        setGlobalLoading(true, 'جاري حفظ ترقية المشروع...');
        await saveShortSubmissionToDB(progress, lesson, mission, `ترقية المشروع — اللمسة الشخصية: ${upgradedProject.personalTouch}`);
        uiState.missionFeedback = { ok: true, message: mission.explanation };
        await completeMission(lesson, mission, { upgraded_project: upgradedProject });
        renderApp();
        return;
      }

      if (mission.type === 'scenario_decisions') {
        const unanswered = mission.scenarios.filter((sc) => uiState.scenarioAnswers[sc.id] === undefined);
        if (unanswered.length > 0) {
          uiState.missionFeedback = {
            ok: false,
            message: `أجب على جميع المواقف الثلاثة أولاً (تبقى ${unanswered.length} موقف).`
          };
          renderApp();
          return;
        }
        const wrongOnes = mission.scenarios.filter((sc) => uiState.scenarioAnswers[sc.id] !== sc.correctIndex);
        if (wrongOnes.length > 0) {
          uiState.missionFeedback = {
            ok: false,
            message: `راجع قرارك في: ${wrongOnes.map((w) => w.title).join('، ')} — فكّر في الأمان وحماية الخصوصية.`
          };
          renderApp();
          return;
        }
        uiState.missionFeedback = { ok: true, message: mission.explanation };
        await completeMission(lesson, mission);
        renderApp();
        return;
      }

      if (mission.type === 'final_summary') {
        const f = uiState.finalDraft;
        const missing = [];
        if (!f.title || f.title.trim().length < 6) missing.push('عنوان المشروع النهائي (6 أحرف فأكثر)');
        if (!f.summary || f.summary.trim().length < 25) missing.push('ملخص المشروع (25 حرفاً فأكثر)');
        if (!f.reflection || f.reflection.trim().length < 15) missing.push('أهم قاعدة تعلّمتها (15 حرفاً فأكثر)');

        if (missing.length > 0) {
          uiState.missionFeedback = {
            ok: false,
            message: `أكمل بيانات مشروع التخرج أولاً: ${missing.join('، ')}.`
          };
          renderApp();
          return;
        }
        const finalProject = {
          title: f.title.trim(),
          summary: f.summary.trim(),
          reflection: f.reflection.trim()
        };
        setGlobalLoading(true, 'جاري تسليم مشروع التخرج النهائي...');
        await saveShortSubmissionToDB(
          progress,
          lesson,
          mission,
          `مشروع التخرج: ${finalProject.title} — ${finalProject.summary} | القاعدة: ${finalProject.reflection}`
        );
        uiState.missionFeedback = { ok: true, message: mission.explanation };
        await completeMission(lesson, mission, { final_project: finalProject });
        renderApp();
      }
    } catch (err) {
      setGlobalLoading(false);
      showToast(DB.translateError(err, 'تعذر حفظ تقدم المهمة. حاول مرة أخرى.'), 'error');
    }
  }

  function bindMissionTabEvents() {
    document.querySelectorAll('[data-mission-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setView('missions', { missionLessonId: Number(btn.dataset.missionTab), missionLevel: 1 });
      });
    });
  }

  // ========================================================================
  // VIEW 5: MY ACHIEVEMENTS (8 BADGES & LEVEL LADDER)
  // ========================================================================
  function renderAchievements() {
    const progress = getStudentProgress();
    const levelInfo = DATA.getExplorerLevelInfo(progress.xp);

    mainContent.innerHTML = `
      <div class="view-header">
        <div>
          <h1>إنجازاتي وشاراتي 🏅</h1>
          <p>اجمع الشارات الثماني بإكمال كل جزيرة — إنجازاتك خاصة بك وحدك لتحفيزك على التعلّم.</p>
        </div>
        <span class="pill pill-yellow" style="font-size:0.95rem;padding:8px 16px;">
          ${progress.earnedBadges.length} / 8 شارات مكتسبة
        </span>
      </div>

      <div class="badges-grid" style="margin-bottom:24px;">
        ${DATA.BADGES.map((b) => {
          const earned = progress.earnedBadges.includes(b.id);
          return `
            <div class="badge-card ${earned ? 'earned' : 'locked'}">
              <div class="badge-emblem">${earned ? b.icon : '🔒'}</div>
              <h3>${b.titleAr}</h3>
              <p class="badge-desc">${b.desc}</p>
              <span class="pill ${earned ? 'pill-mint' : 'pill-navy'}">
                ${earned ? 'مكتسبة ✓' : `أكمل الدرس ${b.lessonId}`}
              </span>
            </div>
          `;
        }).join('')}
      </div>

      <div class="card">
        <div class="card-title-row">
          <h3 class="card-title"><i data-lucide="trending-up"></i> سلم مستويات المستكشف</h3>
          <span class="pill pill-blue">رصيدك: ${progress.xp} نجمة ⭐</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;">
          ${DATA.EXPLORER_LEVELS.map((lv) => {
            const reached = progress.xp >= lv.minXP;
            const isCurrent = levelInfo.current.level === lv.level;
            return `
              <div style="padding:14px;border-radius:14px;border:2px solid ${isCurrent ? 'var(--blue)' : reached ? 'var(--mint)' : 'var(--border)'};background:${isCurrent ? 'var(--blue-soft)' : 'var(--bg)'};">
                <div style="font-size:1.6rem;margin-bottom:4px;">${lv.icon}</div>
                <strong style="display:block;font-size:0.95rem;margin-bottom:6px;">المستوى ${lv.level}: ${lv.titleAr}</strong>
                <span class="pill ${reached ? 'pill-mint' : 'pill-navy'}">${lv.minXP} نجمة فأكثر</span>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  // ========================================================================
  // VIEW 6: PROFILE & AVATAR CUSTOMIZER
  // ========================================================================
  function renderProfile() {
    const progress = getStudentProgress();
    const user = state.currentUser;
    const levelInfo = DATA.getExplorerLevelInfo(progress.xp);

    const tabs = [
      { id: 'bases', label: 'الشخصية', key: 'base' },
      { id: 'hairs', label: 'الشعر / الغطاء', key: 'hair' },
      { id: 'outfits', label: 'الزي', key: 'outfit' },
      { id: 'accessories', label: 'الإكسسوارات', key: 'accessory' },
      { id: 'backgrounds', label: 'الخلفية', key: 'bg' }
    ];

    const activeTabObj = tabs.find((t) => t.id === uiState.avatarTab) || tabs[0];
    const optionsList = DATA.AVATAR_OPTIONS[activeTabObj.id];

    mainContent.innerHTML = `
      <div class="view-header">
        <div>
          <h1>ملفي الشخصي ومصمم الشخصية 🧑‍🚀</h1>
          <p>صمّم شخصيتك الرقمية الخاصة لتظهر في شريطك العلوي وملفك التعليمي.</p>
        </div>
      </div>

      <div class="profile-grid">
        <!-- Left Preview Card -->
        <div class="card">
          <div class="avatar-preview-stage">
            <div class="avatar-preview-frame" id="profile-avatar-preview">
              ${AVATAR.renderAvatarSVG(progress.avatar)}
            </div>
            <h2 style="font-size:1.3rem;font-weight:900;">${user.name}</h2>
            <p style="color:var(--mint);font-size:0.86rem;font-weight:700;">${user.title}</p>
            <div style="margin-top:10px;">
              <span class="pill pill-yellow">${levelInfo.current.icon} ${levelInfo.current.titleAr} (${progress.xp} نجمة)</span>
            </div>
          </div>

          <div style="display:grid;gap:10px;font-size:0.88rem;color:var(--text-muted);margin-bottom:10px;">
            <div style="display:flex;justify-content:space-between;gap:8px;">
              <span>البريد الإلكتروني:</span>
              <strong style="color:var(--navy);" dir="ltr">${escapeHtml(user.email || '')}</strong>
            </div>
            <div style="display:flex;justify-content:space-between;gap:8px;">
              <span>نظام التعلم:</span>
              <strong style="color:#059669;">مسار فردي خاص بك <span dir="ltr">(1-on-1)</span></strong>
            </div>
            <div style="display:flex;justify-content:space-between;gap:8px;">
              <span>الحفظ السحابي:</span>
              <strong style="color:var(--blue);">متصل ومؤمّن تلقائياً ☁️</strong>
            </div>
          </div>
        </div>

        <!-- Right Avatar Customizer -->
        <div class="card">
          <div class="card-title-row">
            <h3 class="card-title"><i data-lucide="palette"></i> مصمم الشخصية</h3>
            <span class="pill pill-mint">يُحفظ تلقائياً ✓</span>
          </div>

          <div class="customizer-tabs">
            ${tabs
              .map(
                (t) => `
                  <button type="button" class="customizer-tab-btn ${t.id === uiState.avatarTab ? 'active' : ''}" data-av-tab="${t.id}">
                    ${t.label}
                  </button>
                `
              )
              .join('')}
          </div>

          <div class="avatar-options-grid">
            ${optionsList
              .map((opt) => {
                const isActive = progress.avatar[activeTabObj.key] === opt.id;
                let swatch = '';
                if (opt.skin) {
                  swatch = `<div class="swatch-circle" style="background:${opt.skin};"></div>`;
                } else if (opt.color1) {
                  swatch = `<div class="swatch-circle" style="background:linear-gradient(135deg,${opt.color1},${opt.color2});"></div>`;
                } else if (opt.primary) {
                  swatch = `<div class="swatch-circle" style="background:linear-gradient(135deg,${opt.primary} 60%,${opt.accent} 60%);"></div>`;
                } else if (opt.color) {
                  swatch = `<div class="swatch-circle" style="background:${opt.color};"></div>`;
                } else {
                  swatch = `<div class="swatch-circle" style="background:#EFF6FF;display:flex;align-items:center;justify-content:center;font-size:1rem;">✨</div>`;
                }

                return `
                  <button type="button" class="avatar-opt-card ${isActive ? 'active' : ''}" data-av-key="${activeTabObj.key}" data-av-val="${opt.id}">
                    ${swatch}
                    <span>${opt.label}</span>
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>
      </div>
    `;

    document.querySelectorAll('[data-av-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        uiState.avatarTab = btn.dataset.avTab;
        renderProfile();
        refreshIcons();
      });
    });

    document.querySelectorAll('[data-av-key]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const nextAvatar = {
          ...progress.avatar,
          [btn.dataset.avKey]: btn.dataset.avVal
        };
        try {
          setGlobalLoading(true, 'جاري حفظ شكل شخصيتك...');
          await DB.updateProfileFields(state.currentUser.id, { avatar: nextAvatar });
          progress.avatar = nextAvatar;
          renderApp();
          showToast('تم تحديث مظهر الأفاتار وحفظه بنجاح!');
        } catch (err) {
          showToast(DB.translateError(err, 'تعذر حفظ الأفاتار.'), 'error');
        } finally {
          setGlobalLoading(false);
        }
      });
    });
  }

  // ========================================================================
  // VIEW 7: GRADUATION & PRINTABLE CERTIFICATE
  // ========================================================================
  function renderGraduation() {
    const progress = getStudentProgress();
    const user = state.currentUser;
    const levelInfo = DATA.getExplorerLevelInfo(progress.xp);
    const isGraduated = progress.completedLessons.includes(8);

    if (!isGraduated) {
      const rec = getRecommendedLesson(progress);
      mainContent.innerHTML = `
        <div class="view-header">
          <div>
            <h1>شهادة التخرج والتكريم 🎓</h1>
            <p>تُفتح هذه الصفحة الاحتفالية وشهادة الإتمام الرسمية بعد اجتياز التحدي النهائي في الجزيرة 08.</p>
          </div>
        </div>
        <div class="card placeholder-card">
          <div class="placeholder-emoji">🏆🔒</div>
          <span class="pill pill-yellow" style="margin-bottom:10px;">تقدمك الحالي: ${progress.completedLessons.length} / 8 جزر</span>
          <h2 style="font-size:1.5rem;font-weight:900;margin-bottom:8px;">أكمل الجزر الثماني لتتخرّج!</h2>
          <p style="color:var(--text-muted);max-width:540px;margin:0 auto 20px;">
            عند إتمام التحدي النهائي في <strong>الجزيرة 08: التحدي النهائي والتخرج</strong>، ستُفتح لك شاشة التخرج وشهادة رسمية باسمك قابلة للطباعة.
          </p>
          <button type="button" class="btn btn-primary" id="grad-continue-btn">
            <i data-lucide="compass"></i>
            <span>واصل رحلتك (الدرس ${rec.id}: ${rec.titleAr})</span>
          </button>
        </div>
      `;
      document.getElementById('grad-continue-btn').addEventListener('click', () => {
        const nextLv = Math.min(rec.missions.length, (progress.completedMissions[rec.id] || []).length + 1);
        setView('missions', { missionLessonId: rec.id, missionLevel: nextLv });
      });
      return;
    }

    const gradDate = progress.graduationDate || new Date().toISOString().split('T')[0];
    const certId = progress.certificateId || 'TMYZ-DE-2026-0808';
    const finalProj = progress.finalProject || {
      title: (progress.savedIdea && progress.savedIdea.title) || 'مشروع المستكشف الرقمي الذكي',
      summary: 'تطبيق عملي لمهارات الذكاء الاصطناعي وهندسة الأوامر والأمان الرقمي.',
      reflection: 'استخدام الذكاء الاصطناعي بذكاء ومسؤولية مع التحقق من الحقائق دائماً.'
    };

    mainContent.innerHTML = `
      <div class="view-header">
        <div>
          <h1>احتفالية التخرج والشهادة الرسمية 🎓</h1>
          <p>مبارك إتمامك برنامج المستكشف الرقمي بنجاح باهر!</p>
        </div>
        <button type="button" class="btn btn-yellow btn-lg" id="print-certificate-btn">
          <i data-lucide="printer"></i>
          <span>طباعة الشهادة</span>
        </button>
      </div>

      <!-- Celebratory Hero -->
      <div class="grad-hero-card">
        <div class="grad-hero-grid">
          <div>
            <span class="pill pill-yellow" style="margin-bottom:10px;">🏆 خريج برنامج المستكشف الرقمي</span>
            <h2 style="font-size:1.8rem;font-weight:900;margin-bottom:6px;">أحسنت يا ${user.name}!</h2>
            <p style="color:#E2E8F0;max-width:600px;">
              لقد أنهيت جميع الجزر الثماني، وتغلّبت على التحدي النهائي، وأثبت أنك مستكشف رقمي مبدع وآمن ومسؤول.
            </p>
          </div>
          <div style="font-size:4rem;">🎓✨</div>
        </div>
      </div>

      <!-- Summary Metrics -->
      <div class="grad-stats-grid">
        <div class="grad-stat-box">
          <strong>⭐ ${progress.xp} نجمة</strong>
          <span>إجمالي النجوم</span>
        </div>
        <div class="grad-stat-box">
          <strong>🏝️ ${progress.completedLessons.length} / 8</strong>
          <span>الجزر المكتملة</span>
        </div>
        <div class="grad-stat-box">
          <strong>🏅 ${progress.earnedBadges.length} / 8</strong>
          <span>الشارات المكتسبة</span>
        </div>
        <div class="grad-stat-box">
          <strong>${levelInfo.current.icon} ${levelInfo.current.titleAr}</strong>
          <span>الرتبة</span>
        </div>
      </div>

      <!-- Final Project Summary Card -->
      <div class="card grad-project-card" style="margin-bottom:22px;">
        <div class="card-title-row">
          <h3 class="card-title"><i data-lucide="rocket"></i> ملخص مشروع التخرج</h3>
          <span class="pill pill-mint">مُنجز ✓</span>
        </div>
        <h4 style="font-size:1.15rem;font-weight:900;color:var(--blue);margin-bottom:6px;">${escapeHtml(finalProj.title)}</h4>
        <p style="color:var(--navy);margin-bottom:10px;">${escapeHtml(finalProj.summary)}</p>
        <div style="background:var(--purple-soft);padding:12px 14px;border-radius:12px;font-size:0.9rem;color:#4C1D95;">
          <strong>💡 القاعدة الذهبية التي تعلّمها البطل:</strong> ${escapeHtml(finalProj.reflection)}
        </div>
      </div>

      <!-- Printable Certificate -->
      <div class="certificate-wrapper">
        <div class="card-title-row no-print" style="margin-bottom:14px;">
          <h3 class="card-title"><i data-lucide="award"></i> شهادة التخرج القابلة للطباعة</h3>
          <button type="button" class="btn btn-sm btn-primary" id="print-certificate-btn-2">
            <i data-lucide="printer"></i>
            <span>طباعة الآن</span>
          </button>
        </div>

        <div class="certificate-frame" id="printable-certificate">
          <div class="cert-top-row">
            <div class="cert-brand-block">
              <div class="cert-brand-ar">تميّز</div>
              <div class="cert-brand-en">منصة المستكشف الرقمي</div>
            </div>
            <div class="cert-id-badge">رقم الشهادة: ${certId}</div>
          </div>

          <h2 class="cert-heading">شهادة إتمام وإنجاز</h2>
          <div class="cert-subheading">برنامج المستكشف الرقمي</div>

          <p class="cert-presented-text">تُمنح هذه الشهادة بكل فخر وتقدير إلى البطل المستكشف:</p>
          <div class="cert-student-name">${user.name}</div>

          <p class="cert-body-text">
            لإتمامه بنجاح جميع الدروس الثمانية والتحدي النهائي في برنامج
            <strong>«المستكشف الرقمي»</strong>
            على منصة <strong>تميّز</strong>، وإتقانه مهارات العالم الرقمي، أساسيات الذكاء الاصطناعي، كتابة الأوامر، التحقق من الحقائق، الإبداع، وبناء المشاريع بأمان ومسؤولية.
          </p>

          <div class="cert-project-highlight">
            <strong>مشروع التخرج:</strong> ${escapeHtml(finalProj.title)} •
            <strong>إجمالي النجوم:</strong> ${progress.xp} نجمة •
            <strong>الشارات:</strong> ${progress.earnedBadges.length}/8
          </div>

          <div class="cert-footer-grid">
            <div class="cert-sign-block">
              <strong>م. خالد محمد</strong>
              <span>مدرب البرنامج</span>
            </div>

            <div class="cert-seal">
              <span style="font-size:1.35rem;line-height:1;">★</span>
              <span style="font-size:0.75rem;">تميّز</span>
              <span style="font-size:0.62rem;">معتمد</span>
            </div>

            <div class="cert-sign-block">
              <strong>${gradDate}</strong>
              <span>تاريخ الإتمام</span>
            </div>
          </div>
        </div>
      </div>
    `;

    const doPrint = () => window.print();
    document.getElementById('print-certificate-btn').addEventListener('click', doPrint);
    document.getElementById('print-certificate-btn-2').addEventListener('click', doPrint);
  }

  // ========================================================================
  // MASTER RENDER & INIT
  // ========================================================================
  function getInstructorContext() {
    return {
      state,
      uiState,
      DATA,
      AVATAR,
      MAP,
      DB,
      mainContent,
      setGlobalLoading,
      showToast,
      openModal,
      closeModal,
      escapeHtml,
      setView,
      renderApp,
      refreshIcons
    };
  }

  function renderApp() {
    if (!state.currentUser) return;
    const isInstructor = state.currentUser.role === 'instructor';
    const zoomActive =
      isInstructor &&
      state.activeView === 'book' &&
      Boolean(state.instructorSettings && state.instructorSettings.zoomTeachingMode);
    document.body.classList.toggle('zoom-teaching-mode', zoomActive);

    renderNavigation();
    renderTopStatsBar();

    const INST = window.TAMAYYUZ_INSTRUCTOR;
    if (isInstructor && INST) {
      if (state.activeView === 'inst-students') {
        INST.renderStudents(getInstructorContext());
      } else if (state.activeView === 'inst-student-detail') {
        INST.renderStudentDetail(getInstructorContext());
      } else if (state.activeView === 'inst-lessons') {
        INST.renderLessonsControl(getInstructorContext());
      } else if (state.activeView === 'inst-reviews') {
        INST.renderMissionsReview(getInstructorContext());
      } else if (state.activeView === 'inst-reports') {
        INST.renderProgressReports(getInstructorContext());
      } else if (state.activeView === 'inst-settings') {
        INST.renderSettings(getInstructorContext());
      } else if (state.activeView === 'book') {
        renderDigitalBook();
      } else if (state.activeView === 'map') {
        renderWorldMap();
      } else {
        state.activeView = 'inst-overview';
        INST.renderOverview(getInstructorContext());
      }
      refreshIcons();
      return;
    }

    if (state.activeView === 'map') {
      renderWorldMap();
    } else if (state.activeView === 'book') {
      renderDigitalBook();
    } else if (state.activeView === 'missions') {
      renderMissions();
    } else if (state.activeView === 'achievements') {
      renderAchievements();
    } else if (state.activeView === 'graduation') {
      renderGraduation();
    } else if (state.activeView === 'profile') {
      renderProfile();
    } else {
      renderDashboard();
    }

    refreshIcons();
  }

  function initEventListeners() {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      attemptLogin(loginEmail.value, loginPassword.value);
    });

    togglePasswordBtn.addEventListener('click', () => {
      const isPwd = loginPassword.type === 'password';
      loginPassword.type = isPwd ? 'text' : 'password';
    });

    logoutBtn.addEventListener('click', handleLogout);
    mobileMenuBtn.addEventListener('click', () => toggleMobileSidebar(true));
    closeSidebarBtn.addEventListener('click', () => toggleMobileSidebar(false));
    sidebarOverlay.addEventListener('click', () => toggleMobileSidebar(false));
    mobileAvatarSlot.addEventListener('click', () => {
      if (state.currentUser && state.currentUser.role === 'student') {
        setView('profile');
      }
    });

    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modalBackdrop.classList.contains('hidden')) {
        closeModal();
      }
    });
  }

  async function bootstrap() {
    initEventListeners();
    refreshIcons();
    setGlobalLoading(true, 'جاري الاتصال بقاعدة البيانات...');
    try {
      const session = await DB.getSession();
      if (session) {
        const ok = await loadSessionIntoApp(session);
        if (ok) {
          enterApp();
          return;
        }
      }
    } catch (err) {
      showToast(DB.translateError(err, 'انتهت صلاحية الجلسة، يرجى تسجيل الدخول مجدداً.'), 'warning');
      try {
        await DB.signOut();
      } catch {
        // Ignore signOut cleanup errors
      }
    } finally {
      setGlobalLoading(false);
    }
  }

  bootstrap();
})();
