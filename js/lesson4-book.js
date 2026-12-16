/* ==========================================================================
   TAMAYYUZ | التميّز — Lesson 4 Interactive 4-Screen Book & Fact-Checking Lab
   ("هل نصدق كل اللي بيقوله الذكاء الاصطناعي؟")
   ========================================================================== */

window.TAMAYYUZ_LESSON4 = (() => {
  function svgSunBook() {
    return `
      <svg viewBox="0 0 110 86" width="96" height="76" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="14" y="14" width="82" height="58" rx="10" fill="#FFFFFF" stroke="#10B981" stroke-width="2.5"/>
        <line x1="55" y1="14" x2="55" y2="72" stroke="#A7F3D0" stroke-width="2"/>
        <circle cx="35" cy="40" r="13" fill="#FACC15" stroke="#F59E0B" stroke-width="2"/>
        <line x1="64" y1="30" x2="86" y2="30" stroke="#059669" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="64" y1="42" x2="84" y2="42" stroke="#6EE7B7" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="64" y1="54" x2="80" y2="54" stroke="#6EE7B7" stroke-width="3.5" stroke-linecap="round"/>
      </svg>
    `;
  }

  function svgFlyingGiraffeHallucination() {
    return `
      <svg viewBox="0 0 110 86" width="96" height="76" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <text x="20" y="24" font-size="16" font-weight="900" fill="#EA580C">؟</text>
        <text x="86" y="22" font-size="14" font-weight="900" fill="#EA580C">؟</text>
        <ellipse cx="56" cy="45" rx="34" ry="26" fill="#FFFFFF" stroke="#FB923C" stroke-width="2"/>
        <!-- Silly winged giraffe silhouette -->
        <path d="M40 44 Q28 32 42 36" fill="#E0F2FE" stroke="#38BDF8" stroke-width="2"/>
        <path d="M68 44 Q82 32 68 36" fill="#E0F2FE" stroke="#38BDF8" stroke-width="2"/>
        <rect x="48" y="42" width="16" height="12" rx="5" fill="#F59E0B"/>
        <rect x="59" y="26" width="6" height="20" rx="3" fill="#F59E0B"/>
        <circle cx="64" cy="25" r="5" fill="#FBBF24"/>
      </svg>
    `;
  }

  function renderPosterCard(screenObj, escapeHtml) {
    return `
      <div class="l2-book-image-card" data-l4-zoom-img="${escapeHtml(screenObj.imagePath)}" data-l4-zoom-title="${escapeHtml(screenObj.mainTitle)}" role="button" tabindex="0" title="اضغط لتكبير صفحة الكتاب">
        <div class="l2-poster-toolbar">
          <span class="pill pill-blue">📖 صفحة من الكتاب التفاعلي</span>
          <span class="l2-zoom-pill">🔍 اضغط لتكبير الصورة</span>
        </div>
        <img src="${escapeHtml(screenObj.imagePath)}" alt="${escapeHtml(screenObj.imageAlt || screenObj.mainTitle)}" class="l2-book-poster-img" loading="eager" />
      </div>
    `;
  }

  function renderFooterBar(screen) {
    return `
      <div class="l3-poster-footer">
        <div class="l3-island-tag">
          <span>⭐</span>
          <span>${screen.islandName}</span>
        </div>
        <div class="l3-badge-banner">
          <span>🏅</span>
          <div>
            <small>وسام الحصة:</small>
            <strong>${screen.badgeName}</strong>
          </div>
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

    const screens = lesson.book.screens;
    const screenNum = Math.min(4, Math.max(1, uiState.l4Screen || 1));
    const currentScreen = screens[screenNum - 1];

    // Hydrate Lesson 4 Home Mission from submissions if draft is empty
    const savedHomeSub = (progress.submittedResponses || []).find(
      (s) => s.lessonId === 4 && s.level === 0 && s.type === 'home_mission'
    );
    if (savedHomeSub && uiState.l4HomeMissionDraft.every((d) => !d.question && !d.reply)) {
      const parts = String(savedHomeSub.answerText || '').split('|');
      parts.forEach((p, idx) => {
        if (idx >= 3) return;
        const m = p.trim().match(/^\d+\)\s*(.+?)\s*=>\s*\[(.+?)\]\s*\((.+?)\)$/);
        if (m) {
          uiState.l4HomeMissionDraft[idx] = {
            question: m[1].trim(),
            reply: m[2].trim(),
            verdict: m[3].trim()
          };
        }
      });
    }

    const screenTabsHtml = screens
      .map(
        (s) => `
          <button type="button" class="l1-screen-tab ${s.id === screenNum ? 'active' : ''}" data-l4-screen="${s.id}">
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
          <span class="l1-pill-subtitle">${currentScreen.courseTag}</span>
          <div style="margin-top:10px;">
            <span class="l3-idea-pill">${currentScreen.ideaTitle}</span>
          </div>
        </div>

        <div class="ipo-intro-banner">${currentScreen.intro}</div>

        <!-- Side-by-side Green vs Orange Comparison Cards -->
        <div class="l4-compare-grid">
          ${currentScreen.comparisons
            .map(
              (c) => `
                <div class="l4-compare-card ${c.color}">
                  <div class="l4-compare-head">${c.title}</div>
                  <div class="l4-compare-svg">
                    ${c.id === 'real' ? svgSunBook() : svgFlyingGiraffeHallucination()}
                  </div>
                  <p>${c.desc}</p>
                </div>
              `
            )
            .join('')}
        </div>

        ${renderPosterCard(currentScreen, escapeHtml)}

        <!-- Interactive Mystery Reveal -->
        <div class="class-question-box">
          <div style="flex:1;">
            <strong style="display:block;font-size:1rem;color:var(--navy);margin-bottom:4px;">💡 ${currentScreen.mysteryQuestion}</strong>
            ${
              uiState.l4MysteryOpen
                ? `<div style="margin-top:8px;background:#FFFFFF;padding:10px 14px;border-radius:12px;border:1px solid #FDE047;color:#92400E;font-weight:700;">
                     ✨ ${currentScreen.mysteryReveal}
                   </div>`
                : ''
            }
          </div>
          <button type="button" class="btn btn-sm btn-yellow" id="l4-mystery-btn">
            ${uiState.l4MysteryOpen ? 'إخفاء الحل' : 'اكتشف حل اللغز 💡'}
          </button>
        </div>

        ${renderFooterBar(currentScreen)}
      `;
    } else if (screenNum === 2) {
      const tc = currentScreen.thinkChallenge;
      screenContentHtml = `
        <div style="text-align:center;">
          <div class="l1-poster-title">${currentScreen.mainTitle}</div><br>
          <span class="l1-pill-subtitle">${currentScreen.subtitle}</span>
        </div>

        <div class="ipo-intro-banner">${currentScreen.intro}</div>

        <!-- 3 Sequential Visual Steps -->
        <div class="l3-refine-row">
          ${currentScreen.steps
            .map(
              (st, idx) => `
                <div class="l3-refine-card ${st.color}">
                  <div class="l3-refine-header">${st.title}</div>
                  <div class="l3-refine-body">
                    <div style="font-size:2.2rem;">${idx === 0 ? '🍎🍎🍏' : idx === 1 ? '🤖🍏' : '🤖❓'}</div>
                    <p class="l3-refine-result" style="font-size:0.95rem;color:var(--navy);">${st.desc}</p>
                  </div>
                </div>
                ${idx < currentScreen.steps.length - 1 ? `<div class="ipo-flow-arrow">←</div>` : ''}
              `
            )
            .join('')}
        </div>

        ${renderPosterCard(currentScreen, escapeHtml)}

        <!-- Summary Box -->
        <div class="l2-tip-banner" style="display:flex;align-items:center;gap:12px;">
          <span style="font-size:1.8rem;flex-shrink:0;">💡</span>
          <span>${currentScreen.summaryTip}</span>
        </div>

        <!-- Interactive Think Challenge -->
        <div class="l2-quick-challenge">
          <strong style="font-size:1.02rem;color:var(--navy);">${tc.heading}: ${tc.question}</strong>
          <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
            <input type="text" id="l4-think-input" class="discovery-input" style="flex:1;min-width:220px;" placeholder="${escapeHtml(tc.placeholder)}" value="${escapeHtml(uiState.l4ThinkDraft || '')}" />
            <button type="button" class="btn btn-sm btn-primary" id="l4-think-btn">
              ${uiState.l4ThinkOpen ? 'إخفاء الحل' : 'اعرض الحل'}
            </button>
          </div>
          ${
            uiState.l4ThinkOpen
              ? `<div style="background:#ECFDF5;border:1.5px solid #6EE7B7;color:#065F46;padding:10px 14px;border-radius:12px;font-weight:800;">
                   ✅ الحل: ${tc.solution}
                 </div>`
              : ''
          }
        </div>

        ${renderFooterBar(currentScreen)}
      `;
    } else if (screenNum === 3) {
      const ld = currentScreen.lieDetector;
      const chosenIdx = uiState.l4LieSelected;
      const solvedLie = chosenIdx === ld.correctIndex;

      screenContentHtml = `
        <div style="text-align:center;">
          <div class="l1-poster-title">${currentScreen.mainTitle}</div><br>
          <span class="l1-pill-subtitle">${currentScreen.subtitle}</span>
        </div>

        <div class="ipo-intro-banner">${currentScreen.intro}</div>

        <!-- 3 Numbered Fact-Checking Rule Cards -->
        <div class="l3-ingredients-list">
          ${currentScreen.rules
            .map(
              (r, idx) => `
                <div class="l3-ingredient-card ${r.color}">
                  <div class="l3-ingredient-text">
                    <h4>${r.title}</h4>
                    <p>${r.desc}</p>
                  </div>
                  <div style="font-size:2.5rem;flex-shrink:0;">
                    ${idx === 0 ? '✋🤔' : idx === 1 ? '📚👩‍👦' : '🔍🌐'}
                  </div>
                </div>
              `
            )
            .join('')}
        </div>

        ${renderPosterCard(currentScreen, escapeHtml)}

        <!-- Interactive Lie Detector Challenge -->
        <div class="l4-lie-box">
          <div class="l3-planets-badge">${ld.heading}</div>
          <p style="font-weight:800;color:var(--navy);margin-bottom:10px;">${ld.prompt}</p>
          <div class="daily-options">
            ${ld.statements
              .map((stmt, idx) => {
                let cls = 'daily-opt-btn';
                if (chosenIdx === idx) {
                  cls += idx === ld.correctIndex ? ' correct' : ' wrong';
                }
                return `
                  <button type="button" class="${cls}" data-l4-lie-opt="${idx}">
                    <span>${stmt}</span>
                    ${chosenIdx === idx && idx === ld.correctIndex ? '<span>🚨 هلوسة! ✓</span>' : ''}
                  </button>
                `;
              })
              .join('')}
          </div>
          ${
            chosenIdx !== null
              ? `<div class="daily-feedback" style="background:${solvedLie ? 'var(--mint-soft)' : 'var(--danger-soft)'};color:${solvedLie ? '#065F46' : '#991B1B'};margin-top:10px;">
                   ${
                     solvedLie
                       ? `🎉 ممتاز يا محقق! اصطدت الكذبة — الزرافة ليس لها أجنحة ولا تطير! <br>${ld.goldenRule}`
                       : 'قريب جداً، جرب تاني! فكّر: أي جملة مستحيل تحصل في الحقيقة؟'
                   }
                 </div>`
              : `<div class="l4-golden-hint">${ld.goldenRule}</div>`
          }
        </div>

        ${renderFooterBar(currentScreen)}
      `;
    } else {
      const lab = currentScreen.lab;
      const hm = currentScreen.homeMission;
      const isHomeSaved = Boolean(savedHomeSub);
      const labSolvedAll = lab.cards.every((c) => uiState.l4LabVerdicts[c.id] === c.answer);
      const alreadyGotLabReward = progress.completedKnowledgeChecks.includes(4);

      screenContentHtml = `
        <div style="text-align:center;">
          <div class="l1-poster-title">${currentScreen.mainTitle}</div><br>
          <span class="l1-pill-subtitle">${currentScreen.subtitle}</span>
        </div>

        ${renderPosterCard(currentScreen, escapeHtml)}

        <!-- Section 1: Interactive Fact-Checking Lab -->
        <div class="l4-lab-section">
          <div class="card-title-row" style="margin-bottom:6px;">
            <div class="l3-section-ribbon" style="margin:0;">🔍 ${lab.heading}</div>
            <span class="pill ${alreadyGotLabReward || labSolvedAll ? 'pill-mint' : 'pill-yellow'}">
              ${alreadyGotLabReward ? 'تم اجتياز المختبر ✓' : `+${lab.rewardStars} نجمة ⭐`}
            </span>
          </div>
          <p style="font-weight:800;color:var(--navy);">${lab.intro}</p>
          <ol class="l3-lab-steps">
            ${lab.steps.map((s) => `<li>${s}</li>`).join('')}
          </ol>

          <div class="l4-cards-stack">
            ${lab.cards
              .map((card, i) => {
                const inspected = Boolean(uiState.l4LabInspected[card.id]);
                const verdict = uiState.l4LabVerdicts[card.id] || null;
                const isRight = verdict === card.answer;
                return `
                  <div class="l4-claim-card ${verdict ? (isRight ? 'solved' : 'retry') : ''}">
                    <div class="l4-claim-head">
                      <span class="pill pill-blue">بطاقة ${i + 1}: ${card.topic}</span>
                      <button type="button" class="btn btn-sm btn-outline" data-l4-inspect="${card.id}">
                        <span>${inspected ? 'إخفاء المصدر' : 'فحص بالعدسة المكبرة 🔍'}</span>
                      </button>
                    </div>
                    <p class="l4-claim-text">${card.claim}</p>

                    ${
                      inspected
                        ? `<div class="l4-source-card">
                             <strong>📖 ${card.sourceTitle}</strong>
                             <p>${card.sourceText}</p>
                           </div>`
                        : ''
                    }

                    <div class="l4-verdict-actions">
                      <button type="button" class="btn btn-sm ${verdict === 'truth' ? (isRight ? 'btn-mint' : 'btn-outline') : 'btn-outline'}" data-l4-judge="${card.id}:truth">
                        <span>حقيقة ✅</span>
                      </button>
                      <button type="button" class="btn btn-sm ${verdict === 'hallucination' ? (isRight ? 'btn-yellow' : 'btn-outline') : 'btn-outline'}" data-l4-judge="${card.id}:hallucination">
                        <span>هلوسة 🚨</span>
                      </button>
                    </div>

                    ${
                      verdict
                        ? `<div class="daily-feedback" style="margin-top:8px;background:${isRight ? 'var(--mint-soft)' : 'var(--yellow-soft)'};color:${isRight ? '#065F46' : '#92400E'};">
                             ${isRight ? `🌟 ممتاز! ${card.correction}` : 'قريب جداً، جرب تاني! استخدم زر «فحص بالعدسة المكبرة 🔍» للتأكد.'}
                           </div>`
                        : ''
                    }
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>

        <!-- Section 2: Home Mission 3-Column Table -->
        <div class="l1-subbox" style="border-color:#93C5FD;background:#FFFFFF;">
          <div class="card-title-row" style="margin-bottom:8px;">
            <h3 class="card-title" style="margin:0;">🕵️ ${hm.heading}</h3>
            <span class="pill ${isHomeSaved ? 'pill-mint' : 'pill-yellow'}">${isHomeSaved ? 'تم الحفظ ✓' : `+${hm.xp} نجمة`}</span>
          </div>
          <p style="font-size:0.95rem;font-weight:700;color:var(--navy);margin-bottom:10px;">${hm.prompt}</p>

          <div class="l3-safety-banner" role="note">${hm.safetyWarning}</div>

          <div class="discovery-table-wrap">
            <table class="discovery-table">
              <thead>
                <tr>
                  <th style="width:36%;">السؤال الذي يحتوي على خطأ</th>
                  <th style="width:36%;">إجابة الذكاء الاصطناعي</th>
                  <th>هل اكتشف الخطأ أم وقع في الهلوسة؟</th>
                </tr>
              </thead>
              <tbody>
                <tr class="example-row">
                  <td>${hm.exampleRow.question}</td>
                  <td>${hm.exampleRow.reply}</td>
                  <td>${hm.exampleRow.verdict}</td>
                </tr>
                ${[0, 1, 2]
                  .map((rowIdx) => {
                    const row = uiState.l4HomeMissionDraft[rowIdx] || {
                      question: '',
                      reply: '',
                      verdict: '✅ اكتشف الخطأ وصححه'
                    };
                    return `
                      <tr>
                        <td>
                          <input type="text" class="discovery-input" data-l4-row="${rowIdx}" data-l4-field="question" placeholder="سؤال ${rowIdx + 1} به افتراض خاطئ" value="${escapeHtml(row.question)}" />
                        </td>
                        <td>
                          <input type="text" class="discovery-input" data-l4-row="${rowIdx}" data-l4-field="reply" placeholder="ماذا أجاب الذكاء الاصطناعي؟" value="${escapeHtml(row.reply)}" />
                        </td>
                        <td>
                          <select class="select-input" style="width:100%;" data-l4-row="${rowIdx}" data-l4-field="verdict">
                            <option value="✅ اكتشف الخطأ وصححه" ${row.verdict === '✅ اكتشف الخطأ وصححه' ? 'selected' : ''}>✅ اكتشف الخطأ وصححه</option>
                            <option value="🚨 وقع في الهلوسة" ${row.verdict === '🚨 وقع في الهلوسة' ? 'selected' : ''}>🚨 وقع في الهلوسة</option>
                          </select>
                        </td>
                      </tr>
                    `;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>

          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" id="l4-save-home-btn">
              <i data-lucide="save"></i>
              <span>${isHomeSaved ? 'تحديث مهمة المحقق الصغير' : 'حفظ مهمة المحقق الصغير'}</span>
            </button>
            ${
              !isInstructor && isHomeSaved
                ? `<button type="button" class="btn btn-mint" id="l4-open-missions-after-save">
                     <i data-lucide="rocket"></i>
                     <span>انتقل إلى اختبار الدرس الرابع</span>
                   </button>`
                : ''
            }
          </div>
        </div>

        ${renderFooterBar(currentScreen)}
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
                   <div style="font-size:0.8rem;color:#CBD5E1;">الدرس 4: ${lesson.titleAr} — ${currentScreen.tabTitle}</div>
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
          <p>تعلّم كيف تصطاد الهلوسة (Hallucination) والتحيز (Bias) وتتحقق من المعلومات كالمحقق الذكي.</p>
        </div>
      </div>

      <div class="lesson-tabs-strip">${tabsHtml}</div>

      <div class="l1-interactive-shell">
        <div class="l1-screen-tabs">${screenTabsHtml}</div>
        <div class="l1-page-card">
          ${screenContentHtml}
        </div>
        <div class="l1-nav-footer">
          <button type="button" class="btn btn-outline" id="l4-prev-screen" ${screenNum <= 1 ? 'disabled' : ''}>
            <i data-lucide="arrow-right"></i>
            <span>الصفحة السابقة</span>
          </button>
          <span class="pill pill-blue">صفحة ${screenNum} من 4</span>
          ${
            screenNum < 4
              ? `<button type="button" class="btn btn-primary" id="l4-next-screen">
                   <span>الصفحة التالية</span>
                   <i data-lucide="arrow-left"></i>
                 </button>`
              : !isInstructor
              ? `<button type="button" class="btn btn-yellow" id="book-go-missions-bottom">
                   <i data-lucide="rocket"></i>
                   <span>ابدأ اختبار الدرس الرابع!</span>
                 </button>`
              : `<button type="button" class="btn btn-mint" id="l4-restart-screens">العودة للصفحة 1</button>`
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

    document.querySelectorAll('[data-l4-screen]').forEach((btn) => {
      btn.addEventListener('click', () => {
        uiState.l4Screen = Number(btn.dataset.l4Screen);
        renderApp();
      });
    });
    const prevBtn = document.getElementById('l4-prev-screen');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (uiState.l4Screen > 1) {
          uiState.l4Screen -= 1;
          renderApp();
        }
      });
    }
    const nextBtn = document.getElementById('l4-next-screen');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (uiState.l4Screen < 4) {
          uiState.l4Screen += 1;
          renderApp();
        }
      });
    }
    const restartBtn = document.getElementById('l4-restart-screens');
    if (restartBtn) {
      restartBtn.addEventListener('click', () => {
        uiState.l4Screen = 1;
        renderApp();
      });
    }

    // Lightbox image zoom
    mainContent.querySelectorAll('[data-l4-zoom-img]').forEach((card) => {
      const openImgModal = () => {
        const src = card.getAttribute('data-l4-zoom-img');
        const title = card.getAttribute('data-l4-zoom-title') || 'صفحة من الكتاب الرقمي';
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
      const mBtn = document.getElementById('l4-mystery-btn');
      if (mBtn) {
        mBtn.addEventListener('click', () => {
          uiState.l4MysteryOpen = !uiState.l4MysteryOpen;
          renderApp();
        });
      }
    }

    if (screenNum === 2) {
      const tInp = document.getElementById('l4-think-input');
      if (tInp) {
        tInp.addEventListener('input', (e) => {
          uiState.l4ThinkDraft = e.target.value;
        });
      }
      const tBtn = document.getElementById('l4-think-btn');
      if (tBtn) {
        tBtn.addEventListener('click', () => {
          uiState.l4ThinkOpen = !uiState.l4ThinkOpen;
          renderApp();
        });
      }
    }

    if (screenNum === 3) {
      mainContent.querySelectorAll('[data-l4-lie-opt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.l4LieOpt);
          uiState.l4LieSelected = idx;
          if (idx === currentScreen.lieDetector.correctIndex) {
            showToast('أحسنت يا محقق! اصطدت الكذبة بنجاح 🕵️‍♂️');
          } else {
            showToast('قريب جداً، جرب تاني!', 'warning');
          }
          renderApp();
        });
      });
    }

    if (screenNum === 4) {
      const lab = currentScreen.lab;

      mainContent.querySelectorAll('[data-l4-inspect]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.l4Inspect;
          uiState.l4LabInspected[id] = !uiState.l4LabInspected[id];
          renderApp();
        });
      });

      mainContent.querySelectorAll('[data-l4-judge]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const [cardId, choice] = btn.dataset.l4Judge.split(':');
          const cardObj = lab.cards.find((c) => c.id === cardId);
          if (!cardObj) return;

          uiState.l4LabVerdicts[cardId] = choice;
          if (choice !== cardObj.answer) {
            showToast('قريب جداً، جرب تاني! استخدم العدسة المكبرة 🔍', 'warning');
            renderApp();
            return;
          }

          showToast('إجابة صحيحة يا محقق! 🔍✨');
          const allSolvedNow = lab.cards.every((c) => uiState.l4LabVerdicts[c.id] === c.answer);

          if (allSolvedNow && !isInstructor && !progress.completedKnowledgeChecks.includes(4)) {
            const reward = lab.rewardStars;
            const nextKC = [...progress.completedKnowledgeChecks, 4];
            const nextXP = (progress.xp || 0) + reward;
            const lvInfo = DATA.getExplorerLevelInfo(nextXP);
            try {
              setGlobalLoading(true, 'جاري حفظ نجوم مختبر كشف الحقائق...');
              await DB.updateProfileFields(state.currentUser.id, {
                completed_knowledge_checks: nextKC,
                xp: nextXP,
                current_level: lvInfo.current.level
              });
              progress.completedKnowledgeChecks = nextKC;
              progress.xp = nextXP;
              progress.currentLevel = lvInfo.current.level;
              launchConfetti();
              showToast(`مبروك! اجتزت مختبر كشف الحقائق وكسبت +${reward} نجمة ⭐`);
            } catch (err) {
              showToast(DB.translateError(err, 'تعذر حفظ نتيجة المختبر.'), 'error');
            } finally {
              setGlobalLoading(false);
            }
          } else if (allSolvedNow && isInstructor) {
            launchConfetti();
            showToast('رائع! تم فحص جميع البطاقات الثلاث بنجاح (معاينة المدرب)');
          }

          renderApp();
        });
      });

      mainContent.querySelectorAll('[data-l4-row]').forEach((inp) => {
        const eventType = inp.tagName === 'SELECT' ? 'change' : 'input';
        inp.addEventListener(eventType, (e) => {
          const r = Number(e.target.dataset.l4Row);
          const f = e.target.dataset.l4Field;
          if (!uiState.l4HomeMissionDraft[r]) {
            uiState.l4HomeMissionDraft[r] = {
              question: '',
              reply: '',
              verdict: '✅ اكتشف الخطأ وصححه'
            };
          }
          uiState.l4HomeMissionDraft[r][f] = e.target.value;
        });
      });

      const saveHomeBtn = document.getElementById('l4-save-home-btn');
      if (saveHomeBtn) {
        saveHomeBtn.addEventListener('click', async () => {
          const rows = uiState.l4HomeMissionDraft.map((r) => ({
            question: (r.question || '').trim(),
            reply: (r.reply || '').trim(),
            verdict: r.verdict || '✅ اكتشف الخطأ وصححه'
          }));
          const incomplete = rows.some((r) => r.question.length < 5 || r.reply.length < 4);
          if (incomplete) {
            showToast('اكتب السؤال وإجابة الذكاء الاصطناعي في الصفوف الثلاثة قبل الحفظ!', 'error');
            return;
          }

          const firstSave = !savedHomeSub;
          const summaryText = rows
            .map((r, i) => `${i + 1}) ${r.question} => [${r.reply}] (${r.verdict})`)
            .join(' | ');

          if (!isInstructor) {
            const rewardStars = firstSave ? currentScreen.homeMission.xp : 0;
            const nextXP = (progress.xp || 0) + rewardStars;
            const lvInfo = DATA.getExplorerLevelInfo(nextXP);
            try {
              setGlobalLoading(true, 'جاري حفظ مهمة المحقق الصغير...');
              await saveShortSubmissionToDB(
                progress,
                lesson,
                { level: 0, title: 'تحدي المحقق الصغير - مهمة البيت', type: 'home_mission' },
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
                  ? `عاش يا محقق! تم حفظ المهمة وكسبت +${rewardStars} نجمة ⭐`
                  : 'تم تحديث مهمة المحقق الصغير بنجاح!'
              );
            } catch (err) {
              showToast(DB.translateError(err, 'تعذر حفظ مهمة البيت.'), 'error');
              return;
            } finally {
              setGlobalLoading(false);
            }
          } else {
            showToast('معاينة المدرب لمهمة المحقق الصغير تمت بنجاح');
          }

          renderApp();
        });
      }

      const afterSaveBtn = document.getElementById('l4-open-missions-after-save');
      if (afterSaveBtn) {
        afterSaveBtn.addEventListener('click', () => {
          const nextLv = Math.min(lesson.missions.length, (progress.completedMissions[4] || []).length + 1);
          setView('missions', { missionLessonId: 4, missionLevel: nextLv });
        });
      }
    }

    const botBtn = document.getElementById('book-go-missions-bottom');
    if (botBtn) {
      botBtn.addEventListener('click', () => {
        if (!DATA.isLessonUnlocked(lesson.id, progress)) {
          showToast(`الدرس ${lesson.id} مقفل حالياً — أكمل الدرس السابق أو اطلب من المدرب فتحه`, 'warning');
          return;
        }
        const nextLv = Math.min(lesson.missions.length, (progress.completedMissions[lesson.id] || []).length + 1);
        setView('missions', { missionLessonId: lesson.id, missionLevel: nextLv });
      });
    }
  }

  return { render };
})();
