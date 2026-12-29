/* ==========================================================================
   TAMAYYUZ | التميّز — Lesson 6 Interactive 4-Screen Book, Storyboard & Assessment
   ("نحوّل الفكرة لمشروع!")
   ========================================================================== */

window.TAMAYYUZ_LESSON6 = (() => {
  const STORYBOARD_STORAGE_PREFIX = 'tamayyuz_l6_storyboard_';

  function getLocalDraftKey(state) {
    const uid = state && state.currentUser && state.currentUser.id ? state.currentUser.id : 'guest';
    return `${STORYBOARD_STORAGE_PREFIX}${uid}`;
  }

  function createEmptyStoryboardRows(screen) {
    return (screen.storyboardRows || []).map((r) => ({
      id: r.id,
      pageLabel: r.label,
      whatHappens: '',
      settingAction: '',
      heroAppears: 'نعم'
    }));
  }

  function loadLocalStoryboardDraft(state, screen) {
    try {
      const raw = window.localStorage.getItem(getLocalDraftKey(state));
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length === 5) {
        return parsed.map((item, idx) => ({
          id: idx + 1,
          pageLabel: (screen.storyboardRows[idx] && screen.storyboardRows[idx].label) || item.pageLabel || `${idx + 1}`,
          whatHappens: String(item.whatHappens || ''),
          settingAction: String(item.settingAction || ''),
          heroAppears: item.heroAppears === 'لا' ? 'لا' : 'نعم'
        }));
      }
    } catch (_) {
      // Ignore storage parsing errors
    }
    return null;
  }

  function persistLocalStoryboardDraft(state, rows) {
    try {
      window.localStorage.setItem(getLocalDraftKey(state), JSON.stringify(rows));
    } catch (_) {
      // Ignore storage quota errors
    }
  }

  function renderPosterCard(screenObj, escapeHtml) {
    return `
      <div class="l6-book-image-card">
        <div class="l2-poster-toolbar">
          <span class="pill pill-pink">
            <i data-lucide="book-open"></i>
            <span>صفحة ${screenObj.id} من 4 — الكتاب التفاعلي</span>
          </span>
          <button
            type="button"
            class="btn btn-sm btn-outline l6-zoom-btn"
            data-l6-zoom-btn="${escapeHtml(screenObj.imagePath)}"
            data-l6-zoom-title="${escapeHtml(screenObj.mainTitle)}"
          >
            <i data-lucide="zoom-in"></i>
            <span>تكبير / ملء الشاشة</span>
          </button>
        </div>
        <img
          src="${escapeHtml(screenObj.imagePath)}"
          alt="${escapeHtml(screenObj.imageAlt || screenObj.mainTitle)}"
          class="l6-book-poster-img"
          data-l6-zoom-img="${escapeHtml(screenObj.imagePath)}"
          data-l6-zoom-title="${escapeHtml(screenObj.mainTitle)}"
          title="اضغط لتكبير الصفحة"
          loading="eager"
        />
      </div>
    `;
  }

  function renderUnderstoodBar(screenNum, uiState) {
    const done = Boolean(uiState.l6Understood && uiState.l6Understood[screenNum]);
    return `
      <div class="l5-understood-row">
        <button type="button" class="btn btn-sm ${done ? 'btn-mint' : 'btn-outline'}" id="l6-understood-btn">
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
          <span>🎬 ${screen.missionName}</span>
        </div>
        <div class="l3-badge-banner">
          <span>🏅 الوسام:</span>
          <strong>${screen.badgeName}</strong>
        </div>
      </div>
    `;
  }

  function buildFixedCharacterText(progress) {
    const savedHero = progress && progress.savedIdea && progress.savedIdea.lesson5Hero
      ? progress.savedIdea.lesson5Hero
      : null;

    if (savedHero && savedHero.name) {
      return {
        isFromLesson5: true,
        heroName: savedHero.name,
        text: `${savedHero.name} (${savedHero.look})، صفته المميزة: ${savedHero.trait}، بأسلوب فني: ${savedHero.artStyle}.`
      };
    }

    return {
      isFromLesson5: false,
      heroName: 'كوكو (مثال جاهز)',
      text: 'كوكو، قرد صغير بني يرتدي قبعة مستكشف صفراء وشنطة ظهر زرقاء، بأسلوب كرتون ثلاثي الأبعاد.'
    };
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

    const screens = lesson.book.screens;
    const screenNum = Math.min(4, Math.max(1, uiState.l6Screen || 1));
    const currentScreen = screens[screenNum - 1];
    const progressPct = Math.round((screenNum / 4) * 100);
    const page4Screen = screens[3];

    // Hydrate Storyboard draft from DB -> localStorage -> empty
    const savedStoryboard = progress.savedIdea && Array.isArray(progress.savedIdea.lesson6Storyboard)
      ? progress.savedIdea.lesson6Storyboard
      : null;

    if (!Array.isArray(uiState.l6StoryboardRows) || uiState.l6StoryboardRows.length !== 5) {
      const localDraft = loadLocalStoryboardDraft(state, page4Screen);
      if (savedStoryboard && savedStoryboard.length === 5) {
        uiState.l6StoryboardRows = savedStoryboard.map((row, idx) => ({
          id: idx + 1,
          pageLabel: (page4Screen.storyboardRows[idx] && page4Screen.storyboardRows[idx].label) || row.pageLabel,
          whatHappens: String(row.whatHappens || ''),
          settingAction: String(row.settingAction || ''),
          heroAppears: row.heroAppears === 'لا' ? 'لا' : 'نعم'
        }));
      } else if (localDraft) {
        uiState.l6StoryboardRows = localDraft;
      } else {
        uiState.l6StoryboardRows = createEmptyStoryboardRows(page4Screen);
      }
    }

    // Hydrate Lesson 6 quiz status from completedMissions if student already solved any in مهامي
    if (!uiState.l6QuizSolved) uiState.l6QuizSolved = {};
    if (!uiState.l6QuizSelected) uiState.l6QuizSelected = {};
    if (!uiState.l6QuizFeedback) uiState.l6QuizFeedback = {};
    const doneLevels = (progress.completedMissions && progress.completedMissions[6]) || [];
    lesson.missions.forEach((m) => {
      if (doneLevels.includes(m.level) && !uiState.l6QuizSolved[m.level]) {
        uiState.l6QuizSolved[m.level] = true;
        uiState.l6QuizSelected[m.level] = m.correctIndex;
        uiState.l6QuizFeedback[m.level] = { ok: true, message: m.explanation };
      }
    });

    const screenTabsHtml = screens
      .map(
        (s) => `
          <button type="button" class="l1-screen-tab ${s.id === screenNum ? 'active' : ''}" data-l6-screen="${s.id}">
            ${s.tabTitle}
          </button>
        `
      )
      .join('');

    let screenContentHtml = '';

    if (screenNum === 1) {
      screenContentHtml = `
        <div style="text-align:center;">
          <div class="l1-poster-title">${currentScreen.mainTitle}</div><br>
          <span class="l1-pill-subtitle">${currentScreen.subtitle}</span>
        </div>

        ${renderPosterCard(currentScreen, escapeHtml)}

        <!-- Quick Comparison Cards: Random vs Planning -->
        <div class="l4-compare-grid">
          ${currentScreen.comparisonCards
            .map(
              (c) => `
                <div class="l4-compare-card ${c.color}">
                  <div class="l4-compare-head">${c.icon} ${c.title}</div>
                  <p style="margin-top:8px;">${c.desc}</p>
                </div>
              `
            )
            .join('')}
        </div>

        <!-- Quick Planning Riddle -->
        <div class="class-question-box">
          <div style="flex:1;">
            <strong style="display:block;font-size:1rem;color:var(--navy);margin-bottom:4px;">${currentScreen.riddle.heading}</strong>
            ${
              uiState.l6RiddleOpen
                ? `<div style="margin-top:8px;background:#FFFFFF;padding:10px 14px;border-radius:12px;border:1px solid #F9A8D4;color:#9D174D;font-weight:800;">
                     ✨ ${currentScreen.riddle.answer}
                   </div>`
                : ''
            }
          </div>
          <button type="button" class="btn btn-sm btn-primary" id="l6-riddle-btn">
            <i data-lucide="lightbulb"></i>
            <span>${uiState.l6RiddleOpen ? 'إخفاء الإجابة' : currentScreen.riddle.buttonText}</span>
          </button>
        </div>

        ${renderUnderstoodBar(screenNum, uiState)}
        ${renderMetaFooter(currentScreen)}
      `;
    } else if (screenNum === 2) {
      const charInfo = buildFixedCharacterText(progress);
      screenContentHtml = `
        <div style="text-align:center;">
          <div class="l1-poster-title">${currentScreen.mainTitle}</div><br>
          <span class="l1-pill-subtitle">${currentScreen.subtitle}</span>
        </div>

        ${renderPosterCard(currentScreen, escapeHtml)}

        <!-- 5-Page Storyboard Interactive Strip -->
        <div class="l6-storyboard-strip-wrap">
          <h4 class="l6-strip-heading">
            <i data-lucide="map"></i>
            <span>خريطة الـ 5 صفحات بالترتيب</span>
          </h4>
          <div class="l6-storyboard-strip">
            ${currentScreen.storyPages
              .map(
                (pg, idx) => `
                  <div class="l6-story-step-card ${pg.color}">
                    <div class="l6-story-step-icon">${pg.icon}</div>
                    <strong>${pg.title}</strong>
                    <p>${pg.question}</p>
                  </div>
                  ${idx < currentScreen.storyPages.length - 1 ? `<div class="ipo-flow-arrow">←</div>` : ''}
                `
              )
              .join('')}
          </div>
        </div>

        <!-- Think Prompt linking Lesson 5 Hero -->
        <div class="l2-quick-challenge">
          <strong style="font-size:1rem;color:var(--navy);">${currentScreen.thinkPrompt.heading}: ${currentScreen.thinkPrompt.question}</strong>
          <div style="font-size:0.86rem;color:#6D28D9;font-weight:800;">
            ${
              charInfo.isFromLesson5
                ? `⭐ بطلك المختار من الدرس الخامس: «${escapeHtml(charInfo.heroName)}»`
                : '💡 تلميح: تخيّل بطل قصتك (مثلاً: كوكو القرد المستكشف) وفكّر ما المشكلة التي ستقابله!'
            }
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
            <input type="text" id="l6-p2-think-input" class="discovery-input" style="flex:1;min-width:220px;" placeholder="${escapeHtml(currentScreen.thinkPrompt.placeholder)}" value="${escapeHtml(uiState.l6P2ThinkDraft || '')}" />
            <button type="button" class="btn btn-sm btn-mint" id="l6-p2-think-btn">احفظ الفكرة ✨</button>
          </div>
          ${
            uiState.l6P2ThinkDone
              ? `<div style="background:#ECFDF5;border:1.5px solid #6EE7B7;color:#065F46;padding:10px 14px;border-radius:12px;font-weight:800;">
                   🌟 فكرة رائعة! تذكّر أن المشكلة القوية في الصفحة 2 تجعل القارئ متحمساً ليعرف كيف سيحلها البطل في الصفحات التالية!
                 </div>`
              : ''
          }
        </div>

        ${renderUnderstoodBar(screenNum, uiState)}
        ${renderMetaFooter(currentScreen)}
      `;
    } else if (screenNum === 3) {
      const charInfo = buildFixedCharacterText(progress);
      screenContentHtml = `
        <div style="text-align:center;">
          <div class="l1-poster-title">${currentScreen.mainTitle}</div><br>
          <span class="l1-pill-subtitle">${currentScreen.subtitle}</span>
        </div>

        ${renderPosterCard(currentScreen, escapeHtml)}

        <!-- 3 Character Consistency Rules -->
        <div class="l2-life-grid">
          ${currentScreen.consistencySteps
            .map(
              (st) => `
                <div class="l2-life-card ${st.color}">
                  <div class="l2-life-icon">${st.icon}</div>
                  <h4>${st.title}</h4>
                  <p style="font-size:0.94rem;color:var(--navy);line-height:1.75;">${st.desc}</p>
                </div>
              `
            )
            .join('')}
        </div>

        <!-- Pro Tip Box -->
        <div class="l2-tip-banner">
          <strong>سر المحترفين ⭐</strong>
          <span>${currentScreen.proTip.replace('⭐ سر المحترفين: ', '')}</span>
        </div>

        <!-- Interactive Fixed Character Description Card -->
        <div class="l6-consistency-helper">
          <div class="card-title-row" style="margin-bottom:8px;">
            <h4 style="margin:0;color:var(--navy);font-weight:900;display:flex;align-items:center;gap:8px;">
              <i data-lucide="user-check"></i>
              <span>الوصف الثابت لبطل قصتك (${escapeHtml(charInfo.heroName)})</span>
            </h4>
            <span class="pill ${charInfo.isFromLesson5 ? 'pill-mint' : 'pill-yellow'}">
              ${charInfo.isFromLesson5 ? 'تم جلبه من الدرس الخامس ✓' : 'مثال استرشادي'}
            </span>
          </div>
          <p class="l6-fixed-char-box" id="l6-fixed-char-text">${escapeHtml(charInfo.text)}</p>
          <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
            <button type="button" class="btn btn-sm btn-primary" id="l6-copy-fixed-char-btn">
              <i data-lucide="copy"></i>
              <span>نسخ الوصف الثابت لتكراره في صفحات القصة</span>
            </button>
          </div>
        </div>

        ${renderUnderstoodBar(screenNum, uiState)}
        ${renderMetaFooter(currentScreen)}
      `;
    } else {
      const isStoryboardSaved = Boolean(savedStoryboard);
      const allFourSolved = lesson.missions.every((m) => Boolean(uiState.l6QuizSolved[m.level]));
      const hasBadge6 = (progress.earnedBadges || []).includes('badge-6');
      const isLesson7Open = DATA.isLessonUnlocked(7, progress);

      screenContentHtml = `
        <div style="text-align:center;">
          <div class="l1-poster-title">${currentScreen.mainTitle}</div><br>
          <span class="l1-pill-subtitle">${currentScreen.subtitle}</span>
        </div>

        ${renderPosterCard(currentScreen, escapeHtml)}

        <!-- Yellow Safety Warning Banner -->
        <div class="l3-safety-banner" role="note">
          <i data-lucide="alert-triangle" style="flex-shrink:0;"></i>
          <span>${currentScreen.safetyWarning}</span>
        </div>

        <!-- Interactive Storyboard Table (4 columns x 5 rows) -->
        <div class="l6-storyboard-table-card">
          <div class="card-title-row" style="margin-bottom:8px;">
            <h3 class="card-title" style="margin:0;">
              <i data-lucide="table"></i>
              <span>مخطط قصتي (مهمة البيت) — جدول الـ 5 صفحات</span>
            </h3>
            <span class="pill ${isStoryboardSaved ? 'pill-mint' : 'pill-yellow'}">
              ${isStoryboardSaved ? 'محفوظ في ملفك ✓' : `+${currentScreen.homeXp} نجمة عند الحفظ`}
            </span>
          </div>
          <p style="font-size:0.92rem;font-weight:700;color:var(--text-muted);margin-bottom:12px;">
            بمشاركة بابا أو ماما، رتّب أحداث قصتك في الجدول التفاعلي التالي لتكون جاهزة لمشروع التخرج في الدرس الثامن:
          </p>

          <div class="l6-table-responsive">
            <table class="l6-storyboard-table">
              <thead>
                <tr>
                  <th>الصفحة</th>
                  <th>ماذا يحدث؟</th>
                  <th>المكان والحركة</th>
                  <th>هل يظهر البطل؟</th>
                </tr>
              </thead>
              <tbody>
                ${uiState.l6StoryboardRows
                  .map(
                    (row, idx) => `
                      <tr>
                        <td class="l6-page-col">${row.pageLabel}</td>
                        <td>
                          <input
                            type="text"
                            class="discovery-input l6-sb-input"
                            data-l6-sb-idx="${idx}"
                            data-l6-sb-field="whatHappens"
                            placeholder="${idx === 0 ? 'مثال: يظهر البطل في غابته السعيدة' : 'اكتب الحدث باختصار...'}"
                            value="${escapeHtml(row.whatHappens)}"
                          />
                        </td>
                        <td>
                          <input
                            type="text"
                            class="discovery-input l6-sb-input"
                            data-l6-sb-idx="${idx}"
                            data-l6-sb-field="settingAction"
                            placeholder="${idx === 0 ? 'مثال: يمشي بين الأشجار المضيئة' : 'أين وماذا يفعل؟'}"
                            value="${escapeHtml(row.settingAction)}"
                          />
                        </td>
                        <td>
                          <div class="l6-hero-toggle-group" role="group" aria-label="هل يظهر البطل في ${row.pageLabel}">
                            <button
                              type="button"
                              class="l6-hero-choice ${row.heroAppears === 'نعم' ? 'active-yes' : ''}"
                              data-l6-sb-idx="${idx}"
                              data-l6-hero-val="نعم"
                            >نعم</button>
                            <button
                              type="button"
                              class="l6-hero-choice ${row.heroAppears === 'لا' ? 'active-no' : ''}"
                              data-l6-sb-idx="${idx}"
                              data-l6-hero-val="لا"
                            >لا</button>
                          </div>
                        </td>
                      </tr>
                    `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>

          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:14px;">
            <button type="button" class="btn btn-primary" id="l6-save-storyboard-btn">
              <i data-lucide="save"></i>
              <span>${isStoryboardSaved ? '💾 تحديث مخطط قصتي' : '💾 حفظ مخطط قصتي (مهمة البيت)'}</span>
            </button>
          </div>
        </div>

        <!-- Interactive Assessment: 4 Multiple-Choice Questions -->
        <div class="l6-quiz-section" id="l6-quiz-section">
          <div class="card-title-row" style="margin-bottom:10px;">
            <h3 class="card-title" style="margin:0;">
              <i data-lucide="help-circle"></i>
              <span>تقييم ومراجعة الدرس السادس (4 أسئلة)</span>
            </h3>
            <span class="pill ${allFourSolved ? 'pill-mint' : 'pill-pink'}">
              ${Object.values(uiState.l6QuizSolved).filter(Boolean).length} / 4 مكتمل
            </span>
          </div>
          <p style="font-size:0.92rem;font-weight:700;color:var(--text-muted);margin-bottom:14px;">
            اختبر فهمك لأسرار التخطيط ومخطط القصة وثبات الشخصية — لا يوجد خصم للنجوم عند المحاولة!
          </p>

          <div class="l6-quiz-list">
            ${lesson.missions
              .map((q, qIdx) => {
                const selectedIdx = uiState.l6QuizSelected[q.level];
                const solved = Boolean(uiState.l6QuizSolved[q.level]);
                const fb = uiState.l6QuizFeedback[q.level];
                const icons = ['compass', 'layout-grid', 'sparkles', 'list-ordered'];
                return `
                  <div class="l6-quiz-card ${solved ? 'is-solved' : ''}" id="l6-q-card-${q.level}">
                    <div class="l6-quiz-q-head">
                      <span class="l6-q-icon"><i data-lucide="${icons[qIdx] || 'star'}"></i></span>
                      <strong>سؤال ${q.level}: ${q.prompt}</strong>
                    </div>

                    <div class="l6-quiz-options">
                      ${q.options
                        .map((opt, optIdx) => {
                          const isSelected = selectedIdx === optIdx;
                          const isRight = solved && optIdx === q.correctIndex;
                          return `
                            <button
                              type="button"
                              class="l6-quiz-opt-btn ${isSelected ? 'selected' : ''} ${isRight ? 'correct' : ''}"
                              data-l6-q="${q.level}"
                              data-l6-opt="${optIdx}"
                            >
                              <span class="option-letter">${['أ', 'ب', 'ج'][optIdx] || optIdx + 1}</span>
                              <span>${opt}</span>
                            </button>
                          `;
                        })
                        .join('')}
                    </div>

                    <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:10px;">
                      <button type="button" class="btn btn-sm btn-primary" data-l6-check="${q.level}">
                        <i data-lucide="check-circle"></i>
                        <span>تحقق من الإجابة</span>
                      </button>
                      ${solved ? `<span class="pill pill-mint">تمت الإجابة بنجاح ✓ (+${q.xp} نجمة)</span>` : ''}
                    </div>

                    ${
                      fb
                        ? `<div class="l6-quiz-feedback ${fb.ok ? 'ok' : 'retry'}">
                             ${fb.ok ? '🎉 ' : '💡 '} ${fb.message}
                           </div>`
                        : ''
                    }
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>

        ${renderUnderstoodBar(screenNum, uiState)}

        <!-- End-of-Lesson Badge Claim & Unlock Island 7 Button -->
        <div class="l5-final-cta-wrap">
          <button type="button" class="btn btn-yellow btn-lg l5-final-cta-btn" id="l6-claim-badge-btn">
            <i data-lucide="award"></i>
            <span>
              ${
                hasBadge6 && isLesson7Open
                  ? '🏅 تم استلام وسام: مهندس القصص الرقمية وفتح الجزيرة السابعة ✓'
                  : '🏅 استلام وسام: مهندس القصص الرقمية وفتح الجزيرة السابعة'
              }
            </span>
          </button>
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
                   <div style="font-size:0.8rem;color:#CBD5E1;">الدرس 6: ${lesson.titleAr} — ${currentScreen.tabTitle}</div>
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
          <p>حوّل فكرتك لمخطط قصة من 5 صفحات وحافظ على ثبات بطلك في كل المشاهد.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <span class="pill pill-pink">🏝️ ${currentScreen.islandName}</span>
          <span class="pill pill-yellow">🏅 ${currentScreen.badgeName}</span>
        </div>
      </div>

      <div class="lesson-tabs-strip">${tabsHtml}</div>

      <div class="l1-interactive-shell">
        <!-- Lesson 6 Learning Goal Banner -->
        <div class="l6-goal-banner">
          <span class="l6-goal-icon"><i data-lucide="target"></i></span>
          <div>
            <strong>هدف الحصة السادسة:</strong>
            <span>${lesson.goalAr}</span>
          </div>
        </div>

        <div class="l1-screen-tabs">${screenTabsHtml}</div>

        <!-- Visual Page Progress Indicator -->
        <div class="l5-progress-bar-wrap">
          <div class="l5-progress-meta">
            <span>تقدمك في الدرس السادس: ${lesson.titleAr}</span>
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
          <button type="button" class="btn btn-outline" id="l6-prev-screen" ${screenNum <= 1 ? 'disabled' : ''}>
            <i data-lucide="arrow-right"></i>
            <span>الصفحة السابقة</span>
          </button>
          <span class="pill pill-blue">صفحة ${screenNum} من 4</span>
          ${
            screenNum < 4
              ? `<button type="button" class="btn btn-primary" id="l6-next-screen">
                   <span>الصفحة التالية</span>
                   <i data-lucide="arrow-left"></i>
                 </button>`
              : `<button type="button" class="btn btn-mint" id="l6-restart-screens">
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

    document.querySelectorAll('[data-l6-screen]').forEach((btn) => {
      btn.addEventListener('click', () => {
        uiState.l6Screen = Number(btn.dataset.l6Screen);
        renderApp();
      });
    });

    const prevBtn = document.getElementById('l6-prev-screen');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (uiState.l6Screen > 1) {
          uiState.l6Screen -= 1;
          renderApp();
        }
      });
    }

    const nextBtn = document.getElementById('l6-next-screen');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (uiState.l6Screen < 4) {
          uiState.l6Screen += 1;
          renderApp();
        }
      });
    }

    const restartBtn = document.getElementById('l6-restart-screens');
    if (restartBtn) {
      restartBtn.addEventListener('click', () => {
        uiState.l6Screen = 1;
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

    mainContent.querySelectorAll('[data-l6-zoom-img]').forEach((imgEl) => {
      imgEl.addEventListener('click', () => {
        openZoomModal(imgEl.getAttribute('data-l6-zoom-img'), imgEl.getAttribute('data-l6-zoom-title'));
      });
    });

    mainContent.querySelectorAll('[data-l6-zoom-btn]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openZoomModal(btn.getAttribute('data-l6-zoom-btn'), btn.getAttribute('data-l6-zoom-title'));
      });
    });

    const understoodBtn = document.getElementById('l6-understood-btn');
    if (understoodBtn) {
      understoodBtn.addEventListener('click', () => {
        if (!uiState.l6Understood) uiState.l6Understood = {};
        uiState.l6Understood[screenNum] = !uiState.l6Understood[screenNum];
        if (uiState.l6Understood[screenNum]) {
          showToast(`أحسنت! أتممت قراءة الصفحة ${screenNum} ✅`);
        }
        renderApp();
      });
    }

    if (screenNum === 1) {
      const rBtn = document.getElementById('l6-riddle-btn');
      if (rBtn) {
        rBtn.addEventListener('click', () => {
          uiState.l6RiddleOpen = !uiState.l6RiddleOpen;
          renderApp();
        });
      }
    }

    if (screenNum === 2) {
      const p2Inp = document.getElementById('l6-p2-think-input');
      if (p2Inp) {
        p2Inp.addEventListener('input', (e) => {
          uiState.l6P2ThinkDraft = e.target.value;
        });
      }
      const p2Btn = document.getElementById('l6-p2-think-btn');
      if (p2Btn) {
        p2Btn.addEventListener('click', () => {
          uiState.l6P2ThinkDone = true;
          showToast('فكرة ذكية! أضفها في الصف الثاني من مخطط قصتك ✨');
          renderApp();
        });
      }
    }

    if (screenNum === 3) {
      const copyBtn = document.getElementById('l6-copy-fixed-char-btn');
      if (copyBtn) {
        copyBtn.addEventListener('click', async () => {
          const textEl = document.getElementById('l6-fixed-char-text');
          const txt = textEl ? textEl.textContent.trim() : '';
          try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
              await navigator.clipboard.writeText(txt);
            }
            showToast('تم نسخ الوصف الثابت لبطلك! كرره في كل مشهد 📋✨');
          } catch (_) {
            showToast('الوصف الثابت جاهز أمامك — يمكنك تحديده ونسخه بسهولة!');
          }
        });
      }
    }

    if (screenNum === 4) {
      // Storyboard table inputs
      mainContent.querySelectorAll('[data-l6-sb-field]').forEach((inp) => {
        inp.addEventListener('input', (e) => {
          const idx = Number(e.target.dataset.l6SbIdx);
          const field = e.target.dataset.l6SbField;
          if (uiState.l6StoryboardRows[idx]) {
            uiState.l6StoryboardRows[idx][field] = e.target.value;
            persistLocalStoryboardDraft(state, uiState.l6StoryboardRows);
          }
        });
      });

      mainContent.querySelectorAll('[data-l6-hero-val]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.l6SbIdx);
          const val = btn.dataset.l6HeroVal;
          if (uiState.l6StoryboardRows[idx]) {
            uiState.l6StoryboardRows[idx].heroAppears = val;
            persistLocalStoryboardDraft(state, uiState.l6StoryboardRows);
            renderApp();
          }
        });
      });

      const saveSbBtn = document.getElementById('l6-save-storyboard-btn');
      if (saveSbBtn) {
        saveSbBtn.addEventListener('click', async () => {
          const cleanRows = uiState.l6StoryboardRows.map((r) => ({
            id: r.id,
            pageLabel: r.pageLabel,
            whatHappens: (r.whatHappens || '').trim(),
            settingAction: (r.settingAction || '').trim(),
            heroAppears: r.heroAppears === 'لا' ? 'لا' : 'نعم'
          }));

          const incomplete = cleanRows.some((r) => !r.whatHappens || !r.settingAction);
          if (incomplete) {
            showToast('أكمل خانتي "ماذا يحدث؟" و"المكان والحركة" لجميع الصفحات الخمس قبل الحفظ!', 'error');
            return;
          }

          persistLocalStoryboardDraft(state, cleanRows);
          const firstSave = !savedStoryboard;
          const summaryText = cleanRows
            .map((r) => `${r.pageLabel}: ${r.whatHappens} | المكان/الحركة: ${r.settingAction} | ظهور البطل: ${r.heroAppears}`)
            .join(' || ');

          if (!isInstructor) {
            const rewardStars = firstSave ? currentScreen.homeXp : 0;
            const nextXP = (progress.xp || 0) + rewardStars;
            const lvInfo = DATA.getExplorerLevelInfo(nextXP);
            const nextSavedIdea = {
              ...(progress.savedIdea || {}),
              lesson6Storyboard: cleanRows
            };

            try {
              setGlobalLoading(true, 'جاري حفظ مخطط قصتك...');
              await saveShortSubmissionToDB(
                progress,
                lesson,
                { level: 0, title: 'مخطط قصتي (Storyboard) - مهمة البيت', type: 'home_mission' },
                summaryText
              );
              await DB.updateProfileFields(state.currentUser.id, {
                saved_idea: nextSavedIdea,
                xp: nextXP,
                current_level: lvInfo.current.level
              });
              progress.savedIdea = nextSavedIdea;
              progress.xp = nextXP;
              progress.currentLevel = lvInfo.current.level;
              launchConfetti();
              showToast(
                firstSave
                  ? `عمل رائع يا مهندس القصص! تم حفظ مخطط قصتك وكسبت +${rewardStars} نجمة ⭐`
                  : 'تم تحديث مخطط قصتك بنجاح ✓'
              );
            } catch (err) {
              showToast(DB.translateError(err, 'تعذر حفظ مخطط القصة.'), 'error');
              return;
            } finally {
              setGlobalLoading(false);
            }
          } else {
            showToast('معاينة المدرب: تم التحقق من مخطط الـ 5 صفحات وحفظه محلياً!');
          }
          renderApp();
        });
      }

      // 4-Question Interactive Assessment
      mainContent.querySelectorAll('[data-l6-q]').forEach((optBtn) => {
        optBtn.addEventListener('click', () => {
          const qLevel = Number(optBtn.dataset.l6Q);
          const optIdx = Number(optBtn.dataset.l6Opt);
          uiState.l6QuizSelected[qLevel] = optIdx;
          if (uiState.l6QuizFeedback[qLevel] && !uiState.l6QuizFeedback[qLevel].ok) {
            delete uiState.l6QuizFeedback[qLevel];
          }
          renderApp();
        });
      });

      mainContent.querySelectorAll('[data-l6-check]').forEach((checkBtn) => {
        checkBtn.addEventListener('click', () => {
          const qLevel = Number(checkBtn.dataset.l6Check);
          const qObj = lesson.missions.find((m) => m.level === qLevel);
          if (!qObj) return;
          const chosen = uiState.l6QuizSelected[qLevel];
          if (chosen === undefined || chosen === null) {
            uiState.l6QuizFeedback[qLevel] = {
              ok: false,
              message: 'اختر إجابة أولاً ثم اضغط على «تحقق من الإجابة».'
            };
            renderApp();
            return;
          }

          if (chosen === qObj.correctIndex) {
            uiState.l6QuizSolved[qLevel] = true;
            uiState.l6QuizFeedback[qLevel] = {
              ok: true,
              message: qObj.explanation
            };
            showToast(`إجابة صحيحة في السؤال ${qLevel}! 🌟`);
          } else {
            uiState.l6QuizSolved[qLevel] = false;
            uiState.l6QuizFeedback[qLevel] = {
              ok: false,
              message: 'قريب جداً، جرب تاني'
            };
          }
          renderApp();
        });
      });

      // End-of-lesson Badge Claim & Unlock Island 7
      const claimBtn = document.getElementById('l6-claim-badge-btn');
      if (claimBtn) {
        claimBtn.addEventListener('click', async () => {
          const firstUnsolved = lesson.missions.find((m) => !uiState.l6QuizSolved[m.level]);
          if (firstUnsolved) {
            showToast(`أجب على الأسئلة الأربعة أولاً قبل استلام الوسام (تبقى السؤال ${firstUnsolved.level})!`, 'warning');
            const targetCard = document.getElementById(`l6-q-card-${firstUnsolved.level}`);
            if (targetCard) targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
          }

          if (isInstructor) {
            launchConfetti();
            openModal(`
              <div style="text-align:center;">
                <div style="font-size:3.5rem;margin-bottom:8px;">🎬🏅</div>
                <span class="pill pill-pink" style="margin-bottom:8px;">${currentScreen.islandName}</span>
                <h2 style="font-size:1.45rem;font-weight:900;margin-bottom:6px;">معاينة وسام: مهندس القصص الرقمية</h2>
                <p style="color:var(--text-muted);margin-bottom:16px;">
                  عند ضغط الطالب على هذا الزر بعد حل الأسئلة الأربعة بنجاح، يحصل على وسام <strong>مهندس القصص الرقمية</strong> وتُفتح له <strong>الجزيرة السابعة</strong> تلقائياً!
                </p>
                <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
                  <button type="button" class="btn btn-primary" id="l6-modal-go-inst-lessons">إدارة السيشن 6 للطلاب</button>
                  <button type="button" class="btn btn-outline" id="modal-close-btn">متابعة</button>
                </div>
              </div>
            `);
            const cBtn = document.getElementById('modal-close-btn');
            if (cBtn) cBtn.addEventListener('click', closeModal);
            const mBtn = document.getElementById('l6-modal-go-inst-lessons');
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
          if (!DATA.isLessonUnlocked(6, progress)) {
            launchConfetti();
            showToast('أحسنت في حل الأسئلة الأربعة! سيُفعّل لك الوسام والجزيرة السابعة فور فتح الحصة السادسة من مدربك 🌟', 'warning');
            return;
          }

          const alreadyCompletedLevels = (progress.completedMissions && progress.completedMissions[6]) || [];
          const missingLevels = lesson.missions.filter((m) => !alreadyCompletedLevels.includes(m.level));
          const addedStars = missingLevels.reduce((acc, m) => acc + (m.xp || 0), 0);
          const nextXP = (progress.xp || 0) + addedStars;
          const lvInfo = DATA.getExplorerLevelInfo(nextXP);
          const nextBadges = Array.isArray(progress.earnedBadges) ? [...progress.earnedBadges] : [];
          if (!nextBadges.includes('badge-6')) nextBadges.push('badge-6');
          const sess6Row = (progress.sessionsByNum && progress.sessionsByNum[6]) || {};
          const sess7Row = (progress.sessionsByNum && progress.sessionsByNum[7]) || {};

          try {
            setGlobalLoading(true, 'جاري تسجيل الوسام وفتح الجزيرة السابعة...');
            await DB.updateStudentSession(state.currentUser.id, 6, {
              status: 'completed',
              completed_levels: [1, 2, 3, 4],
              earned_xp: (sess6Row.earned_xp || 0) + addedStars
            });
            if (sess7Row.status === 'locked' || !sess7Row.status) {
              await DB.updateStudentSession(state.currentUser.id, 7, {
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
            showToast(DB.translateError(err, 'تعذر تسجيل الوسام وفتح الجزيرة السابعة.'), 'error');
            return;
          } finally {
            setGlobalLoading(false);
          }

          launchConfetti();
          if (addedStars > 0) {
            showToast(`مبروك! كسبت +${addedStars} نجمة ⭐ وحصلت على وسام مهندس القصص الرقمية 🎬`);
          } else {
            showToast('تم فتح الجزيرة السابعة وتأكيد وسام مهندس القصص الرقمية! 🎬');
          }

          openModal(`
            <div style="text-align:center;">
              <div style="font-size:3.6rem;margin-bottom:6px;">🎬🏅</div>
              <span class="pill pill-mint" style="margin-bottom:10px;">تمت مهمة الدرس السادس بنجاح!</span>
              <h2 style="font-size:1.5rem;font-weight:900;margin-bottom:6px;">مبروك يا مهندس القصص الرقمية! 🎉</h2>
              <p style="color:var(--purple);font-weight:800;margin-bottom:10px;">حصلت على وسام: مهندس القصص الرقمية</p>
              <p style="color:var(--text-muted);font-size:0.94rem;margin-bottom:18px;">
                تم تحديث تقدمك وفتح <strong>الجزيرة السابعة (التكنولوجيا والذكاء الاصطناعي بأمان ومسؤولية)</strong> على خريطة المغامرة!
              </p>
              <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
                <button type="button" class="btn btn-primary" id="l6-go-island7-btn">انطلق إلى الجزيرة السابعة 🔐</button>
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
          const g7Btn = document.getElementById('l6-go-island7-btn');
          if (g7Btn) {
            g7Btn.addEventListener('click', () => {
              closeModal();
              state.activeBookLessonId = 7;
              setView('map');
            });
          }
        });
      }
    }
  }

  return { render };
})();
