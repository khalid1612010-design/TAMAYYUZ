/* ==========================================================================
   TAMAYYUZ | التميّز — Lesson 2 Interactive AI Image Trainer Lab
   100% Client-Side (TensorFlow.js + MobileNet + KNN Classifier)
   ========================================================================== */

window.TAMAYYUZ_AI_LAB = (() => {
  const MIN_SAMPLES = 5;

  const labState = {
    classNames: ['إيد مرفوعة ✋', 'علامة النصر ✌️'],
    thumbs: [[], []],
    counts: [0, 0],
    stream: null,
    cameraActive: false,
    cameraBusy: false,
    cameraError: '',
    modelStatus: 'idle', // idle | loading | ready | error
    isTrainingAnim: false,
    isTrained: false,
    rewardFiredThisRun: false,
    probabilities: [0, 0],
    winnerIndex: null,
    net: null,
    classifier: null,
    rafId: null,
    lastPredictAt: 0,
    onTrainingComplete: null,
    alreadyCompletedBefore: false,
    escapeHtml: (s) => String(s || '')
  };

  function ensureVideoAttached() {
    const video = document.getElementById('ai-lab-video');
    if (video && labState.stream && video.srcObject !== labState.stream) {
      video.srcObject = labState.stream;
      video.play().catch(() => {});
    }
    return video;
  }

  async function ensureModelsLoaded(statusCallback) {
    if (labState.net && labState.classifier) return true;
    if (!window.tf || !window.mobilenet || !window.knnClassifier) {
      throw new Error('مكتبات الذكاء الاصطناعي لم تكتمل بعد. تأكد من اتصالك بالإنترنت ثم أعد المحاولة.');
    }
    labState.modelStatus = 'loading';
    if (statusCallback) statusCallback('جاري تحميل عقل الذكاء الاصطناعي (MobileNet)...');
    labState.classifier = window.knnClassifier.create();
    labState.net = await window.mobilenet.load();
    labState.modelStatus = 'ready';
    return true;
  }

  function stopPredictionLoop() {
    if (labState.rafId) {
      cancelAnimationFrame(labState.rafId);
      labState.rafId = null;
    }
  }

  function stopCamera() {
    stopPredictionLoop();
    if (labState.stream) {
      labState.stream.getTracks().forEach((t) => t.stop());
      labState.stream = null;
    }
    const video = document.getElementById('ai-lab-video');
    if (video) video.srcObject = null;
    labState.cameraActive = false;
  }

  function unmount() {
    stopCamera();
  }

  function translateCameraError(err) {
    const name = err && err.name ? err.name : '';
    if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
      return 'تم رفض إذن الكاميرا! من فضلك اسمح للمتصفح بتشغيل الكاميرا من شريط العنوان ثم اضغط "تشغيل الكاميرا" مجدداً.';
    }
    if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
      return 'لم نعثر على كاميرا متصلة بهذا الجهاز.';
    }
    if (name === 'NotReadableError' || name === 'TrackStartError') {
      return 'الكاميرا قيد الاستخدام في برنامج آخر (مثل Zoom). أغلقها هناك ثم حاول مرة أخرى.';
    }
    return (err && err.message) || 'تعذّر تشغيل الكاميرا. تأكد من الصلاحيات وحاول مرة أخرى.';
  }

  async function startCamera() {
    if (labState.cameraBusy) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      labState.cameraError = 'المتصفح الحالي لا يدعم تشغيل الكاميرا المباشرة.';
      renderLabUI();
      return;
    }
    labState.cameraBusy = true;
    labState.cameraError = '';
    renderLabUI();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 480 }, height: { ideal: 360 } },
        audio: false
      });
      labState.stream = stream;
      labState.cameraActive = true;
      renderLabUI();
      ensureVideoAttached();

      // Preload MobileNet quietly in background as soon as camera starts
      ensureModelsLoaded().catch(() => {});

      if (labState.isTrained) {
        startPredictionLoop();
      }
    } catch (err) {
      labState.cameraError = translateCameraError(err);
      labState.cameraActive = false;
    } finally {
      labState.cameraBusy = false;
      renderLabUI();
      ensureVideoAttached();
    }
  }

  async function captureSample(classIndex) {
    const video = ensureVideoAttached();
    if (!labState.cameraActive || !video || video.readyState < 2) {
      labState.cameraError = 'شغّل الكاميرا أولاً قبل التقاط الصور!';
      renderLabUI();
      return;
    }

    try {
      await ensureModelsLoaded((msg) => {
        const badge = document.getElementById('ai-lab-model-status');
        if (badge) badge.textContent = msg;
      });

      const activation = labState.net.infer(video, true);
      labState.classifier.addExample(activation, String(classIndex));
      labState.counts[classIndex] += 1;

      // Capture thumbnail
      const thumbCanvas = document.createElement('canvas');
      thumbCanvas.width = 72;
      thumbCanvas.height = 54;
      const tctx = thumbCanvas.getContext('2d');
      tctx.translate(thumbCanvas.width, 0);
      tctx.scale(-1, 1);
      tctx.drawImage(video, 0, 0, thumbCanvas.width, thumbCanvas.height);
      labState.thumbs[classIndex].push(thumbCanvas.toDataURL('image/jpeg', 0.65));
      if (labState.thumbs[classIndex].length > 10) {
        labState.thumbs[classIndex].shift();
      }

      updateLabCountsAndThumbs();
    } catch (err) {
      labState.cameraError = (err && err.message) || 'تعذر التقاط الصورة. حاول مرة أخرى.';
      renderLabUI();
    }
  }

  function clearClassSamples(classIndex) {
    if (labState.classifier && labState.counts[classIndex] > 0) {
      try {
        labState.classifier.clearClass(String(classIndex));
      } catch {
        // Ignore if class not yet added
      }
    }
    labState.counts[classIndex] = 0;
    labState.thumbs[classIndex] = [];
    labState.isTrained = false;
    labState.probabilities = [0, 0];
    labState.winnerIndex = null;
    stopPredictionLoop();
    renderLabUI();
    ensureVideoAttached();
  }

  async function trainModel() {
    if (labState.counts[0] < MIN_SAMPLES || labState.counts[1] < MIN_SAMPLES) return;
    if (labState.isTrainingAnim) return;

    stopPredictionLoop();
    labState.isTrainingAnim = true;
    labState.isTrained = false;
    labState.winnerIndex = null;
    renderLabUI();
    ensureVideoAttached();

    try {
      await ensureModelsLoaded();
      await new Promise((resolve) => setTimeout(resolve, 1500));

      labState.isTrainingAnim = false;
      labState.isTrained = true;
      labState.rewardFiredThisRun = false;
      renderLabUI();
      ensureVideoAttached();

      if (labState.cameraActive) {
        startPredictionLoop();
      } else {
        // Allow testing even if camera was paused right after capture; prompt user to keep camera on
        if (!labState.rewardFiredThisRun && typeof labState.onTrainingComplete === 'function') {
          labState.rewardFiredThisRun = true;
          labState.onTrainingComplete(30);
        }
      }
    } catch (err) {
      labState.isTrainingAnim = false;
      labState.cameraError = (err && err.message) || 'حدث خطأ أثناء تدريب النموذج.';
      renderLabUI();
      ensureVideoAttached();
    }
  }

  function startPredictionLoop() {
    stopPredictionLoop();

    const tick = async (ts) => {
      if (!labState.isTrained || !labState.cameraActive) return;

      if (ts - labState.lastPredictAt >= 150) {
        labState.lastPredictAt = ts;
        const video = document.getElementById('ai-lab-video');
        if (video && video.readyState >= 2 && labState.net && labState.classifier && labState.classifier.getNumClasses() >= 2) {
          let activation = null;
          try {
            activation = labState.net.infer(video, true);
            const result = await labState.classifier.predictClass(activation);
            const confs = result.confidences || {};
            const p0 = Math.round((confs['0'] || 0) * 100);
            const p1 = Math.round((confs['1'] || 0) * 100);
            labState.probabilities = [p0, p1];
            labState.winnerIndex = p0 >= p1 ? 0 : 1;
            updatePredictionDOM();

            if (!labState.rewardFiredThisRun && typeof labState.onTrainingComplete === 'function') {
              labState.rewardFiredThisRun = true;
              labState.onTrainingComplete(30);
            }
          } catch {
            // Skip frame on transient error
          } finally {
            if (activation && typeof activation.dispose === 'function') {
              activation.dispose();
            }
          }
        }
      }

      labState.rafId = requestAnimationFrame(tick);
    };

    labState.rafId = requestAnimationFrame(tick);
  }

  function updateLabCountsAndThumbs() {
    [0, 1].forEach((idx) => {
      const countEl = document.getElementById(`ai-lab-count-${idx}`);
      if (countEl) countEl.textContent = `عدد الصور: ${labState.counts[idx]}`;

      const thumbsEl = document.getElementById(`ai-lab-thumbs-${idx}`);
      if (thumbsEl) {
        thumbsEl.innerHTML =
          labState.thumbs[idx].length === 0
            ? '<span class="ai-thumb-empty">لم يتم التقاط صور بعد</span>'
            : labState.thumbs[idx]
                .map((src) => `<img src="${src}" class="ai-lab-thumb" alt="عينة تدريب" />`)
                .join('');
      }
    });

    const trainBtn = document.getElementById('ai-lab-train-btn');
    const readinessEl = document.getElementById('ai-lab-readiness-hint');
    const ready = labState.counts[0] >= MIN_SAMPLES && labState.counts[1] >= MIN_SAMPLES;
    if (trainBtn) trainBtn.disabled = !ready || labState.isTrainingAnim;
    if (readinessEl) {
      readinessEl.textContent = ready
        ? 'ممتاز! الصور جاهزة الآن — اضغط لتدريب الذكاء الاصطناعي!'
        : `التقط ${MIN_SAMPLES} صور على الأقل لكل حركة لتفعيل التدريب (${labState.counts[0]}/${MIN_SAMPLES} و ${labState.counts[1]}/${MIN_SAMPLES})`;
    }
  }

  function updatePredictionDOM() {
    [0, 1].forEach((idx) => {
      const pct = labState.probabilities[idx] || 0;
      const bar = document.getElementById(`ai-lab-bar-${idx}`);
      const pctLabel = document.getElementById(`ai-lab-pct-${idx}`);
      const nameLabel = document.getElementById(`ai-lab-pred-name-${idx}`);
      if (bar) bar.style.width = `${pct}%`;
      if (pctLabel) pctLabel.textContent = `${pct}%`;
      if (nameLabel) nameLabel.textContent = labState.classNames[idx];
    });

    const winnerEl = document.getElementById('ai-lab-winner-badge');
    if (winnerEl && labState.winnerIndex !== null) {
      const winName = labState.classNames[labState.winnerIndex];
      winnerEl.textContent = `الذكاء الاصطناعي يتوقع: ${winName} 🎉`;
    }
  }

  function renderLabUI() {
    const host = document.getElementById('lesson2-ai-lab-mount');
    if (!host) return;
    const esc = labState.escapeHtml;
    const readyToTrain = labState.counts[0] >= MIN_SAMPLES && labState.counts[1] >= MIN_SAMPLES;

    host.innerHTML = `
      <div class="ai-lab-shell">
        <div class="ai-lab-header">
          <div>
            <span class="pill pill-purple" style="margin-bottom:6px;">مختبر التعلّم الآلي التفاعلي</span>
            <h3>🤖 مهمة الحصة: تدريب نموذج ذكاء اصطناعي بسيط</h3>
            <p>درّب جهازك بنفسك ليميّز بين حركتين من اختيارك بالكاميرا (يعمل بالكامل داخل متصفحك بأمان تام).</p>
          </div>
          <span class="pill ${labState.alreadyCompletedBefore ? 'pill-mint' : 'pill-yellow'}">
            ${labState.alreadyCompletedBefore ? 'تم اجتياز المختبر +30 نجمة ⭐ ✓' : 'المكافأة: +30 نجمة ⭐ ووسام مروض الذكاء الاصطناعي 🏅'}
          </span>
        </div>

        <!-- Step 1: Webcam + 2 Class Cards -->
        <div class="ai-lab-step-title">
          <span class="ai-step-num">1</span>
          <strong>الكاميرا وتجميع البيانات (Training Data)</strong>
        </div>

        <div class="ai-lab-stage-grid">
          <!-- Webcam Box -->
          <div class="ai-webcam-card">
            <div class="ai-webcam-frame">
              <video id="ai-lab-video" autoplay playsinline muted class="${labState.cameraActive ? '' : 'hidden'}"></video>
              ${
                !labState.cameraActive
                  ? `<div class="ai-webcam-placeholder">
                       <div style="font-size:2.6rem;margin-bottom:8px;">📷</div>
                       <strong>الكاميرا غير مفعّلة بعد</strong>
                       <small>اضغط على الزر بالأسفل للسماح بالكاميرا وبدء التصوير</small>
                     </div>`
                  : `<span class="ai-live-dot">● بث مباشر</span>`
              }
            </div>

            <div class="ai-webcam-actions">
              ${
                !labState.cameraActive
                  ? `<button type="button" class="btn btn-primary btn-block" id="ai-lab-start-cam-btn" ${labState.cameraBusy ? 'disabled' : ''}>
                       <i data-lucide="camera"></i>
                       <span>${labState.cameraBusy ? 'جاري تشغيل الكاميرا...' : 'تشغيل الكاميرا'}</span>
                     </button>`
                  : `<button type="button" class="btn btn-outline btn-block" id="ai-lab-stop-cam-btn">
                       <i data-lucide="video-off"></i>
                       <span>إيقاف الكاميرا مؤقتاً</span>
                     </button>`
              }
            </div>

            <div id="ai-lab-model-status" class="ai-model-status">
              ${
                labState.modelStatus === 'loading'
                  ? '⏳ جاري تجهيز نموذج الرؤية الذكي...'
                  : labState.modelStatus === 'ready'
                  ? '✅ المحرك الذكي جاهز للعمل!'
                  : '🔒 جميع الصور تُعالج محلياً على جهازك ولا تُرفع لأي خادم.'
              }
            </div>

            ${
              labState.cameraError
                ? `<div class="ai-lab-error" role="alert">⚠️ ${esc(labState.cameraError)}</div>`
                : ''
            }
          </div>

          <!-- Two Colorful Training Cards -->
          <div class="ai-classes-grid">
            ${[0, 1]
              .map((idx) => {
                const isFirst = idx === 0;
                const theme = isFirst ? 'blue' : 'purple';
                const btnText = isFirst ? 'التقاط صور للحركة الأولى' : 'التقاط صور للحركة الثانية';
                return `
                  <div class="ai-class-card ${theme}">
                    <div class="ai-class-card-head">
                      <span class="ai-class-tag">${isFirst ? 'الحركة 1' : 'الحركة 2'}</span>
                      <span class="ai-class-counter" id="ai-lab-count-${idx}">عدد الصور: ${labState.counts[idx]}</span>
                    </div>

                    <label class="ai-class-label" for="ai-lab-name-${idx}">اسم الحركة (قابل للتعديل):</label>
                    <input type="text" class="ai-class-name-input" id="ai-lab-name-${idx}" data-class-name="${idx}" value="${esc(labState.classNames[idx])}" />

                    <div class="ai-thumbs-strip" id="ai-lab-thumbs-${idx}">
                      ${
                        labState.thumbs[idx].length === 0
                          ? '<span class="ai-thumb-empty">لم يتم التقاط صور بعد</span>'
                          : labState.thumbs[idx]
                              .map((src) => `<img src="${src}" class="ai-lab-thumb" alt="عينة تدريب" />`)
                              .join('')
                      }
                    </div>

                    <div class="ai-class-actions">
                      <button type="button" class="btn btn-sm ${isFirst ? 'btn-primary' : 'btn-yellow'}" data-capture-class="${idx}" ${!labState.cameraActive ? 'disabled' : ''}>
                        <i data-lucide="camera"></i>
                        <span>${btnText}</span>
                      </button>
                      <button type="button" class="btn btn-sm btn-outline" data-clear-class="${idx}" ${labState.counts[idx] === 0 ? 'disabled' : ''}>
                        <span>مسح الصور</span>
                      </button>
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>

        <!-- Step 2 & 3: Training & Live Prediction -->
        <div class="ai-lab-step-title" style="margin-top:20px;">
          <span class="ai-step-num">2</span>
          <strong>التدريب (Training) والتوقع المباشر (Prediction)</strong>
        </div>

        <div class="ai-train-panel">
          <div class="ai-train-controls">
            <button type="button" class="btn btn-lg btn-mint" id="ai-lab-train-btn" ${!readyToTrain || labState.isTrainingAnim ? 'disabled' : ''}>
              <span>${labState.isTrainingAnim ? 'جاري التدريب...' : 'درّب الذكاء الاصطناعي الآن 🚀'}</span>
            </button>
            <span id="ai-lab-readiness-hint" class="ai-readiness-hint">
              ${
                readyToTrain
                  ? 'ممتاز! الصور جاهزة الآن — اضغط لتدريب الذكاء الاصطناعي!'
                  : `التقط ${MIN_SAMPLES} صور على الأقل لكل حركة لتفعيل التدريب (${labState.counts[0]}/${MIN_SAMPLES} و ${labState.counts[1]}/${MIN_SAMPLES})`
              }
            </span>
          </div>

          ${
            labState.isTrainingAnim
              ? `<div class="ai-training-loader">
                   <div class="spinner" aria-hidden="true"></div>
                   <span>جاري تحليل الصور واكتشاف الأنماط...</span>
                 </div>`
              : ''
          }

          ${
            labState.isTrained
              ? `<div class="ai-prediction-box">
                   <div id="ai-lab-winner-badge" class="ai-winner-badge">
                     ${
                       labState.winnerIndex !== null
                         ? `الذكاء الاصطناعي يتوقع: ${esc(labState.classNames[labState.winnerIndex])} 🎉`
                         : 'قرّب إيدك من الكاميرا ليبدأ التوقع المباشر!'
                     }
                   </div>

                   <div class="ai-prob-bars">
                     ${[0, 1]
                       .map(
                         (idx) => `
                           <div class="ai-prob-row">
                             <div class="ai-prob-head">
                               <strong id="ai-lab-pred-name-${idx}">${esc(labState.classNames[idx])}</strong>
                               <span id="ai-lab-pct-${idx}">${labState.probabilities[idx] || 0}%</span>
                             </div>
                             <div class="progress-track">
                               <div id="ai-lab-bar-${idx}" class="progress-fill ${idx === 0 ? 'bar-blue' : 'bar-purple'}" style="width:${labState.probabilities[idx] || 0}%"></div>
                             </div>
                           </div>
                         `
                       )
                       .join('')}
                   </div>

                   <div class="ai-smart-tip">
                     💡 <strong>تلميح ذكي:</strong> لو البرنامج اتلخبط، جرب تاخد صور أوضح ومن زوايا مختلفة!
                   </div>
                 </div>`
              : ''
          }
        </div>
      </div>
    `;

    // Bind events
    const startCamBtn = document.getElementById('ai-lab-start-cam-btn');
    if (startCamBtn) startCamBtn.addEventListener('click', startCamera);

    const stopCamBtn = document.getElementById('ai-lab-stop-cam-btn');
    if (stopCamBtn) {
      stopCamBtn.addEventListener('click', () => {
        stopCamera();
        renderLabUI();
      });
    }

    host.querySelectorAll('[data-class-name]').forEach((inp) => {
      inp.addEventListener('input', (e) => {
        const idx = Number(e.target.dataset.className);
        labState.classNames[idx] = e.target.value || `الحركة ${idx + 1}`;
        updatePredictionDOM();
      });
    });

    host.querySelectorAll('[data-capture-class]').forEach((btn) => {
      btn.addEventListener('click', () => captureSample(Number(btn.dataset.captureClass)));
    });

    host.querySelectorAll('[data-clear-class]').forEach((btn) => {
      btn.addEventListener('click', () => clearClassSamples(Number(btn.dataset.clearClass)));
    });

    const trainBtn = document.getElementById('ai-lab-train-btn');
    if (trainBtn) trainBtn.addEventListener('click', trainModel);

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function mount(options = {}) {
    labState.onTrainingComplete = typeof options.onTrainingComplete === 'function' ? options.onTrainingComplete : null;
    labState.alreadyCompletedBefore = Boolean(options.alreadyCompleted);
    if (typeof options.escapeHtml === 'function') {
      labState.escapeHtml = options.escapeHtml;
    }
    renderLabUI();
    ensureVideoAttached();
  }

  return {
    mount,
    unmount
  };
})();
