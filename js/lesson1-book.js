/* ==========================================================================
   TAMAYYUZ | التميّز — Lesson 1 Wide Interactive 4-Page Digital Book
   ("العالم الرقمي من حولنا")
   ========================================================================== */

window.TAMAYYUZ_LESSON1 = (() => {
  const LOCAL_DRAFT_PREFIX = 'tamayyuz_l1_discovery_';

  function getLocalDraftKey(state, track) {
    const uid = state && state.currentUser && state.currentUser.id ? state.currentUser.id : 'guest';
    return `${LOCAL_DRAFT_PREFIX}${track}_${uid}`;
  }

  function renderPosterCard(screenObj, escapeHtml) {
    return `
      <div class="l1-book-image-card">
        <div class="l2-poster-toolbar">
          <span class="pill pill-blue">
            <i data-lucide="book-open"></i>
            <span>صفحة ${screenObj.id} من 4</span>
          </span>
          <button
            type="button"
            class="btn btn-sm btn-primary l1-zoom-btn"
            data-l1-zoom-btn="${escapeHtml(screenObj.imagePath)}"
            data-l1-zoom-title="${escapeHtml(screenObj.title)}"
          >
            <i data-lucide="zoom-in"></i>
            <span>🔍 تكبير الصورة / ملء الشاشة</span>
          </button>
        </div>
        <img
          src="${escapeHtml(screenObj.imagePath)}"
          alt="${escapeHtml(screenObj.imageAlt || screenObj.title)}"
          class="l1-book-poster-img"
          data-l1-zoom-img="${escapeHtml(screenObj.imagePath)}"
          data-l1-zoom-title="${escapeHtml(screenObj.title)}"
          title="اضغط لتكبير الصفحة"
          loading="eager"
        />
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
      drawCatPixelLab,
      persistState,
      renderApp,
      bindBookTabEvents,
      setView,
      openModal,
      closeModal,
      launchConfetti
    } = ctx;

    const activeTrack = isInstructor
      ? (uiState.l1InstructorTrack === 'teens' ? 'teens' : 'kids')
      : (progress && progress.ageGroup === 'teens' ? 'teens' : 'kids');
    const isTeens = activeTrack === 'teens';
    const screens = isTeens && Array.isArray(lesson.book.teensScreens)
      ? lesson.book.teensScreens
      : lesson.book.screens;
    const screenNum = Math.min(4, Math.max(1, uiState.l1Screen || 1));
    const currentScreen = screens[screenNum - 1];
    const progressPct = Math.round((screenNum / 4) * 100);
    const localKey = getLocalDraftKey(state, activeTrack);

    if (!Array.isArray(uiState.l1TeensDiscoveryDraft)) {
      uiState.l1TeensDiscoveryDraft = [
        { device: '', input: '', processing: '', output: '' },
        { device: '', input: '', processing: '', output: '' },
        { device: '', input: '', processing: '', output: '' }
      ];
    }

    const activeDraft = isTeens ? uiState.l1TeensDiscoveryDraft : uiState.l1DiscoveryDraft;

    // Hydrate saved discovery task from DB or localStorage draft
    if (
      progress.lesson1DiscoveryTask &&
      Array.isArray(progress.lesson1DiscoveryTask.devices) &&
      activeDraft.every((d) => !d.device && !d.input && !d.processing && !d.output)
    ) {
      const mapped = progress.lesson1DiscoveryTask.devices.map((d) => ({
        device: String((d && d.device) || ''),
        input: String((d && d.input) || ''),
        processing: String((d && d.processing) || ''),
        output: String((d && d.output) || '')
      }));
      if (isTeens) uiState.l1TeensDiscoveryDraft = mapped;
      else uiState.l1DiscoveryDraft = mapped;
    } else if (activeDraft.every((d) => !d.device && !d.input && !d.processing && !d.output)) {
      try {
        const raw = window.localStorage.getItem(localKey);
        const parsed = raw ? JSON.parse(raw) : null;
        if (Array.isArray(parsed) && parsed.length === 3) {
          const mapped = parsed.map((d) => ({
            device: String((d && d.device) || ''),
            input: String((d && d.input) || ''),
            processing: String((d && d.processing) || ''),
            output: String((d && d.output) || '')
          }));
          if (isTeens) uiState.l1TeensDiscoveryDraft = mapped;
          else uiState.l1DiscoveryDraft = mapped;
        }
      } catch (_) {
        // Ignore storage errors
      }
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
          <span class="l1-pill-subtitle">💡 ${currentScreen.title}</span>
        </div>

        <div class="l1-split-showcase">
          <div class="l1-text-column">
            <div class="l1-story-copy">
              ${currentScreen.introParagraphs.map((p) => `<p>${p}</p>`).join('')}
            </div>

            <!-- Interactive Cat Pixel Lab -->
            <div class="pixel-lab-box">
              <div class="pixel-lab-grid">
                <div class="pixel-canvas-card">
                  <div style="font-weight:800;font-size:0.88rem;margin-bottom:8px;color:var(--text-muted);">الصورة العادية على الشاشة</div>
                  <canvas id="cat-original-canvas" width="200" height="200"></canvas>
                </div>
                <div class="pixel-canvas-card">
                  <div style="font-weight:800;font-size:0.88rem;margin-bottom:8px;color:var(--blue);">عدسة التكبير — <span id="pixel-zoom-label">درجة ${uiState.l1PixelZoom} من 10</span></div>
                  <canvas id="cat-zoom-canvas" width="200" height="200"></canvas>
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
                <strong style="display:block;font-size:1rem;color:var(--navy);margin-bottom:4px;">🔍 سؤال الحصة: ${currentScreen.classQuestion}</strong>
                ${
                  uiState.l1ClassQuestionOpen
                    ? `<div style="margin-top:8px;background:#FFFFFF;padding:10px 14px;border-radius:12px;border:1px solid #7DD3FC;color:#0369A1;font-weight:800;">
                         ${currentScreen.classQuestionReveal}
                       </div>`
                    : ''
                }
              </div>
              <button type="button" class="btn btn-sm btn-primary" id="l1-class-q-btn">
                <span>${uiState.l1ClassQuestionOpen ? 'إخفاء المعلومة' : 'إظهار معلومة سريعة'}</span>
              </button>
            </div>
          </div>

          <div class="l1-poster-column">
            ${renderPosterCard(currentScreen, escapeHtml)}
          </div>
        </div>
      `;
    } else if (screenNum === 2) {
      const activeStage = uiState.l1ActiveStage || 'input';
      const activeStepObj = currentScreen.steps.find((s) => s.key === activeStage) || currentScreen.steps[0];

      screenContentHtml = `
        <div style="text-align:center;">
          <div class="l1-poster-title">${currentScreen.title}</div>
        </div>

        <div class="l1-split-showcase">
          <div class="l1-text-column">
            <div class="ipo-intro-banner">💡 ${currentScreen.subtitle}</div>

            <!-- Clickable Interactive 3-Stage Buttons -->
            <div class="l1-stage-hint-bar">اضغط على أي مرحلة لتُضيء شرحها ومثالها داخل البطاقتين بالأسفل 👇</div>
            <div class="ipo-flow-row">
              ${currentScreen.steps
                .map((st, idx) => {
                  const isLit = activeStage === st.key;
                  return `
                    <button
                      type="button"
                      class="ipo-step-card l1-stage-btn ${st.color} ${isLit ? 'is-lit' : ''}"
                      data-l1-stage="${st.key}"
                      aria-pressed="${isLit}"
                    >
                      <h4>${st.num}. ${st.title}</h4>
                      <p style="font-size:0.92rem;color:var(--navy);font-weight:700;">${st.desc}</p>
                    </button>
                    ${idx < currentScreen.steps.length - 1 ? `<div class="ipo-flow-arrow">←</div>` : ''}
                  `;
                })
                .join('')}
            </div>

            <div class="l1-active-stage-banner">
              <span>✨ المرحلة المختارة الآن: <strong>${activeStepObj.title}</strong> — ${activeStepObj.desc}</span>
            </div>

            <!-- Washing Machine & PlayStation Example Cards with Live Stage Highlighting -->
            <div class="ipo-examples-grid">
              ${currentScreen.examples
                .map(
                  (ex) => `
                    <div class="ipo-example-card ${ex.color}">
                      <h4>${ex.title}</h4>
                      <ul class="l1-lit-list">
                        ${ex.points
                          .map(
                            (pt) => `
                              <li class="${pt.key === activeStage ? 'is-lit-point' : ''}">
                                <strong>${pt.label}:</strong> ${pt.text}
                              </li>
                            `
                          )
                          .join('')}
                      </ul>
                    </div>
                  `
                )
                .join('')}
            </div>

            <!-- 3-Stage Visual SVG Highlighted by Active Stage -->
            <div style="background:var(--bg);border:1.5px solid var(--border);border-radius:16px;padding:12px;text-align:center;">
              <svg viewBox="0 0 640 120" style="width:100%;max-width:640px;height:auto;display:block;margin:0 auto;" aria-label="رسم توضيحي لمراحل الإدخال والمعالجة والإخراج">
                <!-- Output (Left in RTL flow) -->
                <g transform="translate(20, 12)" opacity="${activeStage === 'output' ? '1' : '0.58'}">
                  <rect x="0" y="0" width="150" height="72" rx="14" fill="#D1FAE5" stroke="#10B981" stroke-width="${activeStage === 'output' ? '4.5' : '2'}"/>
                  <text x="75" y="34" text-anchor="middle" font-size="24">📺⚽</text>
                  <text x="75" y="58" text-anchor="middle" font-size="12" font-weight="800" fill="#065F46">تشوف اللاعب بيشوط</text>
                  <rect x="30" y="80" width="90" height="24" rx="8" fill="#BBF7D0"/>
                  <text x="75" y="96" text-anchor="middle" font-size="11.5" font-weight="900" fill="#065F46">الإخراج</text>
                </g>
                <path d="M235 48 H182" stroke="#F59E0B" stroke-width="4" stroke-linecap="round"/>
                <polygon points="182,48 192,42 192,54" fill="#F59E0B"/>

                <!-- Processing (Center) -->
                <g transform="translate(245, 12)" opacity="${activeStage === 'processing' ? '1' : '0.58'}">
                  <rect x="0" y="0" width="150" height="72" rx="14" fill="#FEF9C3" stroke="#F59E0B" stroke-width="${activeStage === 'processing' ? '4.5' : '2'}"/>
                  <text x="75" y="36" text-anchor="middle" font-size="26">🧠⚡</text>
                  <text x="75" y="58" text-anchor="middle" font-size="12" font-weight="800" fill="#92400E">عقل الجهاز يحسب</text>
                  <rect x="30" y="80" width="90" height="24" rx="8" fill="#FDE68A"/>
                  <text x="75" y="96" text-anchor="middle" font-size="11.5" font-weight="900" fill="#92400E">المعالجة</text>
                </g>
                <path d="M460 48 H407" stroke="#3B82F6" stroke-width="4" stroke-linecap="round"/>
                <polygon points="407,48 417,42 417,54" fill="#3B82F6"/>

                <!-- Input (Right in RTL flow) -->
                <g transform="translate(470, 12)" opacity="${activeStage === 'input' ? '1' : '0.58'}">
                  <rect x="0" y="0" width="150" height="72" rx="14" fill="#DBEAFE" stroke="#3B82F6" stroke-width="${activeStage === 'input' ? '4.5' : '2'}"/>
                  <text x="75" y="36" text-anchor="middle" font-size="26">🎮</text>
                  <text x="75" y="58" text-anchor="middle" font-size="12" font-weight="800" fill="#1E3A8A">تدوس على الدراع</text>
                  <rect x="30" y="80" width="90" height="24" rx="8" fill="#BFDBFE"/>
                  <text x="75" y="96" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1E3A8A">الإدخال</text>
                </g>
              </svg>
            </div>
          </div>

          <div class="l1-poster-column">
            ${renderPosterCard(currentScreen, escapeHtml)}
          </div>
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

        <div class="l1-split-showcase">
          <div class="l1-text-column">
            <!-- Binary Section + Interactive Light Switch -->
            <div class="l1-subbox" style="border-color:#7DD3FC;">
              <span class="l1-subbox-badge" style="background:#0284C7;">🔌 ${bin.heading}</span>
              <div class="binary-interactive-row">
                <div style="flex:1;min-width:220px;display:grid;gap:8px;font-size:0.98rem;">
                  ${bin.paragraphs.map((p) => `<p>${p}</p>`).join('')}
                </div>

                <div style="text-align:center;">
                  <button type="button" class="light-switch-btn ${isOn ? 'is-on' : ''}" id="l1-light-switch-btn" aria-pressed="${isOn}">
                    <span style="font-size:1.1rem;">${isOn ? '💡 النور مفتوح' : '🌑 النور مقفول'}</span>
                    <div class="switch-rocker">${isOn ? '1' : '0'}</div>
                    <span style="font-size:0.84rem;">${isOn ? 'الرقم: 1' : 'الرقم: 0'}</span>
                  </button>
                  <div style="font-size:0.8rem;color:var(--text-muted);margin-top:6px;font-weight:800;">اضغط على مفتاح النور للتجربة!</div>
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
                  <path d="M125 70 C220 25, 380 115, 475 70" fill="none" stroke="${uiState.l1MessageSent ? '#10B981' : '#3B82F6'}" stroke-width="4" stroke-dasharray="7 6"/>
                  <circle cx="240" cy="48" r="16" fill="#EFF6FF" stroke="#3B82F6" stroke-width="2"/>
                  <text x="240" y="54" text-anchor="middle" font-size="14">📡</text>
                  <circle cx="360" cy="88" r="16" fill="#F5F3FF" stroke="#8B5CF6" stroke-width="2"/>
                  <text x="360" y="94" text-anchor="middle" font-size="14">🌐</text>

                  <g transform="translate(${uiState.l1MessageSent ? 395 : 285}, ${uiState.l1MessageSent ? 62 : 52})">
                    <rect x="0" y="0" width="42" height="28" rx="6" fill="#FEF08A" stroke="#14213D" stroke-width="2"/>
                    <path d="M2 2 L21 16 L40 2" fill="none" stroke="#14213D" stroke-width="2"/>
                  </g>

                  <g transform="translate(36, 16)">
                    <rect x="0" y="0" width="84" height="104" rx="14" fill="#EDE9FE" stroke="#7C3AED" stroke-width="3"/>
                    <text x="42" y="45" text-anchor="middle" font-size="22">📱</text>
                    <text x="42" y="70" text-anchor="middle" font-size="10.5" font-weight="800" fill="#4C1D95">موبايل صاحبك</text>
                    <rect x="6" y="78" width="72" height="19" rx="6" fill="#FFFFFF" stroke="#A78BFA"/>
                    <text x="42" y="91" text-anchor="middle" font-size="9.5" font-weight="800" fill="#14213D">${isTeens ? 'IP: 192.168.1.2' : '🏠 شقة 204'}</text>
                  </g>

                  <g transform="translate(480, 16)">
                    <rect x="0" y="0" width="84" height="104" rx="14" fill="#DBEAFE" stroke="#2563EB" stroke-width="3"/>
                    <text x="42" y="45" text-anchor="middle" font-size="22">📱</text>
                    <text x="42" y="70" text-anchor="middle" font-size="10.5" font-weight="800" fill="#1E3A8A">موبايلك</text>
                    <rect x="6" y="78" width="72" height="19" rx="6" fill="#FFFFFF" stroke="#60A5FA"/>
                    <text x="42" y="91" text-anchor="middle" font-size="9.5" font-weight="800" fill="#14213D">${isTeens ? 'IP: 192.168.1.1' : '🏠 شقة 101'}</text>
                  </g>
                </svg>
                <button type="button" class="btn btn-sm ${uiState.l1MessageSent ? 'btn-mint' : 'btn-primary'}" id="l1-send-msg-btn">
                  ${
                    uiState.l1MessageSent
                      ? isTeens
                        ? '✓ وصلت البيانات عبر عنوان IP بنجاح!'
                        : '✓ وصلت الرسالة إلى شقة 204 بنجاح!'
                      : isTeens
                      ? '🚚 اضغط لإرسال البيانات إلى IP Address صديقك'
                      : '🚚 اضغط لإرسال الرسالة إلى شقة 204'
                  }
                </button>
              </div>
            </div>
          </div>

          <div class="l1-poster-column">
            ${renderPosterCard(currentScreen, escapeHtml)}
          </div>
        </div>
      `;
    } else {
      const ds = currentScreen.dataSection;
      const dt = currentScreen.discoveryTask;
      const ch = currentScreen.unlockedChallenge;
      const isTaskSaved = Boolean(progress.lesson1DiscoveryTask);
      const isChallengeSolved = Boolean(progress.lesson1ChallengeSolved);

      screenContentHtml = `
        <div style="text-align:center;">
          <div class="l1-poster-title">${currentScreen.title}</div>
        </div>

        <div class="l1-split-showcase" style="align-items:center;">
          <div class="l1-text-column">
            <div class="l1-subbox" style="border-color:#FDE047;background:#FEFCE8;">
              <h3 style="font-size:1.22rem;font-weight:900;color:var(--navy);margin-bottom:10px;">${ds.heading}</h3>
              <div style="display:grid;gap:10px;font-size:1rem;color:var(--navy);line-height:1.85;">
                ${ds.paragraphs.map((p) => `<p>${p}</p>`).join('')}
              </div>
            </div>

            <div class="l2-tip-banner">
              <strong>تذكّر دائماً 💡</strong>
              <span>أجهزتك الذكية تفهم اهتماماتك من البيانات (Data) التي تدخلها، وكل جهاز في البيت يمشي بقاعدة: الإدخال (Input) ← المعالجة (Processing) ← الإخراج (Output)!</span>
            </div>
          </div>

          <div class="l1-poster-column">
            ${renderPosterCard(currentScreen, escapeHtml)}
          </div>
        </div>

        <!-- Full-Width Interactive Discovery Table -->
        <div class="l1-subbox" style="border-color:#FDBA74;background:#FFFFFF;margin-top:8px;">
          <div class="card-title-row" style="margin-bottom:8px;">
            <h3 class="card-title" style="margin:0;">${dt.heading}</h3>
            <span class="pill ${isTaskSaved ? 'pill-mint' : 'pill-yellow'}">${isTaskSaved ? 'تم حفظ المهمة ✓' : `+${dt.xp} نجمة`}</span>
          </div>
          <p style="font-size:0.96rem;font-weight:700;color:var(--navy);margin-bottom:12px;">${dt.prompt}</p>

          <div class="discovery-table-wrap">
            <table class="discovery-table">
              <thead>
                <tr>
                  <th class="col-device">${isTeens ? 'اسم النظام / التطبيق' : 'اسم الجهاز'}</th>
                  <th class="col-input">${isTeens ? 'الإدخال (Input) (بنديله إيه؟)' : 'الإدخال (بنديله إيه؟)'}</th>
                  ${isTeens ? `<th>المعالجة (Processing) (بيحسب إيه؟)</th>` : ''}
                  <th class="col-output">${isTeens ? 'الإخراج (Output) (بيطلع لنا إيه؟)' : 'الإخراج (بيطلعلنا إيه؟)'}</th>
                </tr>
              </thead>
              <tbody>
                <tr class="example-row">
                  <td><strong>مثال: ${dt.exampleRow.device}</strong></td>
                  <td>${dt.exampleRow.input}</td>
                  ${isTeens ? `<td>${dt.exampleRow.processing || ''}</td>` : ''}
                  <td>${dt.exampleRow.output}</td>
                </tr>
                ${[0, 1, 2]
                  .map((rowIdx) => {
                    const rowList = isTeens ? uiState.l1TeensDiscoveryDraft : uiState.l1DiscoveryDraft;
                    const row = rowList[rowIdx] || { device: '', input: '', processing: '', output: '' };
                    return `
                      <tr>
                        <td>
                          <input type="text" class="discovery-input" data-disc-row="${rowIdx}" data-disc-field="device" placeholder="${isTeens ? `تطبيق / نظام ${rowIdx + 1}` : `جهاز ${rowIdx + 1} (مثلاً: الميكروويف)`}" value="${escapeHtml(row.device)}" />
                        </td>
                        <td>
                          <input type="text" class="discovery-input" data-disc-row="${rowIdx}" data-disc-field="input" placeholder="بنديله إيه؟" value="${escapeHtml(row.input)}" />
                        </td>
                        ${
                          isTeens
                            ? `<td>
                                 <input type="text" class="discovery-input" data-disc-row="${rowIdx}" data-disc-field="processing" placeholder="بيحسب إيه؟" value="${escapeHtml(row.processing || '')}" />
                               </td>`
                            : ''
                        }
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

          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:8px;">
            <button type="button" class="btn btn-primary btn-lg" id="l1-save-discovery-btn">
              <span>${isTaskSaved ? '✅ تم حفظ المهمة وإتمام الدرس الأول (تحديث)' : '✅ حفظ المهمة وإتمام الدرس الأول'}</span>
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
        <div class="card knowledge-check-card" style="margin-top:16px;${!isTaskSaved ? 'opacity:0.8;' : ''}">
          <div class="card-title-row">
            <h3 class="card-title">${ch.title}</h3>
            <span class="pill ${isChallengeSolved ? 'pill-mint' : isTaskSaved ? 'pill-yellow' : 'pill-navy'}">
              ${isChallengeSolved ? 'مكتمل ✓' : isTaskSaved ? `مفتوح (+${ch.xp} نجمة)` : 'مقفل — احفظ مهمة الاستكشاف أولاً 🔒'}
            </span>
          </div>
          ${
            !isTaskSaved
              ? `<p style="color:var(--text-muted);font-weight:700;">أكمل جدول «مهمة الاستكشاف» بالأعلى واضغط «✅ حفظ المهمة وإتمام الدرس الأول» ليُفتح لك هذا التحدي فوراً!</p>`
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
                   <strong>${zoomActive ? 'وضع العرض المباشر مفعّل' : 'وضع عرض الكتاب للمدرب'}</strong>
                   <div style="font-size:0.8rem;color:#CBD5E1;">الدرس 1: ${lesson.titleAr} — صفحة ${screenNum} من 4</div>
                 </div>
               </div>
               <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                 <div class="l1-track-switcher" role="group" aria-label="معاينة فئة الدرس">
                   <span style="font-size:0.8rem;font-weight:800;color:#E2E8F0;">الفئة:</span>
                   <button type="button" class="btn btn-sm ${!isTeens ? 'btn-mint' : 'btn-outline'}" data-l1-track="kids">🧒 الصغيرين</button>
                   <button type="button" class="btn btn-sm ${isTeens ? 'btn-yellow' : 'btn-outline'}" data-l1-track="teens">🧑‍💻 الكبار</button>
                 </div>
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
          <p>تعلّم أساسيات العالم الرقمي مع الصور والأنشطة التفاعلية عبر 4 صفحات.</p>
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

      <div class="l1-interactive-shell l1-wide-shell">
        <div class="l1-screen-tabs">${screenTabsHtml}</div>

        <!-- Top Page Indicator & Visual Progress Bar -->
        <div class="l5-progress-bar-wrap">
          <div class="l5-progress-meta">
            <span>الدرس الأول: ${lesson.titleAr}</span>
            <strong>صفحة ${screenNum} من 4 (${progressPct}%)</strong>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${progressPct}%;"></div>
          </div>
        </div>

        <div class="l1-poster-card l1-wide-page-card">
          ${screenContentHtml}

          <div class="l1-screen-footer-nav">
            <button type="button" class="btn btn-outline btn-lg" id="l1-prev-screen" ${screenNum <= 1 ? 'disabled' : ''}>
              <span>« الصفحة السابقة</span>
            </button>
            <span class="pill pill-navy">صفحة ${screenNum} من 4</span>
            ${
              screenNum < 4
                ? `<button type="button" class="btn btn-primary btn-lg" id="l1-next-screen">
                     <span>الصفحة التالية »</span>
                   </button>`
                : !isInstructor
                ? `<button type="button" class="btn btn-yellow btn-lg" id="book-go-missions-bottom">
                     <i data-lucide="rocket"></i>
                     <span>ابدأ مهام الدرس الأول!</span>
                   </button>`
                : `<button type="button" class="btn btn-mint btn-lg" id="l1-restart-screens">العودة للصفحة 1</button>`
            }
          </div>
        </div>
      </div>
    `;

    bindBookTabEvents();

    document.querySelectorAll('[data-l1-track]').forEach((btn) => {
      btn.addEventListener('click', () => {
        uiState.l1InstructorTrack = btn.dataset.l1Track === 'teens' ? 'teens' : 'kids';
        renderApp();
      });
    });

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

    // Lightbox Modal for full-screen poster reading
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

    mainContent.querySelectorAll('[data-l1-zoom-img]').forEach((imgEl) => {
      imgEl.addEventListener('click', () => {
        openZoomModal(imgEl.getAttribute('data-l1-zoom-img'), imgEl.getAttribute('data-l1-zoom-title'));
      });
    });

    mainContent.querySelectorAll('[data-l1-zoom-btn]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openZoomModal(btn.getAttribute('data-l1-zoom-btn'), btn.getAttribute('data-l1-zoom-title'));
      });
    });

    if (screenNum === 1) {
      drawCatPixelLab(uiState.l1PixelZoom);
      const slider = document.getElementById('cat-zoom-slider');
      if (slider) {
        slider.addEventListener('input', (e) => {
          uiState.l1PixelZoom = Number(e.target.value);
          const lbl = document.getElementById('pixel-zoom-label');
          const pill = document.getElementById('pixel-zoom-pill');
          if (lbl) lbl.textContent = `درجة ${uiState.l1PixelZoom} من 10`;
          if (pill) {
            pill.textContent = uiState.l1PixelZoom >= 4 ? 'ظهرت مربعات البيكسل!' : 'كبّر أكثر لتشاهد المربعات';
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

    if (screenNum === 2) {
      mainContent.querySelectorAll('[data-l1-stage]').forEach((btn) => {
        btn.addEventListener('click', () => {
          uiState.l1ActiveStage = btn.dataset.l1Stage;
          renderApp();
        });
      });
    }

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

    if (screenNum === 4) {
      document.querySelectorAll('[data-disc-row]').forEach((input) => {
        input.addEventListener('input', (e) => {
          const idx = Number(e.target.dataset.discRow);
          const field = e.target.dataset.discField;
          const targetDraft = isTeens ? uiState.l1TeensDiscoveryDraft : uiState.l1DiscoveryDraft;
          if (!targetDraft[idx]) {
            targetDraft[idx] = { device: '', input: '', processing: '', output: '' };
          }
          targetDraft[idx][field] = e.target.value;
          try {
            window.localStorage.setItem(localKey, JSON.stringify(targetDraft));
          } catch (_) {
            // Ignore storage errors
          }
        });
      });

      const saveBtn = document.getElementById('l1-save-discovery-btn');
      if (saveBtn) {
        saveBtn.addEventListener('click', async () => {
          const targetDraft = isTeens ? uiState.l1TeensDiscoveryDraft : uiState.l1DiscoveryDraft;
          const rows = targetDraft.map((r) => ({
            device: (r.device || '').trim(),
            input: (r.input || '').trim(),
            processing: (r.processing || '').trim(),
            output: (r.output || '').trim()
          }));

          const incomplete = rows.some((r) =>
            isTeens
              ? r.device.length < 2 || r.input.length < 3 || r.processing.length < 3 || r.output.length < 3
              : r.device.length < 2 || r.input.length < 3 || r.output.length < 3
          );
          if (incomplete) {
            showToast(
              isTeens
                ? 'أكمل اسم التطبيق والإدخال والمعالجة والإخراج للصفوف الثلاثة قبل الحفظ!'
                : 'اكتب اسم الجهاز والإدخال والإخراج لكل الأجهزة الثلاثة قبل الحفظ!',
              'error'
            );
            return;
          }

          try {
            window.localStorage.setItem(localKey, JSON.stringify(rows));
          } catch (_) {
            // Ignore storage errors
          }

          const firstSave = !progress.lesson1DiscoveryTask;
          const nextTask = { track: activeTrack, devices: rows, savedAt: new Date().toISOString().split('T')[0] };

          if (!isInstructor) {
            const summaryText = rows
              .map((r, i) =>
                isTeens
                  ? `${i + 1}) ${r.device}: الإدخال [${r.input}] ← المعالجة [${r.processing}] ← الإخراج [${r.output}]`
                  : `${i + 1}) ${r.device}: الإدخال [${r.input}] ← الإخراج [${r.output}]`
              )
              .join(' | ');
            const rewardXP = firstSave ? currentScreen.discoveryTask.xp : 0;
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
              launchConfetti();
              if (firstSave) {
                showToast(`ممتاز يا بطل! حصلت على +${rewardXP} نجمة وفُتح التحدي الخاص بالدرس الأول ⭐`);
              } else {
                showToast('تم تحديث مهمة الاستكشاف وحفظها بنجاح ✓');
              }
            } catch (err) {
              showToast(DB.translateError(err, 'تعذر حفظ مهمة الاستكشاف.'), 'error');
              return;
            } finally {
              setGlobalLoading(false);
            }
          } else {
            progress.lesson1DiscoveryTask = nextTask;
            launchConfetti();
            showToast('معاينة المدرب: تم حفظ مهمة الاستكشاف وفتح تحدي الدرس الأول!');
          }

          renderApp();
        });
      }

      document.querySelectorAll('[data-l1-ch-opt]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const idx = Number(btn.dataset.l1ChOpt);
          const ch = currentScreen.unlockedChallenge;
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
                launchConfetti();
                showToast(`إجابة صحيحة! +${ch.xp} نجمة ⭐`);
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
    if (topBtn) topBtn.addEventListener('click', jumpToMissions);
    const botBtn = document.getElementById('book-go-missions-bottom');
    if (botBtn) botBtn.addEventListener('click', jumpToMissions);
  }

  return { render };
})();
