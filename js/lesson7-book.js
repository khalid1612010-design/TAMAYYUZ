/* ==========================================================================
   TAMAYYUZ | التميّز — Lesson 7 Interactive 4-Screen Book, Scenarios & Safety Check
   ("التكنولوجيا والذكاء الاصطناعي بأمان ومسؤولية")
   ========================================================================== */

window.TAMAYYUZ_LESSON7 = (() => {
  const THINK_STORAGE_PREFIX = 'tamayyuz_l7_think_';
  const HOME_SAFETY_PREFIX = 'tamayyuz_l7_homesafety_';

  function getUserKey(prefix, state) {
    const uid = state && state.currentUser && state.currentUser.id ? state.currentUser.id : 'guest';
    return `${prefix}${uid}`;
  }

  function loadLocalJson(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveLocalJson(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      // Ignore storage quota errors
    }
  }

  function renderPosterCard(screenObj, escapeHtml) {
    return `
      <div class="l7-book-image-card">
        <div class="l2-poster-toolbar">
          <span class="pill pill-mint">
            <i data-lucide="shield-check"></i>
            <span>صفحة ${screenObj.id} من 4 — الكتاب التفاعلي</span>
          </span>
          <button
            type="button"
            class="btn btn-sm btn-outline l7-zoom-btn"
            data-l7-zoom-btn="${escapeHtml(screenObj.imagePath)}"
            data-l7-zoom-title="${escapeHtml(screenObj.mainTitle)}"
          >
            <i data-lucide="zoom-in"></i>
            <span>تكبير الصفحة / ملء الشاشة</span>
          </button>
        </div>
        <img
          src="${escapeHtml(screenObj.imagePath)}"
          alt="${escapeHtml(screenObj.imageAlt || screenObj.mainTitle)}"
          class="l7-book-poster-img"
          data-l7-zoom-img="${escapeHtml(screenObj.imagePath)}"
          data-l7-zoom-title="${escapeHtml(screenObj.mainTitle)}"
          title="اضغط لتكبير الصفحة"
          loading="eager"
        />
      </div>
    `;
  }

  function renderUnderstoodBar(screenNum, uiState) {
    const done = Boolean(uiState.l7Understood && uiState.l7Understood[screenNum]);
    return `
      <div class="l5-understood-row">
        <button type="button" class="btn btn-sm ${done ? 'btn-mint' : 'btn-outline'}" id="l7-understood-btn">
          <i data-lucide="${done ? 'check-circle-2' : 'check'}"></i>
          <span>${done ? 'فهمت هذه الصفحة ✅ (أحسنت!)' : 'فهمت هذه الصفحة ✅'}</span>
        </button>
      </div>
    `;
  }

  function renderMetaFooter(screen) {
    return `
      <div class="l3-poster-footer">
        <div class="l3-island-tag">
          <span>🏝️</span>
          <span>${screen.islandName}</span>
        </div>
        <div class="pill pill-blue" style="font-size:0.86rem;padding:6px 12px;">
          <span>🛡️ ${screen.missionName}</span>
        </div>
        <div class="l3-badge-banner">
          <span>🏅 الوسام:</span>
          <strong>${screen.badgeName}</strong>
        </div>
      </div>
    `;
  }

  function render(ctx) {
    const {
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
    } = ctx;

    const screens = lesson.book.screens || [];
    const screenNum = Math.min(Math.max(Number(uiState.l7Screen || 1), 1), 4);
    uiState.l7Screen = screenNum;
    const currentScreen = screens[screenNum - 1] || screens[0];
    const progressPct = Math.round((screenNum / 4) * 100);

    // Initialize interactive state safely
    if (!uiState.l7Understood) uiState.l7Understood = {};
    if (!uiState.l7PrivacyClassify) uiState.l7PrivacyClassify = {};
    if (!uiState.l7SafetyChecklist) uiState.l7SafetyChecklist = {};
    if (!uiState.l7ScenarioSelected) uiState.l7ScenarioSelected = {};
    if (!uiState.l7ScenarioSolved) uiState.l7ScenarioSolved = {};
    if (!uiState.l7ScenarioFeedback) uiState.l7ScenarioFeedback = {};

    if (!uiState.l7ThinkLoaded) {
      const savedThink = loadLocalJson(getUserKey(THINK_STORAGE_PREFIX, state), '');
      if (savedThink) {
        uiState.l7ThinkDraft = String(savedThink);
        uiState.l7ThinkSaved = true;
      }
      uiState.l7ThinkLoaded = true;
    }

    if (!uiState.l7HomeSafetyChecks) {
      const savedChecks = loadLocalJson(getUserKey(HOME_SAFETY_PREFIX, state), null);
      uiState.l7HomeSafetyChecks = savedChecks && typeof savedChecks === 'object' ? savedChecks : {};
    }

    // Hydrate solved scenarios from completedMissions if student already solved them
    const doneLevels = (progress.completedMissions && progress.completedMissions[7]) || [];
    const page4Screen = screens[3];
    if (page4Screen && Array.isArray(page4Screen.scenarios)) {
      page4Screen.scenarios.forEach((sc) => {
        if (doneLevels.includes(sc.id) && !uiState.l7ScenarioSolved[sc.id]) {
          uiState.l7ScenarioSolved[sc.id] = true;
          uiState.l7ScenarioSelected[sc.id] = sc.correctIndex;
          uiState.l7ScenarioFeedback[sc.id] = { ok: true, message: sc.explanation };
        }
      });
    }

    const screenTabsHtml = screens
      .map(
        (s) => `
          <button type="button" class="l1-screen-tab ${s.id === screenNum ? 'active' : ''}" data-l7-screen="${s.id}">
            ${s.tabTitle}
          </button>
        `
      )
      .join('');

    let screenContentHtml = '';

    if (screenNum === 1) {
      const classifySolvedCount = (currentScreen.classifyItems || []).filter(
        (item) => uiState.l7PrivacyClassify[item.id] && uiState.l7PrivacyClassify[item.id].ok
      ).length;

      screenContentHtml = `
        <div style="text-align:center;">
          <div class="l1-poster-title">${currentScreen.mainTitle}</div><br>
          <span class="l1-pill-subtitle">${currentScreen.subtitle}</span>
        </div>

        ${renderPosterCard(currentScreen, escapeHtml)}

        <div class="l7-intro-banner">
          <span class="l7-banner-icon">🛡️</span>
          <p>${currentScreen.introText}</p>
        </div>

        <!-- Safe vs Private Comparison Cards -->
        <div class="l7-compare-grid">
          <div class="l7-compare-card safe">
            <div class="l7-compare-head">
              <span>✅</span>
              <strong>${currentScreen.safeColumnTitle}</strong>
            </div>
            <ul class="l7-list">
              ${currentScreen.safeItems.map((it) => `<li>✔️ ${it}</li>`).join('')}
            </ul>
            <div class="l7-bundle-tip">
              <span>💡</span>
              <span>${currentScreen.safeNote}</span>
            </div>
          </div>

          <div class="l7-compare-card private">
            <div class="l7-compare-head">
              <span>❌</span>
              <strong>${currentScreen.privateColumnTitle}</strong>
            </div>
            <ul class="l7-list">
              ${currentScreen.privateItems.map((it) => `<li>⚠️ ${it}</li>`).join('')}
            </ul>
          </div>
        </div>

        <!-- Interactive Classification: اختبر فهمك: ينفع ولا ما ينفعش؟ -->
        <div class="l7-interactive-card">
          <div class="l7-card-header-row">
            <h4 style="margin:0;display:flex;align-items:center;gap:8px;font-size:1.08rem;color:var(--navy);">
              <span>🛡️</span>
              <span>اختبر فهمك: ينفع ولا ما ينفعش؟</span>
            </h4>
            <span class="pill pill-mint">${classifySolvedCount} / ${currentScreen.classifyItems.length}</span>
          </div>
          <p style="font-size:0.9rem;color:var(--text-muted);margin:6px 0 14px;">
            اختر لكل معلومة: هل ينفع نشاركها مع الذكاء الاصطناعي (آمنة ✅) أم ممنوع مشاركتها (خاصة ❌)؟
          </p>

          <div class="l7-classify-list">
            ${currentScreen.classifyItems
              .map((item) => {
                const status = uiState.l7PrivacyClassify[item.id];
                return `
                  <div class="l7-classify-row ${status ? (status.ok ? 'is-ok' : 'is-retry') : ''}">
                    <div class="l7-classify-text">${item.text}</div>
                    <div class="l7-classify-btns">
                      <button
                        type="button"
                        class="btn btn-sm ${status && status.choice === 'safe' ? (status.ok ? 'btn-mint' : 'btn-yellow') : 'btn-outline'}"
                        data-l7-classify-id="${item.id}"
                        data-l7-classify-choice="safe"
                      >
                        آمنة ✅
                      </button>
                      <button
                        type="button"
                        class="btn btn-sm ${status && status.choice === 'private' ? (status.ok ? 'btn-mint' : 'btn-yellow') : 'btn-outline'}"
                        data-l7-classify-id="${item.id}"
                        data-l7-classify-choice="private"
                      >
                        خاصة ❌
                      </button>
                    </div>
                    ${
                      status
                        ? `<div class="l7-inline-feedback ${status.ok ? 'ok' : 'retry'}">${status.message}</div>`
                        : ''
                    }
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>

        <!-- Golden Rule Highlight Box -->
        <div class="l7-golden-rule-box">
          <div class="l7-golden-icon">🔑</div>
          <div>
            <strong>القاعدة الذهبية لحماية خصوصيتك:</strong>
            <p>${currentScreen.goldenRule}</p>
          </div>
        </div>

        ${renderUnderstoodBar(screenNum, uiState)}
        ${renderMetaFooter(currentScreen)}
      `;
    } else if (screenNum === 2) {
      screenContentHtml = `
        <div style="text-align:center;">
          <div class="l1-poster-title">${currentScreen.mainTitle}</div><br>
          <span class="l1-pill-subtitle">${currentScreen.subtitle}</span>
        </div>

        ${renderPosterCard(currentScreen, escapeHtml)}

        <div class="l7-intro-banner blue">
          <span class="l7-banner-icon">🔍</span>
          <p>${currentScreen.definition}</p>
        </div>

        <!-- 3-Step Verification Banner -->
        <div class="l7-steps-grid">
          ${currentScreen.steps
            .map(
              (st) => `
                <div class="l7-step-card ${st.color}">
                  <div class="l7-step-badge">${st.num}</div>
                  <div class="l7-step-emoji">${st.icon}</div>
                  <strong>${st.title}</strong>
                  <p>${st.desc}</p>
                </div>
              `
            )
            .join('')}
        </div>

        <!-- Interactive Think Box: فكّر معايا -->
        <div class="l7-think-card">
          <h4 style="margin:0 0 8px;display:flex;align-items:center;gap:8px;color:var(--navy);font-size:1.08rem;">
            <span>🔍</span>
            <span>${currentScreen.thinkActivity.heading}</span>
          </h4>
          <p style="font-weight:700;color:var(--navy);margin-bottom:12px;">
            ${currentScreen.thinkActivity.question}
          </p>
          <textarea
            id="l7-think-input"
            class="l7-textarea"
            rows="3"
            placeholder="${escapeHtml(currentScreen.thinkActivity.placeholder)}"
          >${escapeHtml(uiState.l7ThinkDraft || '')}</textarea>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:10px;">
            <button type="button" class="btn btn-primary" id="l7-save-think-btn">
              <i data-lucide="save"></i>
              <span>احفظ فكرتي</span>
            </button>
            <span style="font-size:0.84rem;color:var(--text-muted);font-weight:700;">
              لا تقلق، هذه المساحة للتفكير الحر والتعبير عن رأيك بأمان ⭐
            </span>
          </div>
          ${
            uiState.l7ThinkSaved
              ? `<div class="l7-inline-feedback ok" style="margin-top:12px;">
                   ✅ ${currentScreen.thinkActivity.encouragement}
                 </div>`
              : ''
          }
        </div>

        ${renderUnderstoodBar(screenNum, uiState)}
        ${renderMetaFooter(currentScreen)}
      `;
    } else if (screenNum === 3) {
      const checkedCount = (currentScreen.safetyChecklist || []).filter(
        (c) => Boolean(uiState.l7SafetyChecklist[c.id])
      ).length;
      const allSafetyChecked = checkedCount === (currentScreen.safetyChecklist || []).length;

      screenContentHtml = `
        <div style="text-align:center;">
          <div class="l1-poster-title">${currentScreen.mainTitle}</div><br>
          <span class="l1-pill-subtitle">${currentScreen.subtitle}</span>
        </div>

        ${renderPosterCard(currentScreen, escapeHtml)}

        <!-- 3 Digital Citizenship Rule Cards -->
        <div class="l7-rules-stack">
          ${currentScreen.rules
            .map(
              (r) => `
                <div class="l7-rule-card ${r.color}">
                  <div class="l7-rule-emoji">${r.icon}</div>
                  <div>
                    <strong>${r.title}</strong>
                    <p>${r.desc}</p>
                  </div>
                </div>
              `
            )
            .join('')}
        </div>

        <!-- Pro Tip Interactive Checklist: راجع قبل الإرسال -->
        <div class="l7-checklist-card">
          <div class="l7-card-header-row">
            <h4 style="margin:0;display:flex;align-items:center;gap:8px;font-size:1.08rem;color:var(--navy);">
              <span>⭐</span>
              <span>سر المحترفين: راجع قبل الإرسال (Safety Check)</span>
            </h4>
            <span class="pill ${allSafetyChecked ? 'pill-mint' : 'pill-yellow'}">
              ${checkedCount} / ${currentScreen.safetyChecklist.length}
            </span>
          </div>
          <p style="font-size:0.9rem;color:var(--text-muted);margin:6px 0 14px;">
            قبل ما تضغط «إرسال» أو «توليد»، اضغط على الأسئلة الثلاثة لتتأكد إنك جاهز بأمان:
          </p>

          <div class="l7-checklist-items">
            ${currentScreen.safetyChecklist
              .map((item) => {
                const isChecked = Boolean(uiState.l7SafetyChecklist[item.id]);
                return `
                  <label class="l7-check-row ${isChecked ? 'checked' : ''}">
                    <input
                      type="checkbox"
                      class="l7-checkbox-input"
                      data-l7-safety-chk="${item.id}"
                      ${isChecked ? 'checked' : ''}
                    />
                    <span class="l7-check-box-ui">${isChecked ? '✓' : ''}</span>
                    <span class="l7-check-label">${item.text}</span>
                  </label>
                `;
              })
              .join('')}
          </div>

          ${
            allSafetyChecked
              ? `<div class="l7-ready-banner">
                   <span>🎉</span>
                   <strong>${currentScreen.readyBanner}</strong>
                 </div>`
              : ''
          }
        </div>

        ${renderUnderstoodBar(screenNum, uiState)}
        ${renderMetaFooter(currentScreen)}
      `;
    } else {
      const solvedScenariosCount = (currentScreen.scenarios || []).filter(
        (sc) => uiState.l7ScenarioSolved[sc.id]
      ).length;
      const totalScenarios = (currentScreen.scenarios || []).length;
      const homeSolvedCount = (currentScreen.homeSafetyQuestions || []).filter(
        (hq) => uiState.l7HomeSafetyChecks[hq.id] === 'yes' || uiState.l7HomeSafetyChecks[hq.id] === 'no'
      ).length;
      const hasAnyPersonalLeak = (currentScreen.homeSafetyQuestions || []).some(
        (hq) => uiState.l7HomeSafetyChecks[hq.id] === 'yes'
      );

      screenContentHtml = `
        <div style="text-align:center;">
          <div class="l1-poster-title">${currentScreen.mainTitle}</div><br>
          <span class="l1-pill-subtitle">${currentScreen.subtitle}</span>
        </div>

        ${renderPosterCard(currentScreen, escapeHtml)}

        <!-- Interactive Scenario Game: لعبة المواقف التفاعلية -->
        <div class="l7-scenarios-section">
          <div class="l7-card-header-row" style="margin-bottom:14px;">
            <h3 style="margin:0;display:flex;align-items:center;gap:8px;color:var(--navy);font-size:1.15rem;">
              <span>🎮</span>
              <span>مهمة الحصة: لعبة المواقف التفاعلية!</span>
            </h3>
            <span class="pill ${solvedScenariosCount === totalScenarios ? 'pill-mint' : 'pill-yellow'}">
              ${solvedScenariosCount} / ${totalScenarios} مواقف مكتملة ⭐
            </span>
          </div>

          <div class="l7-scenarios-grid">
            ${currentScreen.scenarios
              .map((sc) => {
                const selectedIdx = uiState.l7ScenarioSelected[sc.id];
                const isSolved = Boolean(uiState.l7ScenarioSolved[sc.id]);
                const feedback = uiState.l7ScenarioFeedback[sc.id];
                return `
                  <div class="l7-scenario-card ${isSolved ? 'solved' : ''}" id="l7-scenario-${sc.id}">
                    <div class="l7-scenario-head">
                      <span class="l7-scenario-icon">${sc.icon}</span>
                      <strong>${sc.title}</strong>
                      ${isSolved ? '<span class="pill pill-mint" style="margin-right:auto;">تمت ✓</span>' : ''}
                    </div>
                    <p class="l7-scenario-question">${sc.question}</p>

                    <div class="l7-scenario-options">
                      ${sc.options
                        .map((opt, idx) => {
                          const isSelected = selectedIdx === idx;
                          const isRightChoice = isSolved && idx === sc.correctIndex;
                          const isWrongTry = isSelected && !isSolved && feedback && !feedback.ok;
                          return `
                            <button
                              type="button"
                              class="l7-scenario-opt-btn ${isRightChoice ? 'correct' : isWrongTry ? 'retry' : isSelected ? 'selected' : ''}"
                              data-l7-sc-id="${sc.id}"
                              data-l7-sc-opt="${idx}"
                            >
                              <span class="l7-opt-dot">${isRightChoice ? '✓' : ''}</span>
                              <span>${opt}</span>
                            </button>
                          `;
                        })
                        .join('')}
                    </div>

                    ${
                      feedback
                        ? `<div class="l7-inline-feedback ${feedback.ok ? 'ok' : 'retry'}">
                             ${feedback.ok ? '🌟 ' : '💡 '}${feedback.message}
                           </div>`
                        : ''
                    }
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>

        <!-- Home Mission Table: فحص الأمان لمخطط قصتي -->
        <div class="l7-home-safety-card">
          <div class="l7-card-header-row">
            <h3 style="margin:0;display:flex;align-items:center;gap:8px;color:var(--navy);font-size:1.12rem;">
              <span>🏠</span>
              <span>فحص الأمان لمخطط قصتي (مهمة البيت)</span>
            </h3>
            <span class="pill pill-blue">${homeSolvedCount} / ${currentScreen.homeSafetyQuestions.length}</span>
          </div>
          <p style="font-size:0.9rem;color:var(--text-muted);margin:6px 0 12px;">
            بمشاركة بابا أو ماما، راجع مخطط قصتك من الدرس السادس وتأكد من تطبيق قواعد الخصوصية استعداداً للدرس الثامن:
          </p>

          <div class="l7-safety-warning-strip">
            ${currentScreen.homeSafetyWarning}
          </div>

          <div class="l7-table-wrap">
            <table class="l7-safety-table">
              <thead>
                <tr>
                  <th>سؤال المراجعة</th>
                  <th style="width:180px;text-align:center;">اختيارك (نعم / لا)</th>
                </tr>
              </thead>
              <tbody>
                ${currentScreen.homeSafetyQuestions
                  .map((hq) => {
                    const ans = uiState.l7HomeSafetyChecks[hq.id] || '';
                    return `
                      <tr>
                        <td class="l7-table-q">${hq.text}</td>
                        <td style="text-align:center;">
                          <div class="l7-yn-group">
                            <button
                              type="button"
                              class="l7-yn-btn ${ans === 'yes' ? 'active-yes' : ''}"
                              data-l7-hs-id="${hq.id}"
                              data-l7-hs-val="yes"
                            >
                              نعم
                            </button>
                            <button
                              type="button"
                              class="l7-yn-btn ${ans === 'no' ? 'active-no' : ''}"
                              data-l7-hs-id="${hq.id}"
                              data-l7-hs-val="no"
                            >
                              لا
                            </button>
                          </div>
                        </td>
                      </tr>
                    `;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>

          ${
            hasAnyPersonalLeak
              ? `<div class="l7-inline-feedback retry" style="margin-top:12px;">
                   ⚠️ ملاحظة أمان: لو اخترت «نعم» لأحد الأسئلة، استبدل أي اسم حقيقي أو عنوان أو صورة شخصية بشخصية خيالية قبل الانتقال للدرس الثامن!
                 </div>`
              : ''
          }

          <div class="l7-claim-wrap">
            <button type="button" class="btn btn-mint btn-lg" id="l7-claim-badge-btn">
              <span>تأكيد إتمام المهمة واستلام وسام البطل الرقمي المسؤول 🏅</span>
            </button>
          </div>
        </div>

        ${renderMetaFooter(currentScreen)}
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
                   <div style="font-size:0.8rem;color:#CBD5E1;">الدرس ${lesson.id}: ${lesson.titleAr} — عرض تفاعلي واضح للشرح المباشر</div>
                 </div>
               </div>
               <div style="display:flex;gap:8px;flex-wrap:wrap;">
                 <button class="btn btn-sm ${zoomActive ? 'btn-mint' : 'btn-yellow'}" id="toggle-zoom-mode-btn">
                   ${zoomActive ? 'إنهاء وضع ملء الشاشة' : 'تكبير للعرض على الزووم'}
                 </button>
                 <button class="btn btn-sm btn-outline" id="zoom-back-inst-btn" style="background:#fff;">العودة للوحة المدرب</button>
               </div>
             </div>`
          : ''
      }

      <div class="view-header">
        <div>
          <h1>الكتاب الرقمي التفاعلي 📖</h1>
          <p>تعلّم حماية الخصوصية، كشف التزييف العميق، وقواعد المواطنة الرقمية في جزيرة الأمان الرقمي.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <span class="pill pill-mint">🏝️ ${currentScreen.islandName}</span>
          <span class="pill pill-yellow">🏅 ${currentScreen.badgeName}</span>
        </div>
      </div>

      <div class="lesson-tabs-strip">${tabsHtml}</div>

      <div class="l1-interactive-shell">
        <div class="l7-goal-banner">
          <span class="l7-goal-icon"><i data-lucide="shield-check"></i></span>
          <div>
            <strong>هدف الدرس السابع:</strong>
            <span>${lesson.goalAr}</span>
          </div>
        </div>

        <div class="l1-screen-tabs">${screenTabsHtml}</div>

        <div class="l5-progress-bar-wrap">
          <div class="l5-progress-meta">
            <span>تقدمك في الدرس السابع: ${lesson.titleAr}</span>
            <strong>صفحة ${screenNum} من 4 (${progressPct}%)</strong>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${progressPct}%;"></div>
          </div>
        </div>

        <div class="l1-page-card">
          ${screenContentHtml}
        </div>

        <div class="l1-nav-footer">
          <button type="button" class="btn btn-outline" id="l7-prev-screen" ${screenNum <= 1 ? 'disabled' : ''}>
            <i data-lucide="arrow-right"></i>
            <span>الصفحة السابقة</span>
          </button>
          <span class="pill pill-blue">صفحة ${screenNum} من 4</span>
          ${
            screenNum < 4
              ? `<button type="button" class="btn btn-primary" id="l7-next-screen">
                   <span>الصفحة التالية</span>
                   <i data-lucide="arrow-left"></i>
                 </button>`
              : `<button type="button" class="btn btn-mint" id="l7-restart-screens">
                   <i data-lucide="rotate-ccw"></i>
                   <span>العودة للصفحة 1</span>
                 </button>`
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
        state.instructorSettings.zoomTeachingMode = false;
        setView('inst-overview');
      });
    }

    document.querySelectorAll('[data-l7-screen]').forEach((btn) => {
      btn.addEventListener('click', () => {
        uiState.l7Screen = Number(btn.dataset.l7Screen);
        renderApp();
      });
    });

    const prevBtn = document.getElementById('l7-prev-screen');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (uiState.l7Screen > 1) {
          uiState.l7Screen -= 1;
          renderApp();
        }
      });
    }

    const nextBtn = document.getElementById('l7-next-screen');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (uiState.l7Screen < 4) {
          uiState.l7Screen += 1;
          renderApp();
        }
      });
    }

    const restartBtn = document.getElementById('l7-restart-screens');
    if (restartBtn) {
      restartBtn.addEventListener('click', () => {
        uiState.l7Screen = 1;
        renderApp();
      });
    }

    // Lightbox / Fullscreen Modal
    const openZoomModal = (src, title) => {
      openModal(
        `
          <div style="text-align:center;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;">
              <strong style="font-size:1.05rem;color:var(--navy);">${escapeHtml(title || 'صفحة من الكتاب التفاعلي')}</strong>
              <button type="button" class="btn btn-sm btn-outline" id="modal-close-btn">إغلاق ✕</button>
            </div>
            <img src="${escapeHtml(src)}" alt="${escapeHtml(title || '')}" style="width:100%;max-height:84vh;object-fit:contain;border-radius:16px;border:1.5px solid var(--border);background:#F8FAFC;" />
          </div>
        `,
        true
      );
      const closeBtn = document.getElementById('modal-close-btn');
      if (closeBtn) closeBtn.addEventListener('click', closeModal);
    };

    mainContent.querySelectorAll('[data-l7-zoom-btn]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openZoomModal(btn.dataset.l7ZoomBtn, btn.dataset.l7ZoomTitle);
      });
    });

    mainContent.querySelectorAll('[data-l7-zoom-img]').forEach((imgEl) => {
      imgEl.addEventListener('click', () => {
        openZoomModal(imgEl.dataset.l7ZoomImg, imgEl.dataset.l7ZoomTitle);
      });
    });

    const understoodBtn = document.getElementById('l7-understood-btn');
    if (understoodBtn) {
      understoodBtn.addEventListener('click', () => {
        uiState.l7Understood[screenNum] = !uiState.l7Understood[screenNum];
        if (uiState.l7Understood[screenNum]) {
          showToast('عاش يا بطل! كمل رحلتك في الصفحة التالية 🛡️');
        }
        renderApp();
      });
    }

    // Screen 1: Safe vs Private Classification
    if (screenNum === 1) {
      mainContent.querySelectorAll('[data-l7-classify-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const itemId = btn.dataset.l7ClassifyId;
          const choice = btn.dataset.l7ClassifyChoice;
          const itemObj = (currentScreen.classifyItems || []).find((x) => x.id === itemId);
          if (!itemObj) return;
          const isCorrect = (choice === 'safe' && itemObj.isSafe) || (choice === 'private' && !itemObj.isSafe);
          uiState.l7PrivacyClassify[itemId] = {
            choice,
            ok: isCorrect,
            message: isCorrect ? itemObj.hint : 'قريب جداً، جرب تاني!'
          };
          if (isCorrect) {
            showToast('تصنيف ممتاز! 🌟');
          }
          renderApp();
        });
      });
    }

    // Screen 2: Think Prompt Draft
    if (screenNum === 2) {
      const thinkInput = document.getElementById('l7-think-input');
      if (thinkInput) {
        thinkInput.addEventListener('input', () => {
          uiState.l7ThinkDraft = thinkInput.value;
          uiState.l7ThinkSaved = false;
        });
      }
      const saveThinkBtn = document.getElementById('l7-save-think-btn');
      if (saveThinkBtn) {
        saveThinkBtn.addEventListener('click', () => {
          const text = String(uiState.l7ThinkDraft || '').trim();
          if (text.length < 4) {
            showToast('اكتب فكرتك أولاً ولو في جملة قصيرة ✏️', 'warning');
            return;
          }
          uiState.l7ThinkSaved = true;
          saveLocalJson(getUserKey(THINK_STORAGE_PREFIX, state), text);
          showToast('تم حفظ فكرتك الذكية بنجاح! 🌟');
          renderApp();
        });
      }
    }

    // Screen 3: 3-Checkbox Safety Check
    if (screenNum === 3) {
      mainContent.querySelectorAll('[data-l7-safety-chk]').forEach((chk) => {
        chk.addEventListener('change', () => {
          const id = chk.dataset.l7SafetyChk;
          uiState.l7SafetyChecklist[id] = chk.checked;
          const allNow = (currentScreen.safetyChecklist || []).every((c) => Boolean(uiState.l7SafetyChecklist[c.id]));
          if (allNow) {
            showToast('أحسنت يا بطل! إنت جاهز تضغط إرسال بأمان 🛡️');
          }
          renderApp();
        });
      });
    }

    // Screen 4: Scenarios Game + Home Safety Table + Badge Claim
    if (screenNum === 4) {
      mainContent.querySelectorAll('[data-l7-sc-id]').forEach((optBtn) => {
        optBtn.addEventListener('click', () => {
          const scId = Number(optBtn.dataset.l7ScId);
          const optIdx = Number(optBtn.dataset.l7ScOpt);
          const scObj = (currentScreen.scenarios || []).find((s) => s.id === scId);
          if (!scObj) return;

          uiState.l7ScenarioSelected[scId] = optIdx;
          if (optIdx === scObj.correctIndex) {
            uiState.l7ScenarioSolved[scId] = true;
            uiState.l7ScenarioFeedback[scId] = {
              ok: true,
              message: scObj.explanation
            };
            showToast(`اختيار ذكي في ${scObj.title}! ⭐`);
          } else {
            uiState.l7ScenarioSolved[scId] = false;
            uiState.l7ScenarioFeedback[scId] = {
              ok: false,
              message: 'قريب جداً، جرب تاني!'
            };
          }
          renderApp();
        });
      });

      mainContent.querySelectorAll('[data-l7-hs-id]').forEach((ynBtn) => {
        ynBtn.addEventListener('click', () => {
          const hsId = ynBtn.dataset.l7HsId;
          const val = ynBtn.dataset.l7HsVal;
          uiState.l7HomeSafetyChecks[hsId] = val;
          saveLocalJson(getUserKey(HOME_SAFETY_PREFIX, state), uiState.l7HomeSafetyChecks);
          renderApp();
        });
      });

      const claimBtn = document.getElementById('l7-claim-badge-btn');
      if (claimBtn) {
        claimBtn.addEventListener('click', async () => {
          const firstUnsolved = (currentScreen.scenarios || []).find((s) => !uiState.l7ScenarioSolved[s.id]);
          if (firstUnsolved) {
            showToast(`أكمل لعبة المواقف التفاعلية أولاً (تبقى ${firstUnsolved.title})!`, 'warning');
            const targetEl = document.getElementById(`l7-scenario-${firstUnsolved.id}`);
            if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
          }

          const unansweredHome = (currentScreen.homeSafetyQuestions || []).find(
            (hq) => uiState.l7HomeSafetyChecks[hq.id] !== 'yes' && uiState.l7HomeSafetyChecks[hq.id] !== 'no'
          );
          if (unansweredHome) {
            showToast('أجب بـ (نعم / لا) على أسئلة فحص الأمان الثلاثة لمخطط قصتك أولاً!', 'warning');
            return;
          }

          if (isInstructor) {
            launchConfetti();
            openModal(`
              <div style="text-align:center;">
                <div style="font-size:3.5rem;margin-bottom:8px;">🛡️🏅</div>
                <span class="pill pill-mint" style="margin-bottom:8px;">${currentScreen.islandName}</span>
                <h2 style="font-size:1.45rem;font-weight:900;margin-bottom:6px;">معاينة وسام: البطل الرقمي المسؤول</h2>
                <p style="color:var(--text-muted);margin-bottom:16px;">
                  عند ضغط الطالب على هذا الزر بعد حل المواقف الثلاثة وفحص الأمان، يحصل على وسام <strong>البطل الرقمي المسؤول</strong> وتُفتح له <strong>الجزيرة الثامنة (التحدي النهائي والتخرج)</strong> تلقائياً!
                </p>
                <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
                  <button type="button" class="btn btn-primary" id="l7-modal-go-inst-lessons">إدارة السيشن 7 للطلاب</button>
                  <button type="button" class="btn btn-outline" id="modal-close-btn">متابعة</button>
                </div>
              </div>
            `);
            const cBtn = document.getElementById('modal-close-btn');
            if (cBtn) cBtn.addEventListener('click', closeModal);
            const mBtn = document.getElementById('l7-modal-go-inst-lessons');
            if (mBtn) {
              mBtn.addEventListener('click', () => {
                closeModal();
                state.instructorSettings.zoomTeachingMode = false;
                setView('inst-lessons');
              });
            }
            return;
          }

          // Student flow
          if (!DATA.isLessonUnlocked(7, progress)) {
            launchConfetti();
            showToast('أحسنت يا حارس الخصوصية! سيُفعّل لك الوسام والجزيرة الثامنة فور فتح الحصة السابعة من مدربك 🌟', 'warning');
            return;
          }

          const alreadyCompletedLevels = (progress.completedMissions && progress.completedMissions[7]) || [];
          const missingLevels = lesson.missions.filter((m) => !alreadyCompletedLevels.includes(m.level));
          const addedStars = missingLevels.reduce((acc, m) => acc + (m.xp || 0), 0);
          const nextXP = (progress.xp || 0) + addedStars;
          const lvInfo = DATA.getExplorerLevelInfo(nextXP);
          const nextBadges = Array.isArray(progress.earnedBadges) ? [...progress.earnedBadges] : [];
          if (!nextBadges.includes('badge-7')) nextBadges.push('badge-7');
          const sess7Row = (progress.sessionsByNum && progress.sessionsByNum[7]) || {};
          const sess8Row = (progress.sessionsByNum && progress.sessionsByNum[8]) || {};

          const summaryText = (currentScreen.homeSafetyQuestions || [])
            .map((hq) => `${hq.text} => ${uiState.l7HomeSafetyChecks[hq.id] === 'yes' ? 'نعم' : 'لا'}`)
            .join(' | ');

          try {
            setGlobalLoading(true, 'جاري تسجيل الوسام وفتح الجزيرة الثامنة...');
            await saveShortSubmissionToDB(
              progress,
              lesson,
              { level: 0, type: 'home_mission', title: 'فحص الأمان لمخطط قصتي' },
              summaryText
            );
            await DB.updateStudentSession(state.currentUser.id, 7, {
              status: 'completed',
              completed_levels: lesson.missions.map((m) => m.level),
              earned_xp: (sess7Row.earned_xp || 0) + addedStars
            });
            if (sess8Row.status === 'locked' || !sess8Row.status) {
              await DB.updateStudentSession(state.currentUser.id, 8, {
                status: 'unlocked'
              });
            }
            await DB.updateProfileFields(state.currentUser.id, {
              xp: nextXP,
              current_level: lvInfo.current.level,
              earned_badges: nextBadges
            });

            const freshBundle = await DB.fetchStudentBundle(state.currentUser.id);
            state.students[state.currentUser.id] = freshBundle;
          } catch (err) {
            showToast(DB.translateError(err, 'تعذر تسجيل الوسام وفتح الجزيرة الثامنة.'), 'error');
            return;
          } finally {
            setGlobalLoading(false);
          }

          launchConfetti();
          if (addedStars > 0) {
            showToast(`مبروك! كسبت +${addedStars} نجمة ⭐ وحصلت على وسام البطل الرقمي المسؤول 🛡️`);
          } else {
            showToast('تم تأكيد وسام البطل الرقمي المسؤول وفتح الجزيرة الثامنة! 🛡️');
          }

          openModal(`
            <div style="text-align:center;">
              <div style="font-size:3.6rem;margin-bottom:6px;">🛡️🏅</div>
              <span class="pill pill-mint" style="margin-bottom:10px;">تمت مهمة الدرس السابع بنجاح!</span>
              <h2 style="font-size:1.5rem;font-weight:900;margin-bottom:6px;">مبروك يا بطل التميّز الرقمي! 🎉</h2>
              <p style="color:var(--purple);font-weight:800;margin-bottom:10px;">حصلت على وسام: البطل الرقمي المسؤول</p>
              <p style="color:var(--text-muted);font-size:0.94rem;margin-bottom:18px;">
                تم تحديث تقدمك وفتح <strong>الجزيرة الثامنة (التحدي النهائي والتخرج)</strong> على خريطة المغامرة!
              </p>
              <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
                <button type="button" class="btn btn-primary" id="l7-go-island8-btn">انطلق إلى الجزيرة الثامنة 🏆</button>
                <button type="button" class="btn btn-outline" id="modal-close-btn">متابعة</button>
              </div>
            </div>
          `);
          const cBtn = document.getElementById('modal-close-btn');
          if (cBtn) {
            cBtn.addEventListener('click', () => {
              closeModal();
              renderApp();
            });
          }
          const g8Btn = document.getElementById('l7-go-island8-btn');
          if (g8Btn) {
            g8Btn.addEventListener('click', () => {
              closeModal();
              state.activeBookLessonId = 8;
              setView('map');
            });
          }
        });
      }
    }
  }

  return { render };
})();
