/* ==========================================================================
   TAMAYYUZ | التميّز — Interactive 8-Island Adventure Map & Concept SVGs
   ========================================================================== */

window.TAMAYYUZ_MAP = (() => {
  function getIslandState(lesson, progress) {
    const DATA = window.TAMAYYUZ_DATA;
    const sessionRow = progress.sessionsByNum && progress.sessionsByNum[lesson.id];
    if (sessionRow) {
      if (!lesson.isAvailable || sessionRow.status === 'locked') return 'locked';
      if (sessionRow.status === 'completed' || (progress.completedLessons || []).includes(lesson.id)) return 'completed';
      if (sessionRow.status === 'unlocked') return 'unlocked';
      return 'locked';
    }
    const manualLocked = (progress.manuallyLockedLessons || []).includes(lesson.id);
    if (manualLocked) return 'locked';
    const isCompleted = progress.completedLessons.includes(lesson.id);
    const isUnlocked = DATA.isLessonUnlocked(lesson.id, progress) && lesson.isAvailable;
    if (isCompleted) return 'completed';
    if (isUnlocked) return 'unlocked';
    return 'locked';
  }

  function renderWorldMapSVG(progress) {
    const { LESSONS } = window.TAMAYYUZ_DATA;

    // Winding path segments between the 8 islands
    let pathSegments = '';
    for (let i = 0; i < LESSONS.length - 1; i++) {
      const a = LESSONS[i].mapPos;
      const b = LESSONS[i + 1].mapPos;
      const midX = (a.x + b.x) / 2;
      const curveOffset = i % 2 === 0 ? -48 : 48;
      const ctrlY = (a.y + b.y) / 2 + curveOffset;
      const segDone = progress.completedLessons.includes(LESSONS[i].id);

      pathSegments += `
        <path
          d="M ${a.x} ${a.y} Q ${midX} ${ctrlY}, ${b.x} ${b.y}"
          fill="none"
          stroke="${segDone ? '#FACC15' : 'rgba(255,255,255,0.42)'}"
          stroke-width="${segDone ? 6 : 4}"
          stroke-dasharray="${segDone ? '12 6' : '9 9'}"
          stroke-linecap="round"
        />
      `;
    }

    // Islands nodes
    const islandNodes = LESSONS.map((lesson) => {
      const state = getIslandState(lesson, progress);
      const { x, y } = lesson.mapPos;
      const isCurrent = state === 'unlocked' && !progress.completedLessons.includes(lesson.id);

      const islandFill =
        state === 'completed'
          ? '#34D399'
          : state === 'unlocked'
          ? lesson.themeColor
          : '#64748B';

      const shoreFill =
        state === 'locked' ? '#94A3B8' : '#FDE68A';

      const opacityAttr = state === 'locked' ? 'opacity="0.72"' : 'opacity="1"';

      const pulseRing = isCurrent
        ? `<circle cx="0" cy="-6" r="48" fill="none" stroke="#FACC15" stroke-width="4" class="island-pulse" />`
        : '';

      const statusBadge =
        state === 'completed'
          ? `<g transform="translate(26, -34)">
               <circle cx="0" cy="0" r="13" fill="#10B981" stroke="#FFFFFF" stroke-width="2.5"/>
               <path d="M-5 0 L-1.5 3.5 L5.5 -3.5" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
             </g>`
          : state === 'locked'
          ? `<g transform="translate(26, -34)">
               <circle cx="0" cy="0" r="13" fill="#14213D" stroke="#CBD5E1" stroke-width="2"/>
               <rect x="-4.5" y="-1" width="9" height="7" rx="1.8" fill="#FACC15"/>
               <path d="M-3 -1 V-3.5 A3 3 0 0 1 3 -3.5 V-1" fill="none" stroke="#FACC15" stroke-width="1.8"/>
             </g>`
          : `<g transform="translate(26, -34)">
               <circle cx="0" cy="0" r="13" fill="#FACC15" stroke="#14213D" stroke-width="2"/>
               <text x="0" y="4" text-anchor="middle" font-size="11" font-weight="900" fill="#14213D">★</text>
             </g>`;

      const floatClass = state === 'unlocked' ? 'island-float' : '';

      // Split long Arabic lesson titles naturally at word boundaries
      const words = lesson.titleAr.split(' ');
      let line1 = lesson.titleAr;
      let line2 = '';
      if (lesson.titleAr.length > 23 && words.length > 2) {
        const mid = Math.ceil(words.length / 2);
        line1 = words.slice(0, mid).join(' ');
        line2 = words.slice(mid).join(' ');
      }

      return `
        <g class="island-node" data-lesson-id="${lesson.id}" transform="translate(${x}, ${y})" ${opacityAttr} role="button" tabindex="0" aria-label="جزيرة ${lesson.titleAr}">
          <g class="${floatClass}">
            ${pulseRing}
            <!-- Ocean Shadow -->
            <ellipse cx="0" cy="14" rx="52" ry="20" fill="rgba(20, 33, 61, 0.22)" />
            <!-- Sandy Shore -->
            <ellipse class="island-hitbox" cx="0" cy="6" rx="48" ry="20" fill="${shoreFill}" stroke="#FFFFFF" stroke-width="2.5" />
            <!-- Lush Island Top -->
            <ellipse cx="0" cy="-2" rx="38" ry="16" fill="${islandFill}" />

            <!-- Floating Emblem Disc -->
            <circle cx="0" cy="-20" r="24" fill="#FFFFFF" stroke="${state === 'completed' ? '#34D399' : state === 'unlocked' ? '#FACC15' : '#CBD5E1'}" stroke-width="3.5" />
            <text x="0" y="-12" text-anchor="middle" font-size="22">${lesson.emoji}</text>

            ${statusBadge}

            <!-- Label Pill -->
            <g transform="translate(0, 36)">
              ${
                line2
                  ? `<rect x="-86" y="0" width="172" height="54" rx="12" fill="${state === 'locked' ? 'rgba(20,33,61,0.82)' : '#14213D'}" stroke="${state === 'unlocked' ? '#FACC15' : 'rgba(255,255,255,0.28)'}" stroke-width="1.8" />
                     <text x="0" y="16" text-anchor="middle" font-size="10.5" font-weight="800" fill="${state === 'completed' ? '#34D399' : state === 'unlocked' ? '#FACC15' : '#CBD5E1'}">الدرس ${lesson.id}</text>
                     <text x="0" y="32" text-anchor="middle" font-size="10.5" font-weight="800" fill="#FFFFFF">${line1}</text>
                     <text x="0" y="46" text-anchor="middle" font-size="10.5" font-weight="800" fill="#FFFFFF">${line2}</text>`
                  : `<rect x="-84" y="0" width="168" height="44" rx="12" fill="${state === 'locked' ? 'rgba(20,33,61,0.82)' : '#14213D'}" stroke="${state === 'unlocked' ? '#FACC15' : 'rgba(255,255,255,0.28)'}" stroke-width="1.8" />
                     <text x="0" y="17" text-anchor="middle" font-size="10.5" font-weight="800" fill="${state === 'completed' ? '#34D399' : state === 'unlocked' ? '#FACC15' : '#CBD5E1'}">الدرس ${lesson.id}</text>
                     <text x="0" y="34" text-anchor="middle" font-size="11" font-weight="800" fill="#FFFFFF">${line1}</text>`
              }
            </g>
          </g>
        </g>
      `;
    }).join('');

    return `
      <svg viewBox="0 0 1200 520" class="world-map-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="خريطة مغامرات التميز ذات الثماني جزر">
        <defs>
          <linearGradient id="oceanGrad" x1="0" y1="0" x2="1200" y2="520" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#0284C7"/>
            <stop offset="50%" stop-color="#2563EB"/>
            <stop offset="100%" stop-color="#4F46E5"/>
          </linearGradient>
        </defs>

        <rect width="1200" height="520" rx="26" fill="url(#oceanGrad)" />

        <!-- Decorative Ocean Waves -->
        <g stroke="rgba(255,255,255,0.16)" stroke-width="3" fill="none" stroke-linecap="round">
          <path d="M60 90 Q85 78 110 90 T160 90" />
          <path d="M310 140 Q335 128 360 140 T410 140" />
          <path d="M740 110 Q765 98 790 110 T840 110" />
          <path d="M510 465 Q535 453 560 465 T610 465" />
          <path d="M1010 460 Q1035 448 1060 460 T1110 460" />
        </g>

        <!-- Decorative Soft Clouds -->
        <g fill="rgba(255,255,255,0.18)">
          <ellipse cx="180" cy="64" rx="46" ry="16" />
          <ellipse cx="205" cy="56" rx="28" ry="14" />
          <ellipse cx="620" cy="68" rx="52" ry="16" />
          <ellipse cx="645" cy="59" rx="30" ry="14" />
          <ellipse cx="940" cy="75" rx="44" ry="15" />
        </g>

        <!-- Compass Rose -->
        <g transform="translate(80, 74)">
          <circle cx="0" cy="0" r="30" fill="rgba(20,33,61,0.35)" stroke="rgba(255,255,255,0.35)" stroke-width="2" />
          <polygon points="0,-22 5,-5 0,0 -5,-5" fill="#FACC15" />
          <polygon points="0,22 5,5 0,0 -5,5" fill="#FFFFFF" />
          <polygon points="-22,0 -5,-5 0,0 -5,5" fill="#CBD5E1" />
          <polygon points="22,0 5,-5 0,0 5,5" fill="#CBD5E1" />
          <text x="0" y="-25" text-anchor="middle" font-size="9" font-weight="900" fill="#FACC15">N</text>
        </g>

        <!-- Winding Adventure Trail -->
        ${pathSegments}

        <!-- 8 Islands -->
        ${islandNodes}
      </svg>
    `;
  }

  function renderMiniMapSVG(progress) {
    const { LESSONS } = window.TAMAYYUZ_DATA;

    // 8 floating islands arranged in an S-curve matching the adventure map:
    // Top row right-to-left (1 -> 2 -> 3 -> 4), bottom row left-to-right (5 -> 6 -> 7 -> 8)
    const coords = [
      { x: 645, y: 102 },
      { x: 465, y: 86 },
      { x: 285, y: 98 },
      { x: 112, y: 120 },
      { x: 112, y: 266 },
      { x: 285, y: 248 },
      { x: 465, y: 264 },
      { x: 645, y: 254 }
    ];

    let paths = '';
    for (let i = 0; i < coords.length - 1; i++) {
      const a = coords[i];
      const b = coords[i + 1];
      const done = progress.completedLessons.includes(LESSONS[i].id);
      let d = '';
      if (i === 3) {
        // S-curve turn from Island 4 (top-left) down to Island 5 (bottom-left)
        d = `M ${a.x} ${a.y + 18} C ${a.x - 42} ${a.y + 72}, ${b.x - 42} ${b.y - 72}, ${b.x} ${b.y - 18}`;
      } else {
        const midX = (a.x + b.x) / 2;
        const midY = (a.y + b.y) / 2 + (i % 2 === 0 ? -18 : 16);
        d = `M ${a.x} ${a.y} Q ${midX} ${midY}, ${b.x} ${b.y}`;
      }
      paths += `
        <path d="${d}" fill="none" stroke="${done ? '#FDE047' : 'rgba(255,255,255,0.82)'}" stroke-width="4.5" stroke-dasharray="9 8" stroke-linecap="round"/>
      `;
    }

    const islands = LESSONS.map((lesson, idx) => {
      const pos = coords[idx] || { x: 100, y: 100 };
      const st = getIslandState(lesson, progress);
      const isDone = st === 'completed';
      const isUnlocked = st === 'unlocked';

      const grassTop = isDone ? '#6FD053' : isUnlocked ? '#82D966' : '#8EB58E';
      const grassSide = isDone ? '#4EA637' : isUnlocked ? '#5EB844' : '#6F926F';
      const shore = isDone || isUnlocked ? '#F3D28A' : '#CBD5E1';
      const opacity = st === 'locked' ? '0.86' : '1';

      const statusBadge = isDone
        ? `<g transform="translate(36, -34)">
             <circle cx="0" cy="0" r="13" fill="#22C55E" stroke="#FFFFFF" stroke-width="2.5"/>
             <path d="M-5 0 L-1.5 3.8 L5.5 -3.8" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
           </g>`
        : isUnlocked
        ? `<g transform="translate(36, -34)">
             <circle cx="0" cy="0" r="13" fill="#FACC15" stroke="#FFFFFF" stroke-width="2.5"/>
             <text x="0" y="4" text-anchor="middle" font-size="11" font-weight="900" fill="#14213D">★</text>
           </g>`
        : `<g transform="translate(36, -34)">
             <circle cx="0" cy="0" r="13" fill="#94A3B8" stroke="#FFFFFF" stroke-width="2.5"/>
             <rect x="-4.5" y="-1" width="9" height="7" rx="1.8" fill="#FFFFFF"/>
             <path d="M-3 -1 V-3.5 A3 3 0 0 1 3 -3.5 V-1" fill="none" stroke="#FFFFFF" stroke-width="1.8"/>
           </g>`;

      const MINI_TITLES = {
        1: 'العالم الرقمي',
        2: 'يعني إيه ذكاء اصطناعي؟',
        3: 'كيف نتحدث مع الذكاء؟',
        4: 'هل نصدق كل شيء؟',
        5: 'الذكاء المبدع',
        6: 'من فكرة لمشروع',
        7: 'التكنولوجيا بأمان',
        8: 'التحدي النهائي'
      };
      const shortTitle = MINI_TITLES[lesson.id] || (lesson.titleAr.length > 22 ? `${lesson.titleAr.slice(0, 20)}...` : lesson.titleAr);

      return `
        <g transform="translate(${pos.x}, ${pos.y})" opacity="${opacity}">
          ${
            isUnlocked
              ? `<ellipse cx="0" cy="6" rx="68" ry="30" fill="none" stroke="#FDE047" stroke-width="3" stroke-dasharray="6 4"/>`
              : ''
          }
          <!-- Calm water ripple -->
          <ellipse cx="0" cy="14" rx="62" ry="22" fill="rgba(255,255,255,0.22)" />
          <!-- Sandy shore -->
          <ellipse cx="0" cy="8" rx="56" ry="20" fill="${shore}" stroke="#FFFFFF" stroke-width="2" />
          <!-- Island grass base -->
          <ellipse cx="0" cy="1" rx="48" ry="17" fill="${grassSide}" />
          <ellipse cx="0" cy="-3" rx="46" ry="16" fill="${grassTop}" />
          <!-- Tiny tree accent -->
          <circle cx="-32" cy="-14" r="6.5" fill="#3B8E32"/>
          <circle cx="33" cy="-12" r="5" fill="#46A03B"/>

          <!-- Floating lesson emblem -->
          <circle cx="0" cy="-22" r="20" fill="#FFFFFF" stroke="${isDone ? '#22C55E' : isUnlocked ? '#FACC15' : '#CBD5E1'}" stroke-width="3" />
          <text x="0" y="-14" text-anchor="middle" font-size="20">${lesson.emoji}</text>

          ${statusBadge}

          <!-- Cream title pill + number circle -->
          <g transform="translate(0, 26)">
            <rect x="-72" y="-11" width="144" height="24" rx="12" fill="#FFFDF5" stroke="#E2D5B5" stroke-width="1.4" />
            <circle cx="56" cy="1" r="10.5" fill="${isDone ? '#34D399' : isUnlocked ? '#FACC15' : '#CBD5E1'}" />
            <text x="56" y="5" text-anchor="middle" font-size="11" font-weight="900" fill="#14213D">${lesson.id}</text>
            <text x="-8" y="5" text-anchor="middle" font-size="10.2" font-weight="800" fill="#1E3A5F">${shortTitle}</text>
          </g>
        </g>
      `;
    }).join('');

    return `
      <svg viewBox="0 0 760 350" style="width:100%;height:auto;display:block;border-radius:20px;" xmlns="http://www.w3.org/2000/svg" aria-label="خريطة المغامرة ذات الثماني جزر">
        <defs>
          <linearGradient id="miniCalmOcean" x1="0" y1="0" x2="0" y2="350" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#60B6ED"/>
            <stop offset="55%" stop-color="#3F9BE2"/>
            <stop offset="100%" stop-color="#2B84CE"/>
          </linearGradient>
        </defs>

        <rect width="760" height="350" rx="22" fill="url(#miniCalmOcean)" />

        <!-- Soft horizon clouds -->
        <g fill="rgba(255,255,255,0.72)">
          <ellipse cx="145" cy="18" rx="38" ry="12"/>
          <ellipse cx="170" cy="14" rx="24" ry="10"/>
          <ellipse cx="595" cy="20" rx="44" ry="13"/>
          <ellipse cx="624" cy="15" rx="26" ry="10"/>
          <ellipse cx="420" cy="342" rx="42" ry="12"/>
          <ellipse cx="120" cy="340" rx="34" ry="11"/>
        </g>

        <!-- Gentle ocean waves -->
        <g stroke="rgba(255,255,255,0.22)" stroke-width="2.5" fill="none" stroke-linecap="round">
          <path d="M190 56 Q208 48 226 56 T262 56" />
          <path d="M530 172 Q548 164 566 172 T602 172" />
          <path d="M210 178 Q228 170 246 178 T282 178" />
          <path d="M350 315 Q368 307 386 315 T422 315" />
        </g>

        <!-- Center decorative tiny lighthouse islet -->
        <g transform="translate(380, 176)" opacity="0.9">
          <ellipse cx="0" cy="8" rx="16" ry="7" fill="#F3D28A"/>
          <ellipse cx="0" cy="4" rx="12" ry="5" fill="#75C953"/>
          <rect x="-3" y="-12" width="6" height="16" rx="2" fill="#FFFFFF"/>
          <polygon points="-4,-12 4,-12 0,-18" fill="#EF4444"/>
        </g>

        ${paths}
        ${islands}
      </svg>
    `;
  }

  function renderConceptSVG(type) {
    const svgs = {
      ipo: `
        <svg viewBox="0 0 220 68" width="210" height="64">
          <rect x="6" y="16" width="56" height="36" rx="10" fill="#DBEAFE" stroke="#3B82F6" stroke-width="2"/>
          <text x="34" y="38" text-anchor="middle" font-size="11" font-weight="800" fill="#14213D">Input</text>
          <path d="M68 34 H82" stroke="#14213D" stroke-width="2.5" stroke-linecap="round"/>
          <rect x="84" y="12" width="52" height="44" rx="12" fill="#EDE9FE" stroke="#8B5CF6" stroke-width="2"/>
          <text x="110" y="38" text-anchor="middle" font-size="11" font-weight="800" fill="#14213D">CPU</text>
          <path d="M140 34 H154" stroke="#14213D" stroke-width="2.5" stroke-linecap="round"/>
          <rect x="156" y="16" width="58" height="36" rx="10" fill="#D1FAE5" stroke="#10B981" stroke-width="2"/>
          <text x="185" y="38" text-anchor="middle" font-size="11" font-weight="800" fill="#14213D">Output</text>
        </svg>`,
      binary: `
        <svg viewBox="0 0 200 68" width="190" height="64">
          <rect x="15" y="12" width="170" height="44" rx="12" fill="#14213D"/>
          <text x="100" y="40" text-anchor="middle" font-size="18" font-weight="900" fill="#34D399" letter-spacing="4">01011001</text>
        </svg>`,
      network: `
        <svg viewBox="0 0 200 68" width="190" height="64">
          <line x1="45" y1="34" x2="100" y2="18" stroke="#3B82F6" stroke-width="2.5"/>
          <line x1="100" y1="18" x2="155" y2="34" stroke="#8B5CF6" stroke-width="2.5"/>
          <line x1="45" y1="34" x2="100" y2="52" stroke="#10B981" stroke-width="2.5"/>
          <line x1="100" y1="52" x2="155" y2="34" stroke="#3B82F6" stroke-width="2.5"/>
          <circle cx="45" cy="34" r="11" fill="#3B82F6"/>
          <circle cx="100" cy="18" r="11" fill="#8B5CF6"/>
          <circle cx="155" cy="34" r="11" fill="#34D399"/>
          <circle cx="100" cy="52" r="11" fill="#FACC15"/>
        </svg>`,
      ai_brain: `
        <svg viewBox="0 0 200 68" width="190" height="64">
          <rect x="64" y="10" width="72" height="48" rx="14" fill="#EFF6FF" stroke="#3B82F6" stroke-width="2.5"/>
          <circle cx="88" cy="30" r="5" fill="#8B5CF6"/>
          <circle cx="112" cy="30" r="5" fill="#8B5CF6"/>
          <path d="M88 44 Q100 50 112 44" stroke="#14213D" stroke-width="2.5" fill="none" stroke-linecap="round"/>
          <line x1="100" y1="10" x2="100" y2="2" stroke="#FACC15" stroke-width="3"/>
          <circle cx="100" cy="3" r="3.5" fill="#FACC15"/>
        </svg>`,
      ml_data: `
        <svg viewBox="0 0 210 68" width="200" height="64">
          <rect x="12" y="14" width="44" height="40" rx="8" fill="#FEF9C3" stroke="#F59E0B" stroke-width="2"/>
          <text x="34" y="38" text-anchor="middle" font-size="11" font-weight="800" fill="#92400E">Data</text>
          <path d="M62 34 H82" stroke="#14213D" stroke-width="2.5"/>
          <circle cx="105" cy="34" r="20" fill="#EDE9FE" stroke="#8B5CF6" stroke-width="2.5"/>
          <text x="105" y="38" text-anchor="middle" font-size="11" font-weight="800" fill="#5B21B6">Train</text>
          <path d="M130 34 H150" stroke="#14213D" stroke-width="2.5"/>
          <rect x="154" y="14" width="46" height="40" rx="8" fill="#D1FAE5" stroke="#10B981" stroke-width="2"/>
          <text x="177" y="38" text-anchor="middle" font-size="11" font-weight="800" fill="#065F46">Smart</text>
        </svg>`,
      patterns: `
        <svg viewBox="0 0 200 68" width="190" height="64">
          <circle cx="38" cy="34" r="12" fill="#3B82F6"/>
          <rect x="66" y="22" width="24" height="24" rx="5" fill="#8B5CF6"/>
          <circle cx="116" cy="34" r="12" fill="#3B82F6"/>
          <rect x="144" y="22" width="24" height="24" rx="5" fill="#FACC15" stroke="#14213D" stroke-width="2" stroke-dasharray="3 2"/>
        </svg>`,
      prompt_role: `
        <svg viewBox="0 0 200 68" width="190" height="64">
          <rect x="20" y="14" width="160" height="40" rx="12" fill="#EDE9FE" stroke="#8B5CF6" stroke-width="2"/>
          <text x="100" y="39" text-anchor="middle" font-size="13" font-weight="800" fill="#4C1D95">🎭 Role + 🎯 Task</text>
        </svg>`,
      prompt_context: `
        <svg viewBox="0 0 200 68" width="190" height="64">
          <rect x="20" y="14" width="160" height="40" rx="12" fill="#DBEAFE" stroke="#3B82F6" stroke-width="2"/>
          <text x="100" y="39" text-anchor="middle" font-size="13" font-weight="800" fill="#1E3A8A">🧒 Context & Age</text>
        </svg>`,
      prompt_format: `
        <svg viewBox="0 0 200 68" width="190" height="64">
          <rect x="20" y="14" width="160" height="40" rx="12" fill="#D1FAE5" stroke="#10B981" stroke-width="2"/>
          <text x="100" y="39" text-anchor="middle" font-size="13" font-weight="800" fill="#065F46">📋 List / Table / Story</text>
        </svg>`,
      hallucination: `
        <svg viewBox="0 0 200 68" width="190" height="64">
          <rect x="24" y="14" width="152" height="40" rx="12" fill="#FEF2F2" stroke="#EF4444" stroke-width="2"/>
          <text x="100" y="39" text-anchor="middle" font-size="13" font-weight="800" fill="#991B1B">🤖💭 Fake Fact Alert!</text>
        </svg>`,
      factcheck: `
        <svg viewBox="0 0 200 68" width="190" height="64">
          <rect x="24" y="14" width="152" height="40" rx="12" fill="#ECFDF5" stroke="#10B981" stroke-width="2"/>
          <text x="100" y="39" text-anchor="middle" font-size="13" font-weight="800" fill="#065F46">🔍 Verify Sources ✓</text>
        </svg>`,
      bias: `
        <svg viewBox="0 0 200 68" width="190" height="64">
          <rect x="24" y="14" width="152" height="40" rx="12" fill="#FEFCE8" stroke="#F59E0B" stroke-width="2"/>
          <text x="100" y="39" text-anchor="middle" font-size="13" font-weight="800" fill="#92400E">⚖️ Check Balance</text>
        </svg>`,
      brainstorm: `
        <svg viewBox="0 0 200 68" width="190" height="64">
          <circle cx="52" cy="34" r="16" fill="#FEF9C3" stroke="#FACC15" stroke-width="2"/>
          <text x="52" y="39" text-anchor="middle" font-size="14">💡</text>
          <path d="M72 34 H92" stroke="#8B5CF6" stroke-width="2.5" stroke-dasharray="3 2"/>
          <rect x="96" y="16" width="84" height="36" rx="10" fill="#F5F3FF" stroke="#8B5CF6" stroke-width="2"/>
          <text x="138" y="39" text-anchor="middle" font-size="11.5" font-weight="800" fill="#5B21B6">5+ Ideas ✨</text>
        </svg>`,
      organize: `
        <svg viewBox="0 0 200 68" width="190" height="64">
          <rect x="20" y="12" width="160" height="12" rx="4" fill="#DBEAFE" stroke="#3B82F6" stroke-width="1.5"/>
          <rect x="20" y="28" width="120" height="12" rx="4" fill="#EDE9FE" stroke="#8B5CF6" stroke-width="1.5"/>
          <rect x="20" y="44" width="140" height="12" rx="4" fill="#D1FAE5" stroke="#10B981" stroke-width="1.5"/>
        </svg>`,
      blueprint: `
        <svg viewBox="0 0 200 68" width="190" height="64">
          <rect x="16" y="12" width="168" height="44" rx="10" fill="#1E3A8A"/>
          <path d="M26 24 H174 M26 36 H140 M26 46 H110" stroke="#93C5FD" stroke-width="2" stroke-dasharray="4 3"/>
          <circle cx="162" cy="40" r="9" fill="#FACC15"/>
        </svg>`,
      structure: `
        <svg viewBox="0 0 200 68" width="190" height="64">
          <rect x="12" y="16" width="42" height="36" rx="8" fill="#FCE7F3" stroke="#EC4899" stroke-width="2"/>
          <text x="33" y="38" text-anchor="middle" font-size="10" font-weight="800" fill="#9D174D">Intro</text>
          <path d="M58 34 H72" stroke="#14213D" stroke-width="2"/>
          <rect x="74" y="16" width="52" height="36" rx="8" fill="#EDE9FE" stroke="#8B5CF6" stroke-width="2"/>
          <text x="100" y="38" text-anchor="middle" font-size="10" font-weight="800" fill="#5B21B6">Core</text>
          <path d="M130 34 H144" stroke="#14213D" stroke-width="2"/>
          <rect x="146" y="16" width="42" height="36" rx="8" fill="#D1FAE5" stroke="#10B981" stroke-width="2"/>
          <text x="167" y="38" text-anchor="middle" font-size="10" font-weight="800" fill="#065F46">End</text>
        </svg>`,
      visuals: `
        <svg viewBox="0 0 200 68" width="190" height="64">
          <rect x="24" y="12" width="152" height="44" rx="12" fill="#EFF6FF" stroke="#3B82F6" stroke-width="2"/>
          <polygon points="48,46 70,24 92,46" fill="#34D399"/>
          <circle cx="116" cy="26" r="7" fill="#FACC15"/>
          <text x="148" y="38" text-anchor="middle" font-size="11" font-weight="800" fill="#1E3A8A">Visuals</text>
        </svg>`,
      polish: `
        <svg viewBox="0 0 200 68" width="190" height="64">
          <rect x="20" y="14" width="160" height="40" rx="12" fill="#FDF2F8" stroke="#EC4899" stroke-width="2"/>
          <text x="100" y="39" text-anchor="middle" font-size="12.5" font-weight="800" fill="#9D174D">✨ Check + Personal Touch</text>
        </svg>`,
      privacy: `
        <svg viewBox="0 0 200 68" width="190" height="64">
          <rect x="24" y="14" width="152" height="40" rx="12" fill="#ECFDF5" stroke="#10B981" stroke-width="2"/>
          <text x="100" y="39" text-anchor="middle" font-size="12.5" font-weight="800" fill="#065F46">🛡️ Keep Info Private</text>
        </svg>`,
      password: `
        <svg viewBox="0 0 200 68" width="190" height="64">
          <rect x="20" y="14" width="160" height="40" rx="12" fill="#14213D"/>
          <text x="100" y="39" text-anchor="middle" font-size="13" font-weight="800" fill="#FACC15">🔑 S#k9!Xp@20</text>
        </svg>`,
      responsible: `
        <svg viewBox="0 0 200 68" width="190" height="64">
          <rect x="20" y="14" width="160" height="40" rx="12" fill="#EFF6FF" stroke="#3B82F6" stroke-width="2"/>
          <text x="100" y="39" text-anchor="middle" font-size="12" font-weight="800" fill="#1E3A8A">🧠 My Brain + 🤖 Helper</text>
        </svg>`,
      boss_prompt: `
        <svg viewBox="0 0 200 68" width="190" height="64">
          <rect x="20" y="14" width="160" height="40" rx="12" fill="#EDE9FE" stroke="#8B5CF6" stroke-width="2"/>
          <text x="100" y="39" text-anchor="middle" font-size="12.5" font-weight="800" fill="#4C1D95">🪄 Prompt + 🔍 Check</text>
        </svg>`,
      boss_safe: `
        <svg viewBox="0 0 200 68" width="190" height="64">
          <rect x="20" y="14" width="160" height="40" rx="12" fill="#ECFDF5" stroke="#10B981" stroke-width="2"/>
          <text x="100" y="39" text-anchor="middle" font-size="12.5" font-weight="800" fill="#065F46">🔐 Safe Innovation</text>
        </svg>`,
      boss_trophy: `
        <svg viewBox="0 0 200 68" width="190" height="64">
          <rect x="20" y="14" width="160" height="40" rx="12" fill="#FEFCE8" stroke="#F59E0B" stroke-width="2"/>
          <text x="100" y="39" text-anchor="middle" font-size="12.5" font-weight="800" fill="#92400E">🏆 Final Graduation</text>
        </svg>`
    };
    return svgs[type] || svgs.ipo;
  }

  return {
    getIslandState,
    renderWorldMapSVG,
    renderMiniMapSVG,
    renderConceptSVG
  };
})();
