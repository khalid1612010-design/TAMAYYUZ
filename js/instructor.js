/* ==========================================================================
   TAMAYYUZ | التميّز — Instructor / Admin 1-on-1 Production Dashboard
   ========================================================================== */

window.TAMAYYUZ_INSTRUCTOR = (() => {
  function formatArabicDateTime(isoStr) {
    if (!isoStr) return 'غير محدد بعد';
    try {
      const d = new Date(isoStr);
      if (Number.isNaN(d.getTime())) return 'غير محدد بعد';
      return d.toLocaleString('ar-EG', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return isoStr;
    }
  }

  function toDatetimeLocalValue(isoStr) {
    if (!isoStr) return '';
    try {
      const d = new Date(isoStr);
      if (Number.isNaN(d.getTime())) return '';
      const pad = (n) => String(n).padStart(2, '0');
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    } catch {
      return '';
    }
  }

  function getAllSubmissions(state) {
    const list = [];
    (state.roster || []).forEach((student) => {
      const prog = state.students[student.id];
      if (!prog || !Array.isArray(prog.submittedResponses)) return;
      prog.submittedResponses.forEach((sub) => {
        list.push({
          ...sub,
          studentId: student.id,
          studentName: student.name,
          studentEmail: student.email || '',
          studentAvatar: prog.avatar
        });
      });
    });
    return list.sort((a, b) => new Date(b.createdAt || b.submittedAt || 0) - new Date(a.createdAt || a.submittedAt || 0));
  }

  function getCurrentUnlockedSession(prog) {
    if (!prog || !prog.sessionsByNum) return 1;
    let latestUnlocked = 1;
    for (let i = 1; i <= 8; i++) {
      const s = prog.sessionsByNum[i];
      if (s && s.status === 'unlocked') latestUnlocked = i;
    }
    return latestUnlocked;
  }

  function getUpcomingSessionForStudent(prog) {
    if (!prog || !prog.sessionsByNum) return null;
    for (let i = 1; i <= 8; i++) {
      const s = prog.sessionsByNum[i];
      if (s && s.next_session_at && s.status !== 'completed') {
        return { sessionNumber: i, nextSessionAt: s.next_session_at };
      }
    }
    return null;
  }

  async function refreshDataset(ctx, notify = false) {
    const { state, DB, setGlobalLoading, showToast, renderApp } = ctx;
    try {
      setGlobalLoading(true, 'جاري تحديث بيانات الطلاب من السحابة...');
      const dataset = await DB.fetchAdminDataset();
      state.roster = dataset.roster;
      state.students = dataset.studentsMap;
      renderApp();
      if (notify) showToast('تم تحديث جميع بيانات الطلاب بنجاح');
    } catch (err) {
      showToast(DB.translateError(err, 'تعذر تحديث البيانات من الخادم.'), 'error');
    } finally {
      setGlobalLoading(false);
    }
  }

  async function refreshSingleStudent(ctx, studentId) {
    const { state, DB } = ctx;
    const bundle = await DB.fetchStudentBundle(studentId);
    state.students[studentId] = bundle;
    return bundle;
  }

  async function adjustStudentXP(ctx, studentId, delta) {
    const { state, DATA, DB, setGlobalLoading, showToast, renderApp } = ctx;
    const prog = state.students[studentId];
    const member = state.roster.find((r) => r.id === studentId);
    if (!prog || !member) return;

    const newXP = Math.max(0, (prog.xp || 0) + delta);
    const lvInfo = DATA.getExplorerLevelInfo(newXP);
    try {
      setGlobalLoading(true, 'جاري حفظ النقاط...');
      await DB.updateProfileFields(studentId, {
        xp: newXP,
        current_level: lvInfo.current.level
      });
      prog.xp = newXP;
      prog.currentLevel = lvInfo.current.level;
      const sign = delta > 0 ? `+${delta}` : `${delta}`;
      showToast(`تم تعديل نجوم ${member.name}: ${sign} نجمة (الإجمالي: ${newXP} نجمة)`);
      renderApp();
    } catch (err) {
      showToast(DB.translateError(err, 'تعذر تحديث نقاط الطالب.'), 'error');
    } finally {
      setGlobalLoading(false);
    }
  }

  async function toggleStudentBadge(ctx, studentId, badgeId) {
    const { state, DATA, DB, setGlobalLoading, showToast, renderApp } = ctx;
    const prog = state.students[studentId];
    const badge = DATA.BADGES.find((b) => b.id === badgeId);
    if (!prog || !badge) return;

    const currentBadges = Array.isArray(prog.earnedBadges) ? [...prog.earnedBadges] : [];
    const removing = currentBadges.includes(badgeId);
    const nextBadges = removing
      ? currentBadges.filter((id) => id !== badgeId)
      : [...currentBadges, badgeId];

    try {
      setGlobalLoading(true, 'جاري تحديث الشارات...');
      await DB.updateProfileFields(studentId, { earned_badges: nextBadges });
      prog.earnedBadges = nextBadges;
      showToast(
        removing ? `تم سحب شارة "${badge.titleAr}"` : `تم منح شارة "${badge.titleAr}" بنجاح!`,
        removing ? 'warning' : 'success'
      );
      renderApp();
    } catch (err) {
      showToast(DB.translateError(err, 'تعذر تحديث شارات الطالب.'), 'error');
    } finally {
      setGlobalLoading(false);
    }
  }

  function openAddStudentModal(ctx) {
    const { state, DB, openModal, closeModal, showToast, setView, renderApp } = ctx;
    openModal(`
      <div style="max-width:480px;margin:0 auto;">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">
          <span style="font-size:1.8rem;">🎓</span>
          <div>
            <h3 style="font-size:1.25rem;font-weight:900;">إضافة طالب جديد (نظام التعليم الفردي)</h3>
            <p style="font-size:0.84rem;color:var(--text-muted);">سيتم إنشاء حساب الطالب وتجهيز 8 سيشنات مستقلة له (السيشن 1 مفتوحة والباقي مغلق).</p>
          </div>
        </div>

        <form id="add-student-form" style="display:grid;gap:13px;margin-top:14px;">
          <div class="input-group" style="margin-bottom:0;">
            <label for="new-stu-name">اسم الطالب الكامل</label>
            <input type="text" id="new-stu-name" placeholder="مثال: عمر أحمد" required />
          </div>

          <div class="input-group" style="margin-bottom:0;">
            <label>فئة الطالب (المسار التعليمي)</label>
            <div class="age-group-radio-row" role="radiogroup" aria-label="فئة الطالب">
              <label class="age-group-option">
                <input type="radio" name="new-stu-age-group" value="kids" checked />
                <span>🧒 الصغيرين</span>
              </label>
              <label class="age-group-option">
                <input type="radio" name="new-stu-age-group" value="teens" />
                <span>🧑‍💻 الكبار</span>
              </label>
            </div>
          </div>

          <div class="input-group" style="margin-bottom:0;">
            <label for="new-stu-email">البريد الإلكتروني لتسجيل الدخول</label>
            <input type="email" id="new-stu-email" placeholder="student@example.com" dir="ltr" style="text-align:left;" required />
          </div>

          <div class="input-group" style="margin-bottom:0;">
            <label for="new-stu-password">كلمة المرور (6 أحرف على الأقل)</label>
            <input type="password" id="new-stu-password" placeholder="••••••" minlength="6" dir="ltr" style="text-align:left;" required />
          </div>

          <div class="input-group" style="margin-bottom:0;">
            <label for="new-stu-schedule">موعد السيشن الأولى (اختياري)</label>
            <input type="datetime-local" id="new-stu-schedule" dir="ltr" />
          </div>

          <div id="add-student-err" class="error-banner hidden" style="margin-top:2px;"></div>

          <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:6px;">
            <button type="button" class="btn btn-outline" id="modal-close-btn">إلغاء</button>
            <button type="submit" class="btn btn-primary" id="save-new-student-btn">
              <i data-lucide="user-plus"></i>
              <span>إنشاء الحساب وتجهيز المسار</span>
            </button>
          </div>
        </form>
      </div>
    `);

    document.getElementById('modal-close-btn').addEventListener('click', closeModal);
    document.getElementById('add-student-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fullName = document.getElementById('new-stu-name').value.trim();
      const ageGroupEl = document.querySelector('input[name="new-stu-age-group"]:checked');
      const ageGroup = ageGroupEl && ageGroupEl.value === 'teens' ? 'teens' : 'kids';
      const email = document.getElementById('new-stu-email').value.trim();
      const password = document.getElementById('new-stu-password').value;
      const scheduleRaw = document.getElementById('new-stu-schedule').value;
      const nextSessionAt = scheduleRaw ? new Date(scheduleRaw).toISOString() : null;

      const errEl = document.getElementById('add-student-err');
      const submitBtn = document.getElementById('save-new-student-btn');
      errEl.classList.add('hidden');

      if (!fullName || !email || password.length < 6) {
        errEl.textContent = 'يرجى إدخال الاسم والبريد الإلكتروني وكلمة مرور لا تقل عن 6 أحرف.';
        errEl.classList.remove('hidden');
        return;
      }

      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span>جاري إنشاء الحساب...</span>';

      try {
        const created = await DB.adminCreateStudent({ fullName, email, password, ageGroup, nextSessionAt });
        const dataset = await DB.fetchAdminDataset();
        state.roster = dataset.roster;
        state.students = dataset.studentsMap;
        state.instructorSettings.selectedStudentId = created.id;
        closeModal();
        showToast(`تم إنشاء حساب الطالب "${fullName}" (فئة ${ageGroup === 'teens' ? 'الكبار' : 'الصغيرين'}) بنجاح!`);
        setView('inst-student-detail');
        renderApp();
      } catch (err) {
        errEl.textContent = DB.translateError(err, 'تعذر إنشاء حساب الطالب. تأكد من صحة البيانات.');
        errEl.classList.remove('hidden');
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i data-lucide="user-plus"></i><span>إنشاء الحساب وتجهيز المسار</span>';
        if (window.lucide) window.lucide.createIcons();
      }
    });
  }

  // ========================================================================
  // 1. OVERVIEW (نظرة عامة)
  // ========================================================================
  function renderOverview(ctx) {
    const { state, DATA, AVATAR, escapeHtml, setView, mainContent } = ctx;
    const totalStudents = state.roster.length;

    const totalCompletionRatio = state.roster.reduce((sum, r) => {
      const p = state.students[r.id];
      return sum + ((p && p.completedLessons ? p.completedLessons.length : 0) / DATA.LESSONS.length);
    }, 0);
    const avgCompletionPct = totalStudents > 0 ? Math.round((totalCompletionRatio / totalStudents) * 100) : 0;

    const upcomingList = [];
    state.roster.forEach((r) => {
      const p = state.students[r.id];
      const up = getUpcomingSessionForStudent(p);
      if (up) {
        upcomingList.push({
          studentId: r.id,
          studentName: r.name,
          avatar: p.avatar,
          sessionNumber: up.sessionNumber,
          nextSessionAt: up.nextSessionAt
        });
      }
    });
    upcomingList.sort((a, b) => new Date(a.nextSessionAt) - new Date(b.nextSessionAt));

    const allSubs = getAllSubmissions(state);
    const pendingSubs = allSubs.filter((s) => s.status === 'pending');

    mainContent.innerHTML = `
      <div class="view-header">
        <div>
          <h1>لوحة تحكم المدرب — التعليم الفردي 👨‍🏫</h1>
          <p>إدارة كل طالب بمسار مستقل، جدولة السيشنات الخاصة، ومراجعة التسليمات مباشرة عبر قاعدة البيانات السحابية.</p>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button type="button" class="btn btn-mint" id="ov-add-student-btn">
            <i data-lucide="user-plus"></i>
            <span>+ إضافة طالب جديد</span>
          </button>
          <button type="button" class="btn btn-primary" id="ov-zoom-book-btn">
            <i data-lucide="presentation"></i>
            <span>الكتاب الرقمي (وضع Zoom)</span>
          </button>
          <button type="button" class="btn btn-outline" id="ov-refresh-btn">
            <i data-lucide="refresh-cw"></i>
            <span>تحديث</span>
          </button>
        </div>
      </div>

      <div class="inst-kpi-grid">
        <div class="inst-kpi-card">
          <div class="inst-kpi-icon" style="background:var(--blue-soft);">👥</div>
          <div class="inst-kpi-info">
            <strong>${totalStudents}</strong>
            <span>الطلاب المسجلون</span>
          </div>
        </div>
        <div class="inst-kpi-card">
          <div class="inst-kpi-icon" style="background:var(--mint-soft);">📅</div>
          <div class="inst-kpi-info">
            <strong>${upcomingList.length}</strong>
            <span>سيشنات مجدولة قادمة</span>
          </div>
        </div>
        <div class="inst-kpi-card">
          <div class="inst-kpi-icon" style="background:var(--purple-soft);">📈</div>
          <div class="inst-kpi-info">
            <strong>${avgCompletionPct}%</strong>
            <span>متوسط نسبة الإنجاز</span>
          </div>
        </div>
        <div class="inst-kpi-card">
          <div class="inst-kpi-icon" style="background:var(--yellow-soft);">📝</div>
          <div class="inst-kpi-info">
            <strong>${pendingSubs.length}</strong>
            <span>تسليمات بانتظار المراجعة</span>
          </div>
        </div>
      </div>

      <div class="dashboard-grid">
        <div class="card">
          <div class="card-title-row">
            <h3 class="card-title"><i data-lucide="calendar-clock"></i> المواعيد القادمة للسيشنات</h3>
            <button type="button" class="btn btn-sm btn-outline" id="ov-go-students">كل الطلاب</button>
          </div>
          ${
            upcomingList.length === 0
              ? `<p style="color:var(--text-muted);font-size:0.92rem;">لا توجد مواعيد قادمة مجدولة حالياً. يمكنك تحديد موعد لكل طالب من ملفه الفردي.</p>`
              : `<div style="display:grid;gap:10px;">
                  ${upcomingList
                    .slice(0, 5)
                    .map((item) => {
                      const lesson = DATA.LESSONS.find((l) => l.id === item.sessionNumber);
                      return `
                        <div class="mini-badge-item" style="justify-content:space-between;cursor:pointer;" data-open-student="${escapeHtml(item.studentId)}">
                          <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                            <div class="inst-mini-avatar">${AVATAR.renderAvatarSVG(item.avatar)}</div>
                            <div style="min-width:0;">
                              <strong>${escapeHtml(item.studentName)}</strong>
                              <small style="display:block;">السيشن ${item.sessionNumber}: ${lesson ? escapeHtml(lesson.titleAr) : ''}</small>
                            </div>
                          </div>
                          <span class="session-schedule-pill">📅 ${escapeHtml(formatArabicDateTime(item.nextSessionAt))}</span>
                        </div>
                      `;
                    })
                    .join('')}
                </div>`
          }
        </div>

        <div class="card">
          <div class="card-title-row">
            <h3 class="card-title"><i data-lucide="inbox"></i> أحدث التسليمات بانتظار المراجعة</h3>
            <button type="button" class="btn btn-sm btn-outline" id="ov-go-reviews">عرض الكل</button>
          </div>
          ${
            pendingSubs.length === 0
              ? `<p style="color:var(--text-muted);font-size:0.92rem;">لا توجد تسليمات معلقة حالياً — جميع الأعمال تمت مراجعتها! 🎉</p>`
              : `<div style="display:grid;gap:10px;">
                  ${pendingSubs
                    .slice(0, 5)
                    .map(
                      (sub) => `
                        <div class="mini-badge-item" style="justify-content:space-between;cursor:pointer;" data-open-student="${escapeHtml(sub.studentId)}">
                          <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                            <div class="inst-mini-avatar">${AVATAR.renderAvatarSVG(sub.studentAvatar)}</div>
                            <div style="min-width:0;">
                              <strong>${escapeHtml(sub.studentName)} — ${escapeHtml(sub.title)}</strong>
                              <small style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:300px;">${escapeHtml(sub.answerText)}</small>
                            </div>
                          </div>
                          <span class="pill pill-yellow">بانتظار المراجعة</span>
                        </div>
                      `
                    )
                    .join('')}
                </div>`
          }
        </div>

        <div class="card span-2">
          <div class="card-title-row">
            <h3 class="card-title"><i data-lucide="users"></i> متابعة الطلاب (اضغط على أي طالب لإدارة مساره الفردي)</h3>
          </div>
          ${
            state.roster.length === 0
              ? `<p style="color:var(--text-muted);">لا يوجد طلاب مسجلون بعد. اضغط على "+ إضافة طالب جديد" لإضافة أول طالب.</p>`
              : `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;">
                  ${state.roster
                    .map((r) => {
                      const p = state.students[r.id];
                      const pct = Math.round((p.completedLessons.length / 8) * 100);
                      const currentSess = getCurrentUnlockedSession(p);
                      return `
                        <div style="padding:14px;border-radius:14px;background:var(--bg);border:1px solid var(--border);cursor:pointer;" data-open-student="${escapeHtml(r.id)}">
                          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                            <div style="display:flex;align-items:center;gap:10px;">
                              <div class="inst-mini-avatar">${AVATAR.renderAvatarSVG(p.avatar)}</div>
                              <div>
                                <strong>${escapeHtml(r.name)}</strong>
                                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:2px;">
                                  <span class="pill ${p.ageGroup === 'teens' ? 'pill-purple' : 'pill-mint'}" style="font-size:0.72rem;padding:2px 8px;">${p.ageGroup === 'teens' ? '🧑‍💻 الكبار' : '🧒 الصغيرين'}</span>
                                  <span style="font-size:0.78rem;color:var(--text-muted);">السيشن: ${currentSess}/8</span>
                                </div>
                              </div>
                            </div>
                            <span style="font-size:0.84rem;font-weight:800;color:var(--purple);">⭐ ${p.xp} نجمة</span>
                          </div>
                          <div class="progress-track">
                            <div class="progress-fill" style="width:${pct}%"></div>
                          </div>
                        </div>
                      `;
                    })
                    .join('')}
                </div>`
          }
        </div>
      </div>
    `;

    document.getElementById('ov-add-student-btn').addEventListener('click', () => openAddStudentModal(ctx));
    document.getElementById('ov-zoom-book-btn').addEventListener('click', () => {
      state.instructorSettings.zoomTeachingMode = true;
      setView('book');
    });
    document.getElementById('ov-refresh-btn').addEventListener('click', () => refreshDataset(ctx, true));
    document.getElementById('ov-go-reviews').addEventListener('click', () => setView('inst-reviews'));
    document.getElementById('ov-go-students').addEventListener('click', () => setView('inst-students'));

    mainContent.querySelectorAll('[data-open-student]').forEach((el) => {
      el.addEventListener('click', () => {
        state.instructorSettings.selectedStudentId = el.getAttribute('data-open-student');
        setView('inst-student-detail');
      });
    });
  }

  // ========================================================================
  // 2. STUDENTS LIST (إدارة الطلاب)
  // ========================================================================
  function renderStudents(ctx) {
    const { state, DATA, AVATAR, escapeHtml, setView, showToast, mainContent } = ctx;

    mainContent.innerHTML = `
      <div class="view-header">
        <div>
          <h1>الطلاب المسجلون (نظام 1-on-1) 👥</h1>
          <p>كل طالب يمتلك مساراً تعليمياً مستقلاً مكوناً من 8 سيشنات، مع عرض بيانات الدخول والفئة.</p>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button type="button" class="btn btn-outline" id="stu-refresh-btn">
            <i data-lucide="refresh-cw"></i>
            <span>تحديث القائمة</span>
          </button>
          <button type="button" class="btn btn-primary" id="add-student-btn">
            <i data-lucide="user-plus"></i>
            <span>+ إضافة طالب جديد</span>
          </button>
        </div>
      </div>

      ${
        state.roster.length === 0
          ? `<div class="card" style="text-align:center;padding:42px 24px;">
              <div style="font-size:3rem;margin-bottom:10px;">🎓</div>
              <h3 style="font-weight:900;margin-bottom:8px;">لا يوجد طلاب مسجلون حتى الآن</h3>
              <p style="color:var(--text-muted);margin-bottom:18px;">أضف أول طالب لك وسيتم توليد حسابه والـ 8 سيشنات الخاصة به تلقائياً.</p>
              <button type="button" class="btn btn-primary" id="empty-add-student-btn">+ إضافة أول طالب</button>
            </div>`
          : `<div class="card">
              <div class="table-responsive">
                <table class="inst-table inst-students-table">
                  <thead>
                    <tr>
                      <th>الاسم</th>
                      <th>الفئة</th>
                      <th>الإيميل</th>
                      <th>الرقم السري</th>
                      <th>إجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${state.roster
                      .map((r) => {
                        const p = state.students[r.id];
                        const lv = DATA.getExplorerLevelInfo(p.xp);
                        const up = getUpcomingSessionForStudent(p);
                        const currentSess = getCurrentUnlockedSession(p);
                        const isTeens = (p.ageGroup || r.ageGroup) === 'teens';
                        const rawPwd = p.studentPassword || r.studentPassword || '';
                        const pendingCount = (p.submittedResponses || []).filter((s) => s.status === 'pending').length;
                        return `
                          <tr>
                            <td>
                              <div class="inst-student-cell">
                                <div class="inst-mini-avatar inst-hide-narrow">${AVATAR.renderAvatarSVG(p.avatar)}</div>
                                <div style="min-width:0;">
                                  <strong style="display:block;">${escapeHtml(r.name)}</strong>
                                  <div style="font-size:0.74rem;color:var(--purple);font-weight:800;">
                                    ⭐ ${p.xp} نجمة • سيشن ${currentSess}/8
                                  </div>
                                  <div style="font-size:0.72rem;color:var(--text-muted);">
                                    ${lv.current.icon} ${p.completedLessons.length}/8 مكتملة${pendingCount > 0 ? ` • 📝 ${pendingCount}` : ''}${up ? ` • 📅 ${escapeHtml(formatArabicDateTime(up.nextSessionAt))}` : ''}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td>
                              <span class="pill ${isTeens ? 'pill-purple' : 'pill-mint'}" style="white-space:nowrap;">
                                ${isTeens ? '🧑‍💻 الكبار' : '🧒 الصغيرين'}
                              </span>
                            </td>
                            <td>
                              <div class="inst-email-cell">
                                <span class="inst-email-text" dir="ltr">${escapeHtml(r.email || '')}</span>
                                ${
                                  r.email
                                    ? `<button type="button" class="inst-icon-mini-btn" data-copy-text="${escapeHtml(r.email)}" data-copy-label="الإيميل" title="نسخ الإيميل">📋</button>`
                                    : ''
                                }
                              </div>
                            </td>
                            <td>
                              ${
                                rawPwd
                                  ? `<div class="inst-pwd-cell">
                                       <code class="inst-pwd-code" data-pwd-val="${escapeHtml(rawPwd)}" data-pwd-shown="0" dir="ltr">••••••</code>
                                       <button type="button" class="inst-icon-mini-btn" data-toggle-pwd title="إظهار / إخفاء الرقم السري">👁️</button>
                                       <button type="button" class="inst-icon-mini-btn" data-copy-text="${escapeHtml(rawPwd)}" data-copy-label="الرقم السري" title="نسخ الرقم السري">📋</button>
                                     </div>`
                                  : `<span style="color:var(--text-muted);font-size:0.78rem;">غير محفوظ</span>`
                              }
                            </td>
                            <td>
                              <div class="inst-actions-stack">
                                <button type="button" class="btn btn-sm btn-primary" data-manage-student="${escapeHtml(r.id)}">إدارة الطالب</button>
                                <button type="button" class="btn btn-sm btn-mint" data-quick-xp="${escapeHtml(r.id)}">+50 نجمة</button>
                              </div>
                            </td>
                          </tr>
                        `;
                      })
                      .join('')}
                  </tbody>
                </table>
              </div>
            </div>`
      }
    `;

    const addBtn = document.getElementById('add-student-btn');
    if (addBtn) addBtn.addEventListener('click', () => openAddStudentModal(ctx));
    const emptyAddBtn = document.getElementById('empty-add-student-btn');
    if (emptyAddBtn) emptyAddBtn.addEventListener('click', () => openAddStudentModal(ctx));
    document.getElementById('stu-refresh-btn').addEventListener('click', () => refreshDataset(ctx, true));

    mainContent.querySelectorAll('[data-toggle-pwd]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const wrap = btn.closest('.inst-pwd-cell');
        const codeEl = wrap ? wrap.querySelector('.inst-pwd-code') : null;
        if (!codeEl) return;
        const isShown = codeEl.getAttribute('data-pwd-shown') === '1';
        if (isShown) {
          codeEl.textContent = '••••••';
          codeEl.setAttribute('data-pwd-shown', '0');
        } else {
          codeEl.textContent = codeEl.getAttribute('data-pwd-val') || '';
          codeEl.setAttribute('data-pwd-shown', '1');
        }
      });
    });

    mainContent.querySelectorAll('[data-copy-text]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const text = btn.getAttribute('data-copy-text') || '';
        const lbl = btn.getAttribute('data-copy-label') || 'النص';
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
          }
          showToast(`تم نسخ ${lbl} بنجاح 📋`);
        } catch (_) {
          showToast(`تعذر النسخ التلقائي — القيمة: ${text}`, 'warning');
        }
      });
    });

    mainContent.querySelectorAll('[data-manage-student]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.instructorSettings.selectedStudentId = btn.getAttribute('data-manage-student');
        setView('inst-student-detail');
      });
    });

    mainContent.querySelectorAll('[data-quick-xp]').forEach((btn) => {
      btn.addEventListener('click', () => adjustStudentXP(ctx, btn.getAttribute('data-quick-xp'), 50));
    });
  }

  // ========================================================================
  // 2B. DEDICATED 1-ON-1 STUDENT DETAIL MANAGEMENT
  // ========================================================================
  function renderStudentDetail(ctx) {
    const { state, DATA, AVATAR, DB, escapeHtml, setView, setGlobalLoading, showToast, renderApp, mainContent } = ctx;
    const selectedId = state.instructorSettings.selectedStudentId;
    const member = state.roster.find((r) => r.id === selectedId) || state.roster[0];

    if (!member) {
      renderStudents(ctx);
      return;
    }
    state.instructorSettings.selectedStudentId = member.id;
    const prog = state.students[member.id];
    const lv = DATA.getExplorerLevelInfo(prog.xp);
    const subs = prog.submittedResponses || [];

    mainContent.innerHTML = `
      <div class="view-header">
        <div style="display:flex;align-items:center;gap:14px;">
          <div style="width:68px;height:68px;border-radius:18px;overflow:hidden;border:3px solid var(--blue);flex-shrink:0;">
            ${AVATAR.renderAvatarSVG(prog.avatar)}
          </div>
          <div>
            <h1>إدارة الطالب: ${escapeHtml(member.name)} 🎓</h1>
            <p><span dir="ltr">${escapeHtml(member.email || '')}</span> • ${lv.current.icon} ${lv.current.titleAr} • ⭐ ${prog.xp} نجمة</p>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:6px;">
              <span class="pill ${prog.ageGroup === 'teens' ? 'pill-purple' : 'pill-mint'}">
                الفئة: ${prog.ageGroup === 'teens' ? '🧑‍💻 الكبار' : '🧒 الصغيرين'}
              </span>
              <button type="button" class="btn btn-sm btn-outline" id="sd-toggle-age-group">
                تبديل إلى فئة ${prog.ageGroup === 'teens' ? 'الصغيرين' : 'الكبار'}
              </button>
              ${
                prog.studentPassword
                  ? `<span class="inst-pwd-cell" style="background:#FFFFFF;border:1px solid var(--border);border-radius:10px;padding:3px 10px;">
                       <small style="color:var(--text-muted);font-weight:700;">الرقم السري:</small>
                       <code class="inst-pwd-code" data-pwd-val="${escapeHtml(prog.studentPassword)}" data-pwd-shown="0" dir="ltr">••••••</code>
                       <button type="button" class="inst-icon-mini-btn" id="sd-toggle-pwd" title="إظهار / إخفاء">👁️</button>
                       <button type="button" class="inst-icon-mini-btn" id="sd-copy-pwd" title="نسخ الرقم السري">📋</button>
                     </span>`
                  : ''
              }
            </div>
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-outline" id="sd-back-btn">
            <i data-lucide="arrow-right"></i>
            <span>العودة للطلاب</span>
          </button>
          <button type="button" class="btn btn-mint" id="sd-xp-plus">+50 نجمة</button>
          <button type="button" class="btn btn-outline" id="sd-xp-minus">-50 نجمة</button>
        </div>
      </div>

      <!-- Badges quick manager -->
      <div class="card" style="margin-bottom:20px;">
        <div class="card-title-row">
          <h3 class="card-title"><i data-lucide="award"></i> شارات الطالب (${prog.earnedBadges.length}/8) — اضغط لمنح أو سحب شارة</h3>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${DATA.BADGES.map((b) => {
            const has = prog.earnedBadges.includes(b.id);
            return `
              <button type="button" class="btn btn-sm ${has ? 'btn-mint' : 'btn-outline'}" data-toggle-badge="${b.id}">
                <span>${b.icon}</span>
                <span>${escapeHtml(b.titleAr)}</span>
                <span>${has ? '✓' : '+'}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <!-- 8 Independent Sessions 1-on-1 Control -->
      <div class="card" style="margin-bottom:20px;">
        <div class="card-title-row">
          <h3 class="card-title"><i data-lucide="calendar-check"></i> خطة السيشنات الفردية الـ 8 (فتح/قفل، الموعد، والملاحظات الخاصة)</h3>
        </div>
        <div style="display:grid;gap:14px;">
          ${DATA.LESSONS.map((lesson) => {
            const s = (prog.sessionsByNum && prog.sessionsByNum[lesson.id]) || {
              status: lesson.id === 1 ? 'unlocked' : 'locked',
              completed_levels: [],
              unlocked_levels: [1],
              locked_levels: [],
              next_session_at: null,
              admin_notes: ''
            };
            const statusLabel = s.status === 'completed' ? 'مكتملة ✅' : s.status === 'unlocked' ? 'مفتوحة 🔓' : 'مغلقة 🔒';
            const statusPill = s.status === 'completed' ? 'pill-mint' : s.status === 'unlocked' ? 'pill-blue' : 'pill-navy';
            return `
              <div class="admin-session-editor" data-session-box="${lesson.id}">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
                  <div>
                    <strong style="font-size:1.02rem;">${lesson.icon} سيشن ${lesson.id}: ${escapeHtml(lesson.titleAr)}</strong>
                    <span class="pill ${statusPill}" style="margin-right:8px;">${statusLabel}</span>
                  </div>
                  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                    <label style="font-size:0.84rem;font-weight:700;">الحالة:</label>
                    <select class="select-input" id="sess-status-${lesson.id}" style="min-width:140px;">
                      <option value="locked" ${s.status === 'locked' ? 'selected' : ''}>مغلقة 🔒</option>
                      <option value="unlocked" ${s.status === 'unlocked' ? 'selected' : ''}>مفتوحة 🔓</option>
                      <option value="completed" ${s.status === 'completed' ? 'selected' : ''}>مكتملة ✅</option>
                    </select>
                  </div>
                </div>

                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;margin-bottom:10px;">
                  <div>
                    <label style="display:block;font-size:0.82rem;font-weight:700;margin-bottom:4px;">موعد السيشن مع الطالب:</label>
                    <input type="datetime-local" class="select-input" style="width:100%;" id="sess-date-${lesson.id}" value="${escapeHtml(toDatetimeLocalValue(s.next_session_at))}" dir="ltr" />
                  </div>
                  <div>
                    <label style="display:block;font-size:0.82rem;font-weight:700;margin-bottom:4px;">ملاحظات المدرب الخاصة بالطالب (تظهر للطالب):</label>
                    <textarea class="textarea-input" id="sess-notes-${lesson.id}" rows="2" placeholder="اكتب ملاحظة أو واجب خاص لهذا الطالب...">${escapeHtml(s.admin_notes || '')}</textarea>
                  </div>
                </div>

                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
                  <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                    <span style="font-size:0.82rem;font-weight:700;color:var(--text-muted);">مستويات المهام:</span>
                    ${[1, 2, 3, 4]
                      .map((lvl) => {
                        const isDone = (s.completed_levels || []).includes(lvl);
                        const isLocked = (s.locked_levels || []).includes(lvl);
                        const isOpen = DATA.isLevelUnlocked(lesson.id, lvl, prog);
                        const cls = isDone ? 'btn-mint' : isOpen ? 'btn-blue' : 'btn-outline';
                        const icon = isDone ? '✓' : isLocked || !isOpen ? '🔒' : '🔓';
                        return `<button type="button" class="btn btn-sm ${cls}" data-toggle-level="${lesson.id}:${lvl}">م${lvl} ${icon}</button>`;
                      })
                      .join('')}
                  </div>
                  <button type="button" class="btn btn-sm btn-primary" data-save-session="${lesson.id}">
                    <i data-lucide="save"></i>
                    <span>حفظ إعدادات السيشن ${lesson.id}</span>
                  </button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Student's Submissions -->
      <div class="card">
        <div class="card-title-row">
          <h3 class="card-title"><i data-lucide="file-check-2"></i> تسليمات وإجابات الطالب (${subs.length})</h3>
        </div>
        ${
          subs.length === 0
            ? `<p style="color:var(--text-muted);">لم يرسل هذا الطالب أي واجبات أو تسليمات مفتوحة بعد.</p>`
            : `<div style="display:grid;gap:12px;">
                ${subs
                  .map((sub) => {
                    const statusPill =
                      sub.status === 'approved'
                        ? '<span class="pill pill-mint">تم الاعتماد ✓</span>'
                        : sub.status === 'needs_revision'
                        ? '<span class="pill pill-navy">يحتاج إعادة محاولة ↺</span>'
                        : '<span class="pill pill-yellow">بانتظار المراجعة</span>';
                    return `
                      <div style="padding:14px;border-radius:14px;background:var(--bg);border:1px solid var(--border);">
                        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
                          <strong>سيشن ${sub.lessonId} • مستوى ${sub.level} — ${escapeHtml(sub.title)}</strong>
                          ${statusPill}
                        </div>
                        <div style="padding:10px 12px;border-radius:10px;background:var(--surface);border:1px solid var(--border);margin-bottom:10px;">
                          ${escapeHtml(sub.answerText)}
                        </div>
                        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                          <input type="text" class="select-input" style="flex:1;min-width:220px;" id="sub-note-${escapeHtml(sub.id)}" value="${escapeHtml(sub.instructorNote || '')}" placeholder="تعليق المدرب للطالب..." />
                          <button type="button" class="btn btn-sm btn-mint" data-sub-action="approved" data-sub-id="${escapeHtml(sub.id)}">اعتماد + 25 نجمة</button>
                          <button type="button" class="btn btn-sm btn-outline" data-sub-action="needs_revision" data-sub-id="${escapeHtml(sub.id)}">طلب إعادة</button>
                        </div>
                      </div>
                    `;
                  })
                  .join('')}
              </div>`
        }
      </div>
    `;

    document.getElementById('sd-back-btn').addEventListener('click', () => setView('inst-students'));
    document.getElementById('sd-xp-plus').addEventListener('click', () => adjustStudentXP(ctx, member.id, 50));
    document.getElementById('sd-xp-minus').addEventListener('click', () => adjustStudentXP(ctx, member.id, -50));

    const toggleAgeBtn = document.getElementById('sd-toggle-age-group');
    if (toggleAgeBtn) {
      toggleAgeBtn.addEventListener('click', async () => {
        const nextGroup = prog.ageGroup === 'teens' ? 'kids' : 'teens';
        try {
          setGlobalLoading(true, 'جاري تحديث فئة الطالب...');
          await DB.updateProfileFields(member.id, { age_group: nextGroup });
          prog.ageGroup = nextGroup;
          member.ageGroup = nextGroup;
          showToast(`تم تغيير فئة الطالب "${member.name}" إلى: ${nextGroup === 'teens' ? 'الكبار' : 'الصغيرين'} ✓`);
          renderApp();
        } catch (err) {
          showToast(DB.translateError(err, 'تعذر تحديث فئة الطالب. تأكد من تشغيل ملف SQL أولاً.'), 'error');
        } finally {
          setGlobalLoading(false);
        }
      });
    }

    const sdTogglePwdBtn = document.getElementById('sd-toggle-pwd');
    if (sdTogglePwdBtn) {
      sdTogglePwdBtn.addEventListener('click', () => {
        const wrap = sdTogglePwdBtn.closest('.inst-pwd-cell');
        const codeEl = wrap ? wrap.querySelector('.inst-pwd-code') : null;
        if (!codeEl) return;
        const shown = codeEl.getAttribute('data-pwd-shown') === '1';
        codeEl.textContent = shown ? '••••••' : codeEl.getAttribute('data-pwd-val') || '';
        codeEl.setAttribute('data-pwd-shown', shown ? '0' : '1');
      });
    }

    const sdCopyPwdBtn = document.getElementById('sd-copy-pwd');
    if (sdCopyPwdBtn) {
      sdCopyPwdBtn.addEventListener('click', async () => {
        const pwd = prog.studentPassword || '';
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(pwd);
          }
          showToast('تم نسخ الرقم السري بنجاح 📋');
        } catch (_) {
          showToast(`تعذر النسخ التلقائي — الرقم السري: ${pwd}`, 'warning');
        }
      });
    }

    mainContent.querySelectorAll('[data-toggle-badge]').forEach((btn) => {
      btn.addEventListener('click', () => toggleStudentBadge(ctx, member.id, btn.getAttribute('data-toggle-badge')));
    });

    mainContent.querySelectorAll('[data-save-session]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const sNum = Number(btn.getAttribute('data-save-session'));
        const newStatus = document.getElementById(`sess-status-${sNum}`).value;
        const dateVal = document.getElementById(`sess-date-${sNum}`).value;
        const notesVal = document.getElementById(`sess-notes-${sNum}`).value.trim();
        const nextIso = dateVal ? new Date(dateVal).toISOString() : null;

        try {
          setGlobalLoading(true, `جاري حفظ السيشن ${sNum}...`);
          await DB.updateStudentSession(member.id, sNum, {
            status: newStatus,
            next_session_at: nextIso,
            admin_notes: notesVal
          });
          await refreshSingleStudent(ctx, member.id);
          showToast(`تم حفظ إعدادات السيشن ${sNum} للطالب ${member.name} بنجاح!`);
          renderApp();
        } catch (err) {
          showToast(DB.translateError(err, 'تعذر حفظ إعدادات السيشن.'), 'error');
        } finally {
          setGlobalLoading(false);
        }
      });
    });

    mainContent.querySelectorAll('[data-toggle-level]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const [sNumStr, lvlStr] = btn.getAttribute('data-toggle-level').split(':');
        const sNum = Number(sNumStr);
        const lvl = Number(lvlStr);
        const sRow = (prog.sessionsByNum && prog.sessionsByNum[sNum]) || {};
        const unlockedLevels = new Set(sRow.unlocked_levels || [1]);
        const lockedLevels = new Set(sRow.locked_levels || []);
        const currentlyOpen = DATA.isLevelUnlocked(sNum, lvl, prog);

        if (currentlyOpen) {
          lockedLevels.add(lvl);
          unlockedLevels.delete(lvl);
        } else {
          lockedLevels.delete(lvl);
          unlockedLevels.add(lvl);
        }

        try {
          setGlobalLoading(true, 'جاري تعديل قفل المستوى...');
          await DB.updateStudentSession(member.id, sNum, {
            unlocked_levels: Array.from(unlockedLevels).sort((a, b) => a - b),
            locked_levels: Array.from(lockedLevels).sort((a, b) => a - b)
          });
          await refreshSingleStudent(ctx, member.id);
          showToast(currentlyOpen ? `تم قفل المستوى ${lvl} في السيشن ${sNum}` : `تم فتح المستوى ${lvl} في السيشن ${sNum}`);
          renderApp();
        } catch (err) {
          showToast(DB.translateError(err, 'تعذر تحديث قفل المستوى.'), 'error');
        } finally {
          setGlobalLoading(false);
        }
      });
    });

    mainContent.querySelectorAll('[data-sub-action]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const subId = btn.getAttribute('data-sub-id');
        const action = btn.getAttribute('data-sub-action');
        const feedback = (document.getElementById(`sub-note-${subId}`)?.value || '').trim();
        const sub = subs.find((item) => item.id === subId);
        if (!sub) return;
        const alreadyApproved = sub.status === 'approved';
        const bonus = action === 'approved' && !alreadyApproved ? 25 : 0;

        try {
          setGlobalLoading(true, 'جاري حفظ التقييم...');
          await DB.adminReviewSubmission(subId, member.id, {
            status: action,
            adminFeedback: feedback,
            awardBonusXP: bonus
          });
          await refreshSingleStudent(ctx, member.id);
          showToast(
            action === 'approved'
              ? bonus > 0
                ? `تم اعتماد التسليم ومنح +${bonus} نجمة!`
                : 'تم تحديث اعتماد التسليم!'
              : 'تم إرسال طلب إعادة المحاولة مع ملاحظتك للطالب.',
            action === 'approved' ? 'success' : 'warning'
          );
          renderApp();
        } catch (err) {
          showToast(DB.translateError(err, 'تعذر حفظ المراجعة.'), 'error');
        } finally {
          setGlobalLoading(false);
        }
      });
    });
  }

  // ========================================================================
  // 3. LESSONS CONTROL (إدارة السيشنات الفردية)
  // ========================================================================
  function renderLessonsControl(ctx) {
    const { state, DATA, DB, escapeHtml, setGlobalLoading, showToast, renderApp, mainContent } = ctx;

    if (state.roster.length === 0) {
      mainContent.innerHTML = `
        <div class="view-header">
          <div>
            <h1>إدارة الدروس والسيشنات 🔓</h1>
            <p>اختر طالباً للتحكم في فتح أو قفل سيشناته الثماني مباشرة.</p>
          </div>
        </div>
        <div class="card"><p style="color:var(--text-muted);">لا يوجد طلاب مسجلون بعد. أضف طالباً من قسم "الطلاب" أولاً.</p></div>
      `;
      return;
    }

    let targetId = state.instructorSettings.targetStudentId;
    if (!targetId || targetId === 'all' || !state.students[targetId]) {
      targetId = state.roster[0].id;
      state.instructorSettings.targetStudentId = targetId;
    }
    const targetMember = state.roster.find((r) => r.id === targetId);
    const targetProgress = state.students[targetId];

    mainContent.innerHTML = `
      <div class="view-header">
        <div>
          <h1>إدارة الدروس والتحكم بالسيشنات 🔓</h1>
          <p>افتح أو أغلق أي سيشن أو مستوى لهذا الطالب بعد انتهاء حصته المباشرة (تحديث فوري في حساب الطالب).</p>
        </div>
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <label for="inst-lesson-target" style="font-weight:800;font-size:0.9rem;">الطالب:</label>
          <select id="inst-lesson-target" class="select-input">
            ${state.roster
              .map((r) => `<option value="${escapeHtml(r.id)}" ${targetId === r.id ? 'selected' : ''}>${escapeHtml(r.name)}</option>`)
              .join('')}
          </select>
        </div>
      </div>

      <div class="inst-lesson-grid">
        ${DATA.LESSONS.map((lesson) => {
          const sRow = (targetProgress.sessionsByNum && targetProgress.sessionsByNum[lesson.id]) || { status: 'locked' };
          const isUnlocked = DATA.isLessonUnlocked(lesson.id, targetProgress);
          const isCompleted = sRow.status === 'completed' || targetProgress.completedLessons.includes(lesson.id);

          return `
            <div class="inst-lesson-card">
              <div class="inst-lesson-head">
                <div style="display:flex;align-items:center;gap:10px;">
                  <span style="font-size:1.7rem;">${lesson.icon}</span>
                  <div>
                    <strong>${lesson.id}. ${escapeHtml(lesson.titleAr)}</strong>
                    <div style="font-size:0.78rem;color:var(--text-muted);">
                      ${isCompleted ? 'مكتملة ✅' : isUnlocked ? 'مفتوحة للطالب 🔓' : 'مغلقة 🔒'}
                    </div>
                  </div>
                </div>
                <button type="button" class="btn btn-sm ${isUnlocked ? 'btn-mint' : 'btn-outline'}" data-toggle-lesson="${lesson.id}">
                  ${isUnlocked ? 'مفتوحة — قفل 🔒' : 'مغلقة — فتح 🔓'}
                </button>
              </div>

              <div class="inst-levels-row">
                ${[1, 2, 3, 4]
                  .map((lvl) => {
                    const lvlOpen = DATA.isLevelUnlocked(lesson.id, lvl, targetProgress);
                    const lvlDone = (sRow.completed_levels || []).includes(lvl);
                    return `
                      <button
                        type="button"
                        class="inst-level-chip ${lvlDone ? 'done' : lvlOpen ? 'open' : 'locked'}"
                        data-toggle-level="${lesson.id}:${lvl}"
                        title="انقر لفتح أو قفل المستوى ${lvl}">
                        <span>مستوى ${lvl}</span>
                        <span>${lvlDone ? '✓' : lvlOpen ? '🔓' : '🔒'}</span>
                      </button>
                    `;
                  })
                  .join('')}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    document.getElementById('inst-lesson-target').addEventListener('change', (e) => {
      state.instructorSettings.targetStudentId = e.target.value;
      renderApp();
    });

    mainContent.querySelectorAll('[data-toggle-lesson]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const lessonId = Number(btn.getAttribute('data-toggle-lesson'));
        const sRow = (targetProgress.sessionsByNum && targetProgress.sessionsByNum[lessonId]) || {};
        const wasUnlocked = DATA.isLessonUnlocked(lessonId, targetProgress);
        const nextStatus = wasUnlocked ? 'locked' : (targetProgress.completedLessons.includes(lessonId) ? 'completed' : 'unlocked');

        try {
          setGlobalLoading(true, 'جاري تحديث حالة السيشن...');
          await DB.updateStudentSession(targetMember.id, lessonId, { status: nextStatus });
          await refreshSingleStudent(ctx, targetMember.id);
          showToast(
            wasUnlocked
              ? `تم قفل السيشن ${lessonId} للطالب ${targetMember.name}`
              : `تم فتح السيشن ${lessonId} للطالب ${targetMember.name} بنجاح!`,
            wasUnlocked ? 'warning' : 'success'
          );
          renderApp();
        } catch (err) {
          showToast(DB.translateError(err, 'تعذر تحديث حالة السيشن.'), 'error');
        } finally {
          setGlobalLoading(false);
        }
      });
    });

    mainContent.querySelectorAll('[data-toggle-level]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const [lessonIdStr, lvlStr] = btn.getAttribute('data-toggle-level').split(':');
        const lessonId = Number(lessonIdStr);
        const lvl = Number(lvlStr);
        const sRow = (targetProgress.sessionsByNum && targetProgress.sessionsByNum[lessonId]) || {};
        const unlockedLevels = new Set(sRow.unlocked_levels || [1]);
        const lockedLevels = new Set(sRow.locked_levels || []);
        const currentlyOpen = DATA.isLevelUnlocked(lessonId, lvl, targetProgress);

        if (currentlyOpen) {
          lockedLevels.add(lvl);
          unlockedLevels.delete(lvl);
        } else {
          lockedLevels.delete(lvl);
          unlockedLevels.add(lvl);
        }

        try {
          setGlobalLoading(true, 'جاري تحديث قفل المستوى...');
          await DB.updateStudentSession(targetMember.id, lessonId, {
            unlocked_levels: Array.from(unlockedLevels).sort((a, b) => a - b),
            locked_levels: Array.from(lockedLevels).sort((a, b) => a - b)
          });
          await refreshSingleStudent(ctx, targetMember.id);
          showToast(currentlyOpen ? `تم قفل المستوى ${lvl}` : `تم فتح المستوى ${lvl} في السيشن ${lessonId}`);
          renderApp();
        } catch (err) {
          showToast(DB.translateError(err, 'تعذر تحديث المستوى.'), 'error');
        } finally {
          setGlobalLoading(false);
        }
      });
    });
  }

  // ========================================================================
  // 4. MISSIONS REVIEW (مراجعة المهام)
  // ========================================================================
  function renderMissionsReview(ctx) {
    const { state, DATA, AVATAR, DB, escapeHtml, setGlobalLoading, showToast, renderApp, mainContent } = ctx;
    const allSubs = getAllSubmissions(state);
    const filter = (state.instructorSettings && state.instructorSettings.reviewFilter) || 'all';
    const filtered = allSubs.filter((s) => (filter === 'all' ? true : s.status === filter));

    mainContent.innerHTML = `
      <div class="view-header">
        <div>
          <h1>مراجعة إجابات ومشاريع الطلاب 📝</h1>
          <p>اقرأ حلول الطلاب المفتوحة وكتابة الأوامر وخطط المشاريع، واكتب تعليقك التربوي وامنح نقاط مكافأة.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-sm ${filter === 'all' ? 'btn-primary' : 'btn-outline'}" data-rev-filter="all">الكل (${allSubs.length})</button>
          <button type="button" class="btn btn-sm ${filter === 'pending' ? 'btn-primary' : 'btn-outline'}" data-rev-filter="pending">بانتظار المراجعة (${allSubs.filter((s) => s.status === 'pending').length})</button>
          <button type="button" class="btn btn-sm ${filter === 'approved' ? 'btn-primary' : 'btn-outline'}" data-rev-filter="approved">معتمدة (${allSubs.filter((s) => s.status === 'approved').length})</button>
          <button type="button" class="btn btn-sm ${filter === 'needs_revision' ? 'btn-primary' : 'btn-outline'}" data-rev-filter="needs_revision">تحتاج إعادة (${allSubs.filter((s) => s.status === 'needs_revision').length})</button>
        </div>
      </div>

      ${
        filtered.length === 0
          ? `<div class="card"><p style="color:var(--text-muted);">لا توجد تسليمات مطابقة لهذا التصنيف حالياً.</p></div>`
          : `<div style="display:grid;gap:14px;">
              ${filtered
                .map((sub) => {
                  const lesson = DATA.LESSONS.find((l) => l.id === sub.lessonId);
                  const statusBadge =
                    sub.status === 'approved'
                      ? '<span class="pill pill-mint">تم الاعتماد ✓</span>'
                      : sub.status === 'needs_revision'
                      ? '<span class="pill pill-navy">يحتاج إعادة محاولة ↺</span>'
                      : '<span class="pill pill-yellow">بانتظار المراجعة ⏳</span>';

                  return `
                    <div class="card">
                      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:10px;">
                        <div style="display:flex;align-items:center;gap:10px;">
                          <div class="inst-mini-avatar">${AVATAR.renderAvatarSVG(sub.studentAvatar)}</div>
                          <div>
                            <strong style="font-size:1.04rem;">${escapeHtml(sub.studentName)}</strong>
                            <div style="font-size:0.82rem;color:var(--text-muted);">
                              ${lesson ? `${lesson.icon} ${escapeHtml(lesson.titleAr)}` : `السيشن ${sub.lessonId}`} • مستوى ${sub.level} • ${escapeHtml(sub.submittedAt || '')}
                            </div>
                          </div>
                        </div>
                        ${statusBadge}
                      </div>

                      <div style="font-weight:800;margin-bottom:6px;">${escapeHtml(sub.title)}</div>
                      <div style="padding:12px 14px;border-radius:12px;background:var(--bg);border:1px solid var(--border);margin-bottom:12px;line-height:1.7;">
                        ${escapeHtml(sub.answerText)}
                      </div>

                      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
                        <input type="text" class="select-input" style="flex:1;min-width:220px;" id="note-${escapeHtml(sub.id)}" placeholder="أضف تعليقاً مشجعاً للطالب..." value="${escapeHtml(sub.instructorNote || '')}" />
                        <button type="button" class="btn btn-sm btn-mint" data-rev-action="approved" data-sub-id="${escapeHtml(sub.id)}" data-stu-id="${escapeHtml(sub.studentId)}">
                          <i data-lucide="check"></i>
                          <span>اعتماد + 25 نجمة</span>
                        </button>
                        <button type="button" class="btn btn-sm btn-outline" data-rev-action="needs_revision" data-sub-id="${escapeHtml(sub.id)}" data-stu-id="${escapeHtml(sub.studentId)}">
                          <i data-lucide="rotate-ccw"></i>
                          <span>طلب إعادة محاولة</span>
                        </button>
                      </div>
                    </div>
                  `;
                })
                .join('')}
            </div>`
      }
    `;

    mainContent.querySelectorAll('[data-rev-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.instructorSettings.reviewFilter = btn.getAttribute('data-rev-filter');
        renderApp();
      });
    });

    mainContent.querySelectorAll('[data-rev-action]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const subId = btn.getAttribute('data-sub-id');
        const stuId = btn.getAttribute('data-stu-id');
        const action = btn.getAttribute('data-rev-action');
        const noteEl = document.getElementById(`note-${subId}`);
        const feedback = noteEl ? noteEl.value.trim() : '';

        const prog = state.students[stuId];
        const sub = prog && prog.submittedResponses ? prog.submittedResponses.find((s) => s.id === subId) : null;
        if (!sub) return;

        const alreadyApproved = sub.status === 'approved';
        const bonus = action === 'approved' && !alreadyApproved ? 25 : 0;

        try {
          setGlobalLoading(true, 'جاري حفظ المراجعة...');
          await DB.adminReviewSubmission(subId, stuId, {
            status: action,
            adminFeedback: feedback,
            awardBonusXP: bonus
          });
          await refreshSingleStudent(ctx, stuId);
          showToast(
            action === 'approved'
              ? bonus > 0
                ? `تم اعتماد المهمة ومنح +${bonus} نجمة بنجاح!`
                : 'تم حفظ التقييم واعتماد المهمة!'
              : 'تم إرسال طلب إعادة المحاولة للطالب.',
            action === 'approved' ? 'success' : 'warning'
          );
          renderApp();
        } catch (err) {
          showToast(DB.translateError(err, 'تعذر حفظ المراجعة.'), 'error');
        } finally {
          setGlobalLoading(false);
        }
      });
    });
  }

  // ========================================================================
  // 5. PROGRESS REPORTS (تقارير التقدم)
  // ========================================================================
  function renderProgressReports(ctx) {
    const { state, DATA, escapeHtml, setView, mainContent } = ctx;
    const totalStudents = state.roster.length;

    const lessonStats = DATA.LESSONS.map((lesson) => {
      const completedCount = state.roster.filter((r) =>
        (state.students[r.id]?.completedLessons || []).includes(lesson.id)
      ).length;
      const pct = totalStudents > 0 ? Math.round((completedCount / totalStudents) * 100) : 0;
      return { lesson, completedCount, pct };
    });

    const totalXP = state.roster.reduce((sum, r) => sum + ((state.students[r.id] && state.students[r.id].xp) || 0), 0);
    const avgXP = totalStudents > 0 ? Math.round(totalXP / totalStudents) : 0;
    const graduatesCount = state.roster.filter((r) => (state.students[r.id]?.completedLessons || []).includes(8)).length;

    mainContent.innerHTML = `
      <div class="view-header">
        <div>
          <h1>تقارير التقدم والإحصائيات 📊</h1>
          <p>ملخص تحليلي لنسب إتمام الجزر الثماني وأداء كل طالب على حدة.</p>
        </div>
        <button type="button" class="btn btn-outline" id="print-report-btn">
          <i data-lucide="printer"></i>
          <span>طباعة التقرير</span>
        </button>
      </div>

      <div class="inst-kpi-grid">
        <div class="inst-kpi-card">
          <div class="inst-kpi-icon" style="background:var(--purple-soft);">⚡</div>
          <div class="inst-kpi-info">
            <strong>${avgXP} نجمة</strong>
            <span>متوسط النجوم للطالب</span>
          </div>
        </div>
        <div class="inst-kpi-card">
          <div class="inst-kpi-icon" style="background:var(--mint-soft);">🎓</div>
          <div class="inst-kpi-info">
            <strong>${graduatesCount} / ${totalStudents}</strong>
            <span>خريجو برنامج التميّز</span>
          </div>
        </div>
        <div class="inst-kpi-card">
          <div class="inst-kpi-icon" style="background:var(--blue-soft);">📚</div>
          <div class="inst-kpi-info">
            <strong>${state.roster.reduce((s, r) => s + (state.students[r.id]?.completedKnowledgeChecks?.length || 0), 0)}</strong>
            <span>اختبارات كتاب مكتملة</span>
          </div>
        </div>
        <div class="inst-kpi-card">
          <div class="inst-kpi-icon" style="background:var(--yellow-soft);">🏅</div>
          <div class="inst-kpi-info">
            <strong>${state.roster.reduce((s, r) => s + (state.students[r.id]?.earnedBadges?.length || 0), 0)}</strong>
            <span>إجمالي الشارات الممنوحة</span>
          </div>
        </div>
      </div>

      <div class="dashboard-grid">
        <div class="card">
          <div class="card-title-row">
            <h3 class="card-title"><i data-lucide="bar-chart-3"></i> نسبة إتمام كل سيشن</h3>
          </div>
          <div style="display:grid;gap:12px;">
            ${lessonStats
              .map(
                ({ lesson, completedCount, pct }) => `
                  <div>
                    <div style="display:flex;justify-content:space-between;font-size:0.88rem;font-weight:700;margin-bottom:5px;">
                      <span>${lesson.icon} ${lesson.id}. ${escapeHtml(lesson.titleAr)}</span>
                      <span>${completedCount}/${totalStudents} طلاب (${pct}%)</span>
                    </div>
                    <div class="progress-track">
                      <div class="progress-fill" style="width:${pct}%"></div>
                    </div>
                  </div>
                `
              )
              .join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-title-row">
            <h3 class="card-title"><i data-lucide="file-text"></i> التقارير الفردية السريعة</h3>
          </div>
          ${
            state.roster.length === 0
              ? `<p style="color:var(--text-muted);">لا يوجد طلاب مسجلون بعد.</p>`
              : `<div style="display:grid;gap:10px;">
                  ${state.roster
                    .map((r) => {
                      const p = state.students[r.id];
                      const lv = DATA.getExplorerLevelInfo(p.xp);
                      return `
                        <div style="padding:13px;border-radius:14px;background:var(--bg);border:1px solid var(--border);cursor:pointer;" data-rep-student="${escapeHtml(r.id)}">
                          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                            <strong>${escapeHtml(r.name)}</strong>
                            <span class="pill pill-blue">${lv.current.titleAr}</span>
                          </div>
                          <div style="font-size:0.84rem;color:var(--text-muted);">
                            النجوم: <strong>${p.xp} نجمة</strong> • الجزر: <strong>${p.completedLessons.length}/8</strong> • اختبارات الكتاب: <strong>${p.completedKnowledgeChecks.length}/8</strong>
                          </div>
                        </div>
                      `;
                    })
                    .join('')}
                </div>`
          }
        </div>
      </div>
    `;

    document.getElementById('print-report-btn').addEventListener('click', () => window.print());
    mainContent.querySelectorAll('[data-rep-student]').forEach((el) => {
      el.addEventListener('click', () => {
        state.instructorSettings.selectedStudentId = el.getAttribute('data-rep-student');
        setView('inst-student-detail');
      });
    });
  }

  // ========================================================================
  // 6. SETTINGS (الإعدادات)
  // ========================================================================
  function renderSettings(ctx) {
    const { state, showToast, mainContent, renderApp } = ctx;
    const zoomOn = Boolean(state.instructorSettings.zoomTeachingMode);

    mainContent.innerHTML = `
      <div class="view-header">
        <div>
          <h1>إعدادات المنصة والتدريس المباشر ⚙️</h1>
          <p>تحكم في وضع التدريس عبر Zoom وتحديث المزامنة السحابية مع قاعدة البيانات.</p>
        </div>
      </div>

      <div class="dashboard-grid">
        <div class="card">
          <div class="card-title-row">
            <h3 class="card-title"><i data-lucide="sliders"></i> إعدادات العرض والخصوصية</h3>
            <span class="pill pill-mint">نظام 1-on-1 خاص</span>
          </div>

          <div style="display:grid;gap:14px;">
            <div style="padding:14px;border-radius:14px;background:var(--bg);display:flex;align-items:center;justify-content:space-between;gap:12px;">
              <div>
                <strong>وضع التدريس المباشر عبر Zoom</strong>
                <div style="font-size:0.82rem;color:var(--text-muted);">عند التفعيل، يُعرض الكتاب الرقمي بملء الشاشة وبخط أكبر أثناء الحصة المباشرة.</div>
              </div>
              <button type="button" class="btn btn-sm ${zoomOn ? 'btn-mint' : 'btn-outline'}" id="settings-toggle-zoom">
                ${zoomOn ? 'مفعل ✓' : 'معطل'}
              </button>
            </div>

            <div style="padding:14px;border-radius:14px;background:var(--bg);">
              <strong>الخصوصية ومنع الترتيب العلني:</strong>
              <p style="font-size:0.84rem;color:var(--text-muted);margin-top:4px;">
                يتم عزل بيانات كل طالب على مستوى قاعدة البيانات (RLS) — يرى كل طالب تقدمه ومواعيده وملاحظاته وتسليماته الخاصة فقط.
              </p>
            </div>
          </div>
        </div>

        <div class="card" style="border-top:4px solid var(--mint);">
          <div class="card-title-row">
            <h3 class="card-title"><i data-lucide="cloud-check"></i> حالة الاتصال السحابي</h3>
            <span class="pill pill-mint">متصل بـ Supabase</span>
          </div>
          <p style="color:var(--text-muted);font-size:0.92rem;margin-bottom:16px;">
            جميع التعديلات على حسابات الطلاب، السيشنات، المواعيد، والمراجعات تُحفظ مباشرة في قاعدة البيانات الإنتاجية.
          </p>
          <button type="button" class="btn btn-primary" id="settings-sync-now-btn">
            <i data-lucide="refresh-cw"></i>
            <span>مزامنة جميع البيانات الآن</span>
          </button>
        </div>
      </div>
    `;

    document.getElementById('settings-toggle-zoom').addEventListener('click', () => {
      state.instructorSettings.zoomTeachingMode = !state.instructorSettings.zoomTeachingMode;
      renderApp();
      showToast(state.instructorSettings.zoomTeachingMode ? 'تم تفعيل وضع Zoom للكتاب الرقمي' : 'تم إيقاف وضع Zoom');
    });

    document.getElementById('settings-sync-now-btn').addEventListener('click', () => refreshDataset(ctx, true));
  }

  return {
    renderOverview,
    renderStudents,
    renderStudentDetail,
    renderLessonsControl,
    renderMissionsReview,
    renderProgressReports,
    renderSettings
  };
})();
