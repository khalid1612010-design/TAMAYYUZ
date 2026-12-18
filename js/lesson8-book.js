/* ==========================================================================
   TAMAYYUZ | التميّز — Lesson 8 Interactive 4-Screen Book & Final Graduation
   ("التحدي النهائي والتخرج — جزيرة الأبطال والتخرج")
   ========================================================================== */

window.TAMAYYUZ_LESSON8 = (() => {
  const STATE_STORAGE_PREFIX = 'tamayyuz_l8_state_';

  function getStorageKey(state) {
    const uid = state && state.currentUser && state.currentUser.id ? state.currentUser.id : 'guest';
    return `${STATE_STORAGE_PREFIX}${uid}`;
  }

  function createDefaultBookState(progress) {
    const savedHero = progress && progress.savedIdea && progress.savedIdea.lesson5Hero
      ? progress.savedIdea.lesson5Hero
      : null;

    return {
      prepChecks: {},
      shortIdea: '',
      execRows: {
        1: { heroMatch: 'yes', done: false },
        2: { heroMatch: 'yes', done: false },
        3: { heroMatch: 'yes', done: false },
        4: { heroMatch: 'yes', done: false },
        5: { heroMatch: 'yes', done: false }
      },
      detectiveChecks: {},
      showcase: {
        storyTitle: (progress && progress.finalProject && progress.finalProject.title) || '',
        heroName: savedHero && savedHero.name ? savedHero.name : '',
        problemSolved: '',
        favoritePart: '',
        courseSkill: '',
        futureReflection: (progress && progress.finalProject && progress.finalProject.reflection) || ''
      },
      completedCourse: false
    };
  }

  function loadBookState(state, progress) {
    const def = createDefaultBookState(progress);
    try {
      const raw = window.localStorage.getItem(getStorageKey(state));
      if (!raw) return def;
      const parsed = JSON.parse(raw);
      return {
        ...def,
        ...parsed,
        prepChecks: parsed.prepChecks && typeof parsed.prepChecks === 'object' ? parsed.prepChecks : def.prepChecks,
        execRows: parsed.execRows && typeof parsed.execRows === 'object' ? { ...def.execRows, ...parsed.execRows } : def.execRows,
        detectiveChecks: parsed.detectiveChecks && typeof parsed.detectiveChecks === 'object' ? parsed.detectiveChecks : def.detectiveChecks,
        showcase: parsed.showcase && typeof parsed.showcase === 'object' ? { ...def.showcase, ...parsed.showcase } : def.showcase
      };
    } catch (_) {
      return def;
    }
  }

  function saveBookState(state, bookState) {
    try {
      window.localStorage.setItem(getStorageKey(state), JSON.stringify(bookState));
    } catch (_) {
      // Ignore storage quota errors
    }
  }

  function renderPosterCard(screenObj, iconName, escapeHtml) {
    return `
      <div class="l8-book-image-card">
        <div class="l2-poster-toolbar">
          <span class="pill pill-yellow">
            <i data-lucide="${iconName || 'book-open'}"></i>
            <span>صفحة ${screenObj.id} من 4 — الكتاب التفاعلي</span>
          </span>
          <button
            type="button"
            class="btn btn-sm btn-outline l8-zoom-btn"
            data-l8-zoom-btn="${escapeHtml(screenObj.imagePath)}"
            data-l8-zoom-title="${escapeHtml(screenObj.mainTitle)}"
          >
            <i data-lucide="zoom-in"></i>
            <span>تكبير الصفحة / ملء الشاشة</span>
          </button>
        </div>
        <img
          src="${escapeHtml(screenObj.imagePath)}"
          alt="${escapeHtml(screenObj.imageAlt || screenObj.mainTitle)}"
          class="l8-book-poster-img"
          data-l8-zoom-img="${escapeHtml(screenObj.imagePath)}"
          data-l8-zoom-title="${escapeHtml(screenObj.mainTitle)}"
          title="اضغط لتكبير الصفحة"
          loading="eager"
        />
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
        <div class="pill pill-yellow" style="font-size:0.86rem;padding:6px 12px;">
          <span>🎓 ${screen.missionName}</span>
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
    const screenNum = Math.min(Math.max(Number(uiState.l8Screen || 1), 1), 4);
    uiState.l8Screen = screenNum;
    const currentScreen = screens[screenNum - 1] || screens[0];
    const progressPct = Math.round((screenNum / 4) * 100);

    if (!uiState.l8State) {
      uiState.l8State = loadBookState(state, progress);
    }
    const bookState = uiState.l8State;
    const isAlreadyGraduated = Boolean(
      bookState.completedCourse || (progress.completedLessons && progress.completedLessons.includes(8))
    );

    const screenTabsHtml = screens
      .map(
        (s) => `
          <button type="button" class="l1-screen-tab ${s.id === screenNum ? 'active' : ''}" data-l8-screen="${s.id}">
            ${s.tabTitle}
          </button>
        `
      )
      .join('');

    let screenContentHtml = '';

    if (screenNum === 1) {
      const prepDoneCount = (currentScreen.prepChecklist || []).filter(
        (item) => Boolean(bookState.prepChecks[item.id])
      ).length;
      const allPrepDone = prepDoneCount === (currentScreen.prepChecklist || []).length;

      screenContentHtml = `
        <div style="text-align:center;">
          <div class="l1-poster-title">${currentScreen.mainTitle}</div><br>
          <span class="l1-pill-subtitle">${currentScreen.subtitle}</span>
        </div>

        ${renderPosterCard(currentScreen, 'clapperboard', escapeHtml)}

        <div class="l8-quote-banner">
          <span class="l8-quote-icon">🎬</span>
          <p>${currentScreen.prepQuote}</p>
        </div>

        <!-- 4-Item Preparation Checklist -->
        <div class="l8-card">
          <div class="l8-card-head">
            <h3 style="margin:0;display:flex;align-items:center;gap:8px;color:var(--navy);font-size:1.12rem;">
              <span>✅</span>
              <span>قائمة تجهيز المشروع التفاعلية</span>
            </h3>
            <span class="pill ${allPrepDone ? 'pill-mint' : 'pill-yellow'}">${prepDoneCount} / 4 مكتمل</span>
          </div>
          <p style="font-size:0.9rem;color:var(--text-muted);margin:6px 0 14px;">
            اضغط على كل خطوة لتفعيل علامة الصح وتأكيد جاهزية أدواتك قبل بدء التنفيذ:
          </p>

          <div class="l8-checklist-grid">
            ${currentScreen.prepChecklist
              .map((item) => {
                const checked = Boolean(bookState.prepChecks[item.id]);
                return `
                  <label class="l8-check-card ${checked ? 'checked' : ''}">
                    <input
                      type="checkbox"
                      class="l8-checkbox-hidden"
                      data-l8-prep-id="${item.id}"
                      ${checked ? 'checked' : ''}
                    />
                    <span class="l8-check-box">${checked ? '✓' : ''}</span>
                    <span class="l8-check-text">${item.text}</span>
                  </label>
                `;
              })
              .join('')}
          </div>

          ${
            allPrepDone
              ? `<div class="l8-inline-ok">🎉 رائع يا مخرجنا الصغير! جميع أدواتك جاهزة للانطلاق إلى التنفيذ!</div>`
              : ''
          }
        </div>

        <!-- Director Challenge One-Sentence Idea -->
        <div class="l8-director-challenge-card">
          <h4 style="margin:0 0 6px;display:flex;align-items:center;gap:8px;color:var(--navy);font-size:1.08rem;">
            <span>💬</span>
            <span>${currentScreen.directorChallengeLabel}</span>
          </h4>
          <p style="font-weight:700;color:#475569;margin:0 0 10px;">
            ${currentScreen.directorChallengeQuestion}
          </p>
          <input
            type="text"
            id="l8-p1-idea-input"
            class="l8-text-input"
            value="${escapeHtml(bookState.shortIdea || '')}"
            placeholder="${escapeHtml(currentScreen.directorChallengePlaceholder)}"
          />
          <div style="margin-top:8px;font-size:0.84rem;color:#059669;font-weight:800;">
            ${bookState.shortIdea && bookState.shortIdea.trim().length > 0 ? '✅ تم حفظ فكرة قصتك المختصرة تلقائياً!' : '💡 تُحفظ فكرتك تلقائياً بمجرد الكتابة.'}
          </div>
        </div>

        ${renderMetaFooter(currentScreen)}
      `;
    } else if (screenNum === 2) {
      const rows = currentScreen.executionRows || [];
      const doneExecCount = rows.filter((r) => bookState.execRows[r.id] && bookState.execRows[r.id].done).length;

      screenContentHtml = `
        <div style="text-align:center;">
          <div class="l1-poster-title">${currentScreen.mainTitle}</div><br>
          <span class="l1-pill-subtitle">${currentScreen.subtitle}</span>
        </div>

        ${renderPosterCard(currentScreen, 'palette', escapeHtml)}

        <!-- 4 Production Steps Strip -->
        <div class="l8-steps-strip">
          ${currentScreen.productionSteps
            .map(
              (st) => `
                <div class="l8-mini-step">
                  <span class="l8-mini-num">${st.num}</span>
                  <div>
                    <strong>${st.title}</strong>
                    <p>${st.desc}</p>
                  </div>
                </div>
              `
            )
            .join('')}
        </div>

        <!-- Tip Lightbulb Alert -->
        <div class="l8-tip-alert">
          <span class="l8-tip-emoji">💡</span>
          <div>
            <strong>تنبيه المخرج الذكي (سر ثبات الشخصية):</strong>
            <p>${currentScreen.tipAlert}</p>
          </div>
        </div>

        <!-- 5-Page Execution Table -->
        <div class="l8-card">
          <div class="l8-card-head">
            <h3 style="margin:0;display:flex;align-items:center;gap:8px;color:var(--navy);font-size:1.12rem;">
              <span>🎨</span>
              <span>جدول التنفيذ التفاعلي (تحدي القصة المصورة من 5 صفحات)</span>
            </h3>
            <span class="pill ${doneExecCount === 5 ? 'pill-mint' : 'pill-yellow'}">${doneExecCount} / 5 صفحات منجزة</span>
          </div>

          <div class="l8-table-wrap">
            <table class="l8-exec-table">
              <thead>
                <tr>
                  <th style="width:76px;text-align:center;">الصفحة</th>
                  <th>دورها في القصة</th>
                  <th style="width:220px;text-align:center;">هل الشخصية قريبة من وصف بطلنا؟</th>
                  <th style="width:120px;text-align:center;">تم التنفيذ؟</th>
                </tr>
              </thead>
              <tbody>
                ${rows
                  .map((r) => {
                    const rowState = bookState.execRows[r.id] || { heroMatch: 'yes', done: false };
                    return `
                      <tr class="${rowState.done ? 'row-done' : ''}">
                        <td style="text-align:center;font-weight:900;color:var(--navy);">${r.id}</td>
                        <td style="font-weight:800;color:var(--navy);">${r.role}</td>
                        <td style="text-align:center;">
                          <div class="l8-match-group">
                            <button
                              type="button"
                              class="l8-match-btn ${rowState.heroMatch === 'yes' ? 'active-yes' : ''}"
                              data-l8-exec-match="${r.id}"
                              data-l8-match-val="yes"
                            >
                              نعم
                            </button>
                            <button
                              type="button"
                              class="l8-match-btn ${rowState.heroMatch === 'editing' ? 'active-editing' : ''}"
                              data-l8-exec-match="${r.id}"
                              data-l8-match-val="editing"
                            >
                              قيد التعديل
                            </button>
                          </div>
                        </td>
                        <td style="text-align:center;">
                          <label class="l8-table-chk-label">
                            <input
                              type="checkbox"
                              class="l8-checkbox-hidden"
                              data-l8-exec-done="${r.id}"
                              ${rowState.done ? 'checked' : ''}
                            />
                            <span class="l8-check-box ${rowState.done ? 'checked' : ''}">${rowState.done ? '✓' : ''}</span>
                          </label>
                        </td>
                      </tr>
                    `;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>

        ${renderMetaFooter(currentScreen)}
      `;
    } else if (screenNum === 3) {
      const detectiveCards = currentScreen.detectiveCards || [];
      const checkedCount = detectiveCards.filter((c) => Boolean(bookState.detectiveChecks[c.id])).length;
      const allDetectiveDone = checkedCount === detectiveCards.length;

      screenContentHtml = `
        <div style="text-align:center;">
          <div class="l1-poster-title">${currentScreen.mainTitle}</div><br>
          <span class="l1-pill-subtitle">${currentScreen.subtitle}</span>
        </div>

        ${renderPosterCard(currentScreen, 'search-check', escapeHtml)}

        <!-- Final Detective Game (4 clickable review cards) -->
        <div class="l8-card">
          <div class="l8-card-head">
            <h3 style="margin:0;display:flex;align-items:center;gap:8px;color:var(--navy);font-size:1.14rem;">
              <span>🔍</span>
              <span>لعبة المحقق الأخير: افحص الـ 4 نقاط قبل رفع الستارة!</span>
            </h3>
            <span class="pill ${allDetectiveDone ? 'pill-mint' : 'pill-yellow'}">${checkedCount} / 4 تم فحصها</span>
          </div>
          <p style="font-size:0.9rem;color:var(--text-muted);margin:6px 0 14px;">
            اضغط على كل بطاقة للتأشير بـ «نعم» بعد التأكد من سلامة قصتك وجودتها:
          </p>

          <div class="l8-detective-grid">
            ${detectiveCards
              .map((card) => {
                const isChecked = Boolean(bookState.detectiveChecks[card.id]);
                return `
                  <label class="l8-detective-card ${card.color} ${isChecked ? 'checked' : ''}">
                    <input
                      type="checkbox"
                      class="l8-checkbox-hidden"
                      data-l8-det-id="${card.id}"
                      ${isChecked ? 'checked' : ''}
                    />
                    <div class="l8-det-icon">${card.icon}</div>
                    <div class="l8-det-body">
                      <strong>${card.title}</strong>
                      <p>${card.desc}</p>
                      <div class="l8-det-confirm">
                        <span class="l8-check-box ${isChecked ? 'checked' : ''}">${isChecked ? '✓' : ''}</span>
                        <span>${isChecked ? 'نعم — تم الفحص بنجاح ✅' : 'اضغط للتأكيد: نعم'}</span>
                      </div>
                    </div>
                  </label>
                `;
              })
              .join('')}
          </div>

          <div class="l8-quote-banner" style="margin-top:16px;margin-bottom:0;">
            <span class="l8-quote-icon">🎬</span>
            <p>${currentScreen.detectiveEncouragement}</p>
          </div>

          ${
            allDetectiveDone
              ? `<div class="l8-inline-ok" style="margin-top:12px;">🏆 ممتاز يا محقق التميّز! قصتك اجتازت فحص الجودة والأمان بنجاح!</div>`
              : ''
          }
        </div>

        ${renderMetaFooter(currentScreen)}
      `;
    } else {
      const fields = currentScreen.showcaseFields || [];

      screenContentHtml = `
        <div style="text-align:center;">
          <div class="l1-poster-title">${currentScreen.mainTitle}</div><br>
          <span class="l1-pill-subtitle">${currentScreen.subtitle}</span>
        </div>

        ${renderPosterCard(currentScreen, 'graduation-cap', escapeHtml)}

        <!-- Quick Showcase Form -->
        <div class="l8-showcase-card">
          <div class="l8-card-head">
            <h3 style="margin:0;display:flex;align-items:center;gap:8px;color:var(--navy);font-size:1.14rem;">
              <span>🎓</span>
              <span>قالب العرض السريع التفاعلي (قصتي.. فكرتي.. إنجازي!)</span>
            </h3>
            <span class="pill ${isAlreadyGraduated ? 'pill-mint' : 'pill-yellow'}">
              ${isAlreadyGraduated ? '🏅 تم استلام وسام التخرج!' : 'جاهز للعرض والتخرج'}
            </span>
          </div>
          <p style="font-size:0.9rem;color:var(--text-muted);margin:6px 0 16px;">
            املأ بطاقة عرض قصتك النهائية قبل استلام وسام الخبير المستكشف:
          </p>

          <div class="l8-showcase-fields">
            ${fields
              .map((f) => {
                const val = bookState.showcase[f.id] || '';
                return `
                  <div class="l8-field-group">
                    <label class="l8-field-label" for="l8-sc-${f.id}">${f.label}</label>
                    ${
                      f.isTextarea
                        ? `<textarea
                             id="l8-sc-${f.id}"
                             class="l8-textarea"
                             rows="3"
                             data-l8-showcase="${f.id}"
                             placeholder="${escapeHtml(f.placeholder)}"
                           >${escapeHtml(val)}</textarea>`
                        : `<input
                             type="text"
                             id="l8-sc-${f.id}"
                             class="l8-text-input"
                             data-l8-showcase="${f.id}"
                             value="${escapeHtml(val)}"
                             placeholder="${escapeHtml(f.placeholder)}"
                           />`
                    }
                  </div>
                `;
              })
              .join('')}
          </div>

          <div class="l8-graduation-banner">
            ${currentScreen.graduationBanner}
          </div>

          <div class="l8-graduate-btn-wrap">
            <button type="button" class="btn btn-yellow btn-lg l8-graduate-cta" id="l8-graduate-btn">
              <span>🏅 إتمام الكورس واستلام وسام الخبير المستكشف</span>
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
                   <div style="font-size:0.8rem;color:#CBD5E1;">الدرس ${lesson.id}: ${lesson.titleAr} — ${currentScreen.islandName}</div>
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
          <p>جهّز قصتك، نفّذها بذكاء، راجعها بعين المخرج، واحتفل بتخرجك في جزيرة الأبطال والتخرج!</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <span class="pill pill-yellow">🏝️ ${currentScreen.islandName}</span>
          <span class="pill pill-mint">🏅 ${currentScreen.badgeName}</span>
        </div>
      </div>

      <div class="lesson-tabs-strip">${tabsHtml}</div>

      <div class="l8-interactive-shell">
        <div class="l8-goal-banner">
          <span class="l8-goal-icon"><i data-lucide="award"></i></span>
          <div>
            <strong>هدف الدرس الثامن (التخرج):</strong>
            <span>${lesson.goalAr}</span>
          </div>
        </div>

        <div class="l1-screen-tabs">${screenTabsHtml}</div>

        <div class="l5-progress-bar-wrap">
          <div class="l5-progress-meta">
            <span>تقدمك في الدرس الثامن: ${lesson.titleAr}</span>
            <strong>صفحة ${screenNum} من 4 (${progressPct}%)</strong>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${progressPct}%;"></div>
          </div>
        </div>

        <div class="l1-page-card l8-wide-page-card">
          ${screenContentHtml}
        </div>

        <div class="l1-nav-footer">
          <button type="button" class="btn btn-outline btn-lg" id="l8-prev-screen" ${screenNum <= 1 ? 'disabled' : ''}>
            <i data-lucide="arrow-right"></i>
            <span>الصفحة السابقة</span>
          </button>
          <span class="pill pill-yellow">صفحة ${screenNum} من 4</span>
          ${
            screenNum < 4
              ? `<button type="button" class="btn btn-primary btn-lg" id="l8-next-screen">
                   <span>الصفحة التالية</span>
                   <i data-lucide="arrow-left"></i>
                 </button>`
              : `<button type="button" class="btn btn-mint btn-lg" id="l8-restart-screens">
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

    document.querySelectorAll('[data-l8-screen]').forEach((btn) => {
      btn.addEventListener('click', () => {
        uiState.l8Screen = Number(btn.dataset.l8Screen);
        renderApp();
      });
    });

    const prevBtn = document.getElementById('l8-prev-screen');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (uiState.l8Screen > 1) {
          uiState.l8Screen -= 1;
          renderApp();
        }
      });
    }

    const nextBtn = document.getElementById('l8-next-screen');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (uiState.l8Screen < 4) {
          uiState.l8Screen += 1;
          renderApp();
        }
      });
    }

    const restartBtn = document.getElementById('l8-restart-screens');
    if (restartBtn) {
      restartBtn.addEventListener('click', () => {
        uiState.l8Screen = 1;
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
            <img src="${escapeHtml(src)}" alt="${escapeHtml(title || '')}" style="width:100%;max-height:86vh;object-fit:contain;border-radius:16px;border:1.5px solid var(--border);background:#F8FAFC;" />
          </div>
        `,
        true
      );
      const closeBtn = document.getElementById('modal-close-btn');
      if (closeBtn) closeBtn.addEventListener('click', closeModal);
    };

    mainContent.querySelectorAll('[data-l8-zoom-btn]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openZoomModal(btn.dataset.l8ZoomBtn, btn.dataset.l8ZoomTitle);
      });
    });

    mainContent.querySelectorAll('[data-l8-zoom-img]').forEach((imgEl) => {
      imgEl.addEventListener('click', () => {
        openZoomModal(imgEl.dataset.l8ZoomImg, imgEl.dataset.l8ZoomTitle);
      });
    });

    // Screen 1 bindings
    if (screenNum === 1) {
      mainContent.querySelectorAll('[data-l8-prep-id]').forEach((chk) => {
        chk.addEventListener('change', () => {
          bookState.prepChecks[chk.dataset.l8PrepId] = chk.checked;
          saveBookState(state, bookState);
          renderApp();
        });
      });

      const ideaInput = document.getElementById('l8-p1-idea-input');
      if (ideaInput) {
        ideaInput.addEventListener('input', () => {
          bookState.shortIdea = ideaInput.value;
          saveBookState(state, bookState);
        });
      }
    }

    // Screen 2 bindings
    if (screenNum === 2) {
      mainContent.querySelectorAll('[data-l8-exec-match]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const rowId = Number(btn.dataset.l8ExecMatch);
          if (!bookState.execRows[rowId]) bookState.execRows[rowId] = { heroMatch: 'yes', done: false };
          bookState.execRows[rowId].heroMatch = btn.dataset.l8MatchVal;
          saveBookState(state, bookState);
          renderApp();
        });
      });

      mainContent.querySelectorAll('[data-l8-exec-done]').forEach((chk) => {
        chk.addEventListener('change', () => {
          const rowId = Number(chk.dataset.l8ExecDone);
          if (!bookState.execRows[rowId]) bookState.execRows[rowId] = { heroMatch: 'yes', done: false };
          bookState.execRows[rowId].done = chk.checked;
          saveBookState(state, bookState);
          renderApp();
        });
      });
    }

    // Screen 3 bindings
    if (screenNum === 3) {
      mainContent.querySelectorAll('[data-l8-det-id]').forEach((chk) => {
        chk.addEventListener('change', () => {
          bookState.detectiveChecks[chk.dataset.l8DetId] = chk.checked;
          saveBookState(state, bookState);
          const totalDone = (currentScreen.detectiveCards || []).filter((c) => bookState.detectiveChecks[c.id]).length;
          if (totalDone === 4) {
            showToast('أحسنت يا محقق التميّز! قصتك جاهزة لمهرجان الأبطال 🎓');
          }
          renderApp();
        });
      });
    }

    // Screen 4 bindings + Graduation Action
    if (screenNum === 4) {
      mainContent.querySelectorAll('[data-l8-showcase]').forEach((el) => {
        el.addEventListener('input', () => {
          bookState.showcase[el.dataset.l8Showcase] = el.value;
          saveBookState(state, bookState);
        });
      });

      const graduateBtn = document.getElementById('l8-graduate-btn');
      if (graduateBtn) {
        graduateBtn.addEventListener('click', async () => {
          const sc = bookState.showcase || {};
          const summaryTitle = String(sc.storyTitle || bookState.shortIdea || 'مشروع قصة المستكشف الرقمي').trim();
          const summaryBody = [
            sc.storyTitle ? `اسم القصة: ${sc.storyTitle}` : '',
            sc.heroName ? `البطل: ${sc.heroName}` : '',
            sc.problemSolved ? `المشكلة: ${sc.problemSolved}` : '',
            sc.favoritePart ? `أكثر ما استمتعت به: ${sc.favoritePart}` : '',
            sc.courseSkill ? `المهارة المستخدمة: ${sc.courseSkill}` : ''
          ]
            .filter(Boolean)
            .join(' | ') || 'قصة مصورة إبداعية من 5 صفحات باستخدام الذكاء الاصطناعي بمسؤولية وأمان.';
          const reflectionText = String(sc.futureReflection || 'استخدام الذكاء الاصطناعي بإبداع وأمان ومسؤولية.').trim();

          bookState.completedCourse = true;
          saveBookState(state, bookState);

          if (isInstructor) {
            launchConfetti();
            openModal(`
              <div style="text-align:center;">
                <div style="font-size:3.6rem;margin-bottom:8px;">🎓🏅</div>
                <span class="pill pill-yellow" style="margin-bottom:10px;">${currentScreen.islandName}</span>
                <h2 style="font-size:1.5rem;font-weight:900;margin-bottom:6px;">معاينة التخرج: أنت الآن صانع محتوى رقمي مسؤول!</h2>
                <p style="color:var(--text-muted);margin-bottom:16px;">
                  عند ضغط الطالب على هذا الزر، يحصل على <strong>وسام الخبير المستكشف (وسام التخرج النهائي)</strong> وتُفتح له <strong>شهادة التخرج الرسمية</strong> جاهزة للطباعة!
                </p>
                <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
                  <button type="button" class="btn btn-primary" id="l8-modal-go-inst">إدارة السيشن 8 للطلاب</button>
                  <button type="button" class="btn btn-outline" id="modal-close-btn">متابعة</button>
                </div>
              </div>
            `);
            const cBtn = document.getElementById('modal-close-btn');
            if (cBtn) cBtn.addEventListener('click', closeModal);
            const iBtn = document.getElementById('l8-modal-go-inst');
            if (iBtn) {
              iBtn.addEventListener('click', () => {
                closeModal();
                state.instructorSettings.zoomTeachingMode = false;
                setView('inst-lessons');
              });
            }
            return;
          }

          if (!DATA.isLessonUnlocked(8, progress)) {
            launchConfetti();
            showToast('أحسنت يا صانع القصص! تم حفظ عرضك، وسيُفعّل لك وسام التخرج فور فتح الحصة الثامنة من مدربك 🎓', 'warning');
            return;
          }

          const alreadyCompletedLevels = (progress.completedMissions && progress.completedMissions[8]) || [];
          const missingLevels = lesson.missions.filter((m) => !alreadyCompletedLevels.includes(m.level));
          const addedStars = missingLevels.reduce((acc, m) => acc + (m.xp || 0), 0);
          const nextXP = (progress.xp || 0) + addedStars;
          const lvInfo = DATA.getExplorerLevelInfo(nextXP);
          const nextBadges = Array.isArray(progress.earnedBadges) ? [...progress.earnedBadges] : [];
          if (!nextBadges.includes('badge-8')) nextBadges.push('badge-8');
          const sess8Row = (progress.sessionsByNum && progress.sessionsByNum[8]) || {};

          const gradDate = progress.graduationDate || new Date().toISOString().split('T')[0];
          const certId = progress.certificateId || `TMYZ-DE-2026-${Math.floor(1000 + Math.random() * 9000)}`;

          try {
            setGlobalLoading(true, 'جاري توثيق تخرجك وإصدار وسام الخبير المستكشف...');
            await saveShortSubmissionToDB(
              progress,
              lesson,
              { level: 0, type: 'home_mission', title: 'قالب العرض السريع — مهرجان التخرج' },
              `${summaryBody} | التأمل المستقبلي: ${reflectionText}`
            );
            await DB.updateStudentSession(state.currentUser.id, 8, {
              status: 'completed',
              completed_levels: lesson.missions.map((m) => m.level),
              earned_xp: (sess8Row.earned_xp || 0) + addedStars
            });
            await DB.updateProfileFields(state.currentUser.id, {
              xp: nextXP,
              current_level: lvInfo.current.level,
              earned_badges: nextBadges,
              graduation_date: gradDate,
              certificate_id: certId,
              final_project: {
                title: summaryTitle,
                summary: summaryBody,
                reflection: reflectionText
              }
            });

            const freshBundle = await DB.fetchStudentBundle(state.currentUser.id);
            state.students[state.currentUser.id] = freshBundle;
          } catch (err) {
            showToast(DB.translateError(err, 'تعذر حفظ التخرج في السحابة، تم الحفظ محلياً.'), 'error');
            return;
          } finally {
            setGlobalLoading(false);
          }

          launchConfetti();
          showToast(
            addedStars > 0
              ? `ألف مبروك التخرج! كسبت +${addedStars} نجمة ⭐ وأصبحت صانع محتوى رقمي مسؤول! 🎓`
              : 'ألف مبروك التخرج! أنت الآن صانع محتوى رقمي مسؤول! 🎓'
          );

          openModal(`
            <div style="text-align:center;">
              <div style="font-size:3.8rem;margin-bottom:6px;">🎓🏅</div>
              <span class="pill pill-yellow" style="margin-bottom:10px;">ألف مبروك التخرج من ${currentScreen.islandName}!</span>
              <h2 style="font-size:1.55rem;font-weight:900;margin-bottom:6px;">أنت الآن صانع محتوى رقمي مسؤول! 🎉</h2>
              <p style="color:var(--purple);font-weight:800;margin-bottom:10px;">استلمت: وسام الخبير المستكشف (وسام التخرج النهائي)</p>
              <p style="color:var(--text-muted);font-size:0.95rem;margin-bottom:18px;">
                قادر تبدع، تفكر، تتحقق، وتحمي نفسك وغيرك! شهادة الخبير المستكشف الخاصة بك جاهزة الآن للعرض والطباعة.
              </p>
              <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
                <button type="button" class="btn btn-yellow" id="l8-open-certificate-btn">عرض وطباعة شهادة التخرج 🎓</button>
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
          const gradViewBtn = document.getElementById('l8-open-certificate-btn');
          if (gradViewBtn) {
            gradViewBtn.addEventListener('click', () => {
              closeModal();
              setView('graduation');
            });
          }
        });
      }
    }
  }

  return { render };
})();
