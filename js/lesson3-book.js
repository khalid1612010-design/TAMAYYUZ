/* ==========================================================================
   TAMAYYUZ | التميّز — Lesson 3 Interactive 4-Screen Book & Illustrations
   ("إزاي أتكلم مع الذكاء الاصطناعي؟")
   ========================================================================== */

window.TAMAYYUZ_LESSON3 = (() => {
  // Custom Kid-Friendly SVG Illustrations matching Lesson 3 pages
  function svgVaguePrompt() {
    return `
      <svg viewBox="0 0 240 135" class="l3-illus-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="6" y="6" width="228" height="123" rx="18" fill="#FFF7ED"/>
        <!-- Question mark bubble -->
        <circle cx="198" cy="28" r="14" fill="#E0F2FE" stroke="#0284C7" stroke-width="2"/>
        <text x="198" y="34" text-anchor="middle" font-size="18" font-weight="900" fill="#0284C7">؟</text>
        <!-- Confused Robot -->
        <g transform="translate(145, 32)">
          <line x1="25" y1="0" x2="25" y2="9" stroke="#64748B" stroke-width="3" stroke-linecap="round"/>
          <circle cx="25" cy="-2" r="3.5" fill="#F97316"/>
          <rect x="5" y="9" width="40" height="30" rx="12" fill="#E2E8F0" stroke="#475569" stroke-width="2"/>
          <rect x="11" y="15" width="28" height="18" rx="7" fill="#0F172A"/>
          <circle cx="19" cy="23" r="2.6" fill="#38BDF8"/>
          <circle cx="31" cy="23" r="2.6" fill="#38BDF8"/>
          <path d="M20 29 H30" stroke="#94A3B8" stroke-width="2.2" stroke-linecap="round"/>
          <rect x="12" y="42" width="26" height="24" rx="9" fill="#CBD5E1" stroke="#475569" stroke-width="2"/>
          <path d="M5 48 Q-2 36 4 24" fill="none" stroke="#64748B" stroke-width="5" stroke-linecap="round"/>
        </g>
        <!-- Boy at laptop looking confused -->
        <g transform="translate(36, 36)">
          <circle cx="34" cy="24" r="19" fill="#FDE0C8" stroke="#9A3412" stroke-width="2"/>
          <path d="M16 20 C16 6, 52 6, 52 20 C46 14, 22 14, 16 20 Z" fill="#7C2D12"/>
          <circle cx="28" cy="24" r="2.4" fill="#1E293B"/>
          <circle cx="40" cy="24" r="2.4" fill="#1E293B"/>
          <path d="M30 33 Q34 30 38 33" fill="none" stroke="#9A3412" stroke-width="2" stroke-linecap="round"/>
          <path d="M16 44 Q34 39 52 44 L58 76 H10 Z" fill="#FB7185"/>
          <!-- Laptop -->
          <rect x="20" y="54" width="54" height="32" rx="5" fill="#94A3B8" stroke="#334155" stroke-width="2"/>
          <rect x="24" y="58" width="46" height="24" rx="3" fill="#E2E8F0"/>
          <line x1="12" y1="86" x2="82" y2="86" stroke="#475569" stroke-width="4" stroke-linecap="round"/>
        </g>
      </svg>
    `;
  }

  function svgSmartPrompt() {
    return `
      <svg viewBox="0 0 240 135" class="l3-illus-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="6" y="6" width="228" height="123" rx="18" fill="#EFF6FF"/>
        <!-- Space Cat Hologram Screen -->
        <g transform="translate(154, 14)">
          <rect x="0" y="0" width="68" height="52" rx="11" fill="#1E1B4B" stroke="#38BDF8" stroke-width="2.2"/>
          <circle cx="14" cy="12" r="1.5" fill="#FACC15"/>
          <circle cx="56" cy="14" r="1.8" fill="#FACC15"/>
          <circle cx="50" cy="40" r="1.5" fill="#FFFFFF"/>
          <circle cx="34" cy="27" r="15" fill="rgba(255,255,255,0.16)" stroke="#93C5FD" stroke-width="1.5"/>
          <!-- Cute Cat face in helmet -->
          <polygon points="24,20 27,12 31,18" fill="#F59E0B"/>
          <polygon points="44,20 41,12 37,18" fill="#F59E0B"/>
          <circle cx="34" cy="27" r="9.5" fill="#FBBF24"/>
          <circle cx="30.5" cy="26" r="1.7" fill="#1E293B"/>
          <circle cx="37.5" cy="26" r="1.7" fill="#1E293B"/>
          <path d="M32 30 Q34 32 36 30" fill="none" stroke="#9A3412" stroke-width="1.5" stroke-linecap="round"/>
        </g>
        <!-- Happy Robot -->
        <g transform="translate(114, 42)">
          <line x1="22" y1="0" x2="22" y2="8" stroke="#3B82F6" stroke-width="3" stroke-linecap="round"/>
          <circle cx="22" cy="-2" r="3.5" fill="#FACC15"/>
          <rect x="4" y="8" width="36" height="28" rx="11" fill="#FFFFFF" stroke="#2563EB" stroke-width="2"/>
          <rect x="9" y="13" width="26" height="17" rx="6" fill="#0F172A"/>
          <path d="M15 21 Q18 17 21 21" fill="none" stroke="#34D399" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M24 21 Q27 17 30 21" fill="none" stroke="#34D399" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M18 26 Q22 29 26 26" fill="none" stroke="#38BDF8" stroke-width="2" stroke-linecap="round"/>
          <rect x="10" y="38" width="24" height="22" rx="8" fill="#DBEAFE" stroke="#2563EB" stroke-width="2"/>
        </g>
        <!-- Smiling Boy at Laptop -->
        <g transform="translate(24, 36)">
          <circle cx="34" cy="24" r="19" fill="#FDE0C8" stroke="#9A3412" stroke-width="2"/>
          <path d="M16 20 C16 6, 52 6, 52 20 C45 13, 23 13, 16 20 Z" fill="#7C2D12"/>
          <circle cx="28" cy="23" r="2.4" fill="#1E293B"/>
          <circle cx="40" cy="23" r="2.4" fill="#1E293B"/>
          <path d="M28 31 Q34 37 40 31" fill="none" stroke="#9A3412" stroke-width="2.3" stroke-linecap="round"/>
          <path d="M16 44 Q34 39 52 44 L58 76 H10 Z" fill="#FACC15"/>
          <rect x="20" y="54" width="54" height="32" rx="5" fill="#94A3B8" stroke="#1E3A8A" stroke-width="2"/>
          <rect x="24" y="58" width="46" height="24" rx="3" fill="#DBEAFE"/>
          <line x1="12" y1="86" x2="82" y2="86" stroke="#1E3A8A" stroke-width="4" stroke-linecap="round"/>
        </g>
      </svg>
    `;
  }

  function svgChefRobotMascot() {
    return `
      <svg viewBox="0 0 92 92" width="76" height="76" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <!-- Chef Hat -->
        <path d="M26 26 C20 14, 34 6, 46 10 C58 6, 72 14, 66 26 Z" fill="#FFFFFF" stroke="#64748B" stroke-width="2"/>
        <rect x="28" y="24" width="36" height="8" rx="3" fill="#F1F5F9" stroke="#64748B" stroke-width="2"/>
        <!-- Head -->
        <rect x="22" y="31" width="48" height="32" rx="14" fill="#E0F2FE" stroke="#2563EB" stroke-width="2"/>
        <rect x="28" y="37" width="36" height="20" rx="8" fill="#0F172A"/>
        <circle cx="38" cy="46" r="3" fill="#38BDF8"/>
        <circle cx="54" cy="46" r="3" fill="#38BDF8"/>
        <path d="M40 52 Q46 56 52 52" fill="none" stroke="#34D399" stroke-width="2.2" stroke-linecap="round"/>
        <!-- Body + Wand -->
        <rect x="29" y="65" width="34" height="22" rx="10" fill="#FFFFFF" stroke="#2563EB" stroke-width="2"/>
        <line x1="16" y1="70" x2="8" y2="52" stroke="#92400E" stroke-width="3" stroke-linecap="round"/>
        <polygon points="8,44 10,49 15,50 11,53 12,58 8,55 4,58 5,53 1,50 6,49" fill="#FACC15"/>
      </svg>
    `;
  }

  function svgRoleRobot() {
    return `
      <svg viewBox="0 0 88 82" class="l3-ing-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <!-- Coach Cap -->
        <path d="M24 22 C24 10, 62 10, 62 22 Z" fill="#F97316" stroke="#9A3412" stroke-width="2"/>
        <rect x="46" y="19" width="24" height="5" rx="2.5" fill="#EA580C"/>
        <!-- Robot Head -->
        <rect x="22" y="23" width="44" height="30" rx="12" fill="#FFFFFF" stroke="#475569" stroke-width="2"/>
        <rect x="28" y="28" width="32" height="19" rx="7" fill="#0F172A"/>
        <circle cx="37" cy="37" r="2.8" fill="#38BDF8"/>
        <circle cx="51" cy="37" r="2.8" fill="#38BDF8"/>
        <!-- Body + Whistle -->
        <rect x="28" y="55" width="32" height="22" rx="9" fill="#E2E8F0" stroke="#475569" stroke-width="2"/>
        <circle cx="44" cy="65" r="4.5" fill="#FACC15" stroke="#B45309" stroke-width="1.5"/>
      </svg>
    `;
  }

  function svgTaskChecklist() {
    return `
      <svg viewBox="0 0 88 82" class="l3-ing-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="18" y="12" width="46" height="60" rx="9" fill="#FFFFFF" stroke="#3B82F6" stroke-width="2.5"/>
        <rect x="30" y="7" width="22" height="10" rx="4" fill="#93C5FD" stroke="#2563EB" stroke-width="2"/>
        <rect x="25" y="25" width="9" height="9" rx="2" fill="#D1FAE5" stroke="#10B981" stroke-width="1.8"/>
        <path d="M27 29 L29 31.5 L33 27" fill="none" stroke="#059669" stroke-width="1.8" stroke-linecap="round"/>
        <line x1="39" y1="29" x2="57" y2="29" stroke="#94A3B8" stroke-width="3" stroke-linecap="round"/>
        <rect x="25" y="40" width="9" height="9" rx="2" fill="#D1FAE5" stroke="#10B981" stroke-width="1.8"/>
        <path d="M27 44 L29 46.5 L33 42" fill="none" stroke="#059669" stroke-width="1.8" stroke-linecap="round"/>
        <line x1="39" y1="44" x2="57" y2="44" stroke="#94A3B8" stroke-width="3" stroke-linecap="round"/>
        <rect x="25" y="55" width="9" height="9" rx="2" fill="#EFF6FF" stroke="#93C5FD" stroke-width="1.8"/>
        <line x1="39" y1="59" x2="53" y2="59" stroke="#CBD5E1" stroke-width="3" stroke-linecap="round"/>
        <!-- Pencil -->
        <g transform="translate(64, 34) rotate(25)">
          <rect x="0" y="0" width="8" height="30" rx="2" fill="#FACC15" stroke="#B45309" stroke-width="1.5"/>
          <polygon points="0,30 8,30 4,37" fill="#FDE0C8" stroke="#B45309" stroke-width="1.2"/>
        </g>
      </svg>
    `;
  }

  function svgContextKid() {
    return `
      <svg viewBox="0 0 96 82" class="l3-ing-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <!-- Age Bubble -->
        <rect x="52" y="6" width="38" height="22" rx="8" fill="#FFFFFF" stroke="#10B981" stroke-width="2"/>
        <text x="71" y="21" text-anchor="middle" font-size="10.5" font-weight="900" fill="#065F46">10 سنين</text>
        <!-- Kid -->
        <circle cx="30" cy="30" r="16" fill="#FDE0C8" stroke="#9A3412" stroke-width="2"/>
        <path d="M14 26 C14 14, 46 14, 46 26 C38 20, 22 20, 14 26 Z" fill="#7C2D12"/>
        <circle cx="25" cy="30" r="2" fill="#1E293B"/>
        <circle cx="35" cy="30" r="2" fill="#1E293B"/>
        <path d="M25 37 Q30 41 35 37" fill="none" stroke="#9A3412" stroke-width="2" stroke-linecap="round"/>
        <path d="M16 48 Q30 44 44 48 L48 74 H12 Z" fill="#34D399"/>
        <!-- Magnifier -->
        <circle cx="48" cy="46" r="10" fill="#E0F2FE" stroke="#475569" stroke-width="2.5"/>
        <line x1="55" y1="53" x2="62" y2="62" stroke="#78350F" stroke-width="4" stroke-linecap="round"/>
        <!-- Cozy Home -->
        <g transform="translate(66, 46)">
          <polygon points="0,12 12,0 24,12" fill="#F97316"/>
          <rect x="3" y="12" width="18" height="15" fill="#FEF3C7" stroke="#D97706" stroke-width="1.5"/>
          <rect x="9" y="17" width="6" height="10" fill="#92400E"/>
        </g>
      </svg>
    `;
  }

  function svgRefineTry1() {
    return `
      <svg viewBox="0 0 180 115" class="l3-step-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="12" y="10" width="76" height="50" rx="8" fill="#E2E8F0" stroke="#64748B" stroke-width="2"/>
        <line x1="22" y1="24" x2="76" y2="24" stroke="#94A3B8" stroke-width="4" stroke-linecap="round"/>
        <line x1="22" y1="35" x2="66" y2="35" stroke="#94A3B8" stroke-width="4" stroke-linecap="round"/>
        <line x1="22" y1="46" x2="54" y2="46" stroke="#CBD5E1" stroke-width="4" stroke-linecap="round"/>
        <g transform="translate(88, 22)">
          <circle cx="28" cy="20" r="16" fill="#FDE0C8" stroke="#9A3412" stroke-width="2"/>
          <path d="M12 16 C12 5, 44 5, 44 16 Z" fill="#7C2D12"/>
          <circle cx="23" cy="20" r="2" fill="#1E293B"/>
          <circle cx="33" cy="20" r="2" fill="#1E293B"/>
          <path d="M24 27 H32" stroke="#9A3412" stroke-width="2" stroke-linecap="round"/>
          <path d="M14 38 Q28 34 42 38 L46 66 H10 Z" fill="#F59E0B"/>
          <rect x="0" y="54" width="56" height="26" rx="4" fill="#94A3B8" stroke="#334155" stroke-width="2"/>
        </g>
      </svg>
    `;
  }

  function svgRefineTry2() {
    return `
      <svg viewBox="0 0 180 115" class="l3-step-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <!-- Dream bubble of little astronaut -->
        <circle cx="118" cy="34" r="26" fill="#FFFFFF" stroke="#F97316" stroke-width="2.2"/>
        <circle cx="88" cy="54" r="5" fill="#FFFFFF" stroke="#F97316" stroke-width="1.8"/>
        <circle cx="118" cy="32" r="14" fill="#E0F2FE" stroke="#3B82F6" stroke-width="1.8"/>
        <circle cx="118" cy="32" r="8.5" fill="#FDE0C8"/>
        <circle cx="115" cy="31" r="1.5" fill="#1E293B"/>
        <circle cx="121" cy="31" r="1.5" fill="#1E293B"/>
        <path d="M115 35 Q118 38 121 35" fill="none" stroke="#9A3412" stroke-width="1.5"/>
        <!-- Boy typing excitedly -->
        <g transform="translate(26, 26)">
          <circle cx="28" cy="20" r="16" fill="#FDE0C8" stroke="#9A3412" stroke-width="2"/>
          <path d="M12 16 C12 5, 44 5, 44 16 Z" fill="#7C2D12"/>
          <circle cx="23" cy="20" r="2" fill="#1E293B"/>
          <circle cx="33" cy="20" r="2" fill="#1E293B"/>
          <path d="M23 26 Q28 31 33 26" fill="none" stroke="#9A3412" stroke-width="2" stroke-linecap="round"/>
          <path d="M14 38 Q28 34 42 38 L46 66 H10 Z" fill="#FBBF24"/>
          <rect x="4" y="54" width="54" height="24" rx="4" fill="#64748B" stroke="#1E293B" stroke-width="2"/>
        </g>
      </svg>
    `;
  }

  function svgRefineTry3() {
    return `
      <svg viewBox="0 0 180 115" class="l3-step-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <!-- Funny space scene -->
        <rect x="52" y="8" width="76" height="40" rx="12" fill="#1E1B4B" stroke="#10B981" stroke-width="2.2"/>
        <circle cx="72" cy="28" r="9" fill="#34D399"/>
        <circle cx="69" cy="26" r="1.8" fill="#064E3B"/>
        <circle cx="75" cy="26" r="1.8" fill="#064E3B"/>
        <circle cx="106" cy="28" r="10" fill="#DBEAFE" stroke="#60A5FA" stroke-width="1.8"/>
        <circle cx="106" cy="28" r="6" fill="#FDE0C8"/>
        <!-- Laughing Kid + Happy Robot -->
        <g transform="translate(18, 38)">
          <circle cx="24" cy="20" r="15" fill="#FDE0C8" stroke="#9A3412" stroke-width="2"/>
          <path d="M9 16 C9 6, 39 6, 39 16 Z" fill="#7C2D12"/>
          <path d="M19 25 Q24 31 29 25" fill="none" stroke="#9A3412" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M12 37 Q24 33 36 37 L40 62 H8 Z" fill="#FB7185"/>
        </g>
        <g transform="translate(116, 44)">
          <rect x="4" y="8" width="36" height="26" rx="10" fill="#E0F2FE" stroke="#059669" stroke-width="2"/>
          <rect x="9" y="13" width="26" height="16" rx="5" fill="#0F172A"/>
          <path d="M15 20 Q22 25 29 20" fill="none" stroke="#34D399" stroke-width="2.2" stroke-linecap="round"/>
          <rect x="10" y="36" width="24" height="20" rx="8" fill="#FFFFFF" stroke="#059669" stroke-width="2"/>
        </g>
      </svg>
    `;
  }

  function svgExplorerKid() {
    return `
      <svg viewBox="0 0 88 92" width="76" height="80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <ellipse cx="44" cy="24" rx="30" ry="7" fill="#D97706"/>
        <path d="M24 23 C24 8, 64 8, 64 23 Z" fill="#F59E0B" stroke="#B45309" stroke-width="2"/>
        <circle cx="44" cy="40" r="17" fill="#FDE0C8" stroke="#9A3412" stroke-width="2"/>
        <circle cx="38" cy="39" r="2.2" fill="#1E293B"/>
        <circle cx="50" cy="39" r="2.2" fill="#1E293B"/>
        <path d="M38 46 Q44 51 50 46" fill="none" stroke="#9A3412" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M24 58 Q44 53 64 58 L68 86 H20 Z" fill="#D4A373" stroke="#9A3412" stroke-width="1.8"/>
        <rect x="50" y="64" width="22" height="18" rx="4" fill="#1E293B" stroke="#94A3B8" stroke-width="2"/>
        <rect x="53" y="67" width="16" height="12" rx="2" fill="#38BDF8"/>
      </svg>
    `;
  }

  function svgLabComparisonLaptop() {
    return `
      <svg viewBox="0 0 210 135" class="l3-illus-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <!-- Webcam clip -->
        <circle cx="105" cy="14" r="9" fill="#334155" stroke="#94A3B8" stroke-width="2"/>
        <circle cx="105" cy="14" r="4" fill="#38BDF8"/>
        <!-- Laptop Screen -->
        <rect x="22" y="20" width="166" height="92" rx="10" fill="#1E293B" stroke="#475569" stroke-width="3"/>
        <rect x="28" y="26" width="154" height="80" rx="6" fill="#F8FAFC"/>
        <!-- Split screen: Lazy vs Smart -->
        <rect x="33" y="32" width="66" height="68" rx="8" fill="#FEF2F2" stroke="#FCA5A5" stroke-width="1.5"/>
        <circle cx="66" cy="54" r="13" fill="#FDE0C8"/>
        <text x="66" y="88" text-anchor="middle" font-size="10" font-weight="900" fill="#991B1B">أمر كسلان</text>
        <circle cx="105" cy="66" r="11" fill="#FACC15"/>
        <text x="105" y="70" text-anchor="middle" font-size="9" font-weight="900" fill="#14213D">VS</text>
        <rect x="111" y="32" width="66" height="68" rx="8" fill="#ECFDF5" stroke="#6EE7B7" stroke-width="1.5"/>
        <rect x="131" y="42" width="26" height="22" rx="7" fill="#DBEAFE" stroke="#2563EB" stroke-width="1.5"/>
        <text x="144" y="88" text-anchor="middle" font-size="10" font-weight="900" fill="#065F46">أمر ذكي</text>
        <!-- Laptop Base -->
        <path d="M10 112 H200 L190 124 H20 Z" fill="#CBD5E1" stroke="#64748B" stroke-width="2"/>
      </svg>
    `;
  }

  function renderPosterCard(screenObj, escapeHtml) {
    if (!screenObj || !screenObj.imagePath) return '';
    return `
      <div class="l3-book-image-card">
        <div class="l2-poster-toolbar">
          <span class="pill pill-purple">
            <i data-lucide="bot"></i>
            <span>🤖 صفحة ${screenObj.id} من 4 — الكتاب التفاعلي</span>
          </span>
          <button
            type="button"
            class="btn btn-sm btn-outline l3-zoom-btn"
            data-l3-zoom-btn="${escapeHtml(screenObj.imagePath)}"
            data-l3-zoom-title="${escapeHtml(screenObj.mainTitle)}"
          >
            <i data-lucide="zoom-in"></i>
            <span>تكبير الصفحة</span>
          </button>
        </div>
        <img
          src="${escapeHtml(screenObj.imagePath)}"
          alt="${escapeHtml(screenObj.imageAlt || screenObj.mainTitle)}"
          class="l3-book-poster-img"
          data-l3-zoom-img="${escapeHtml(screenObj.imagePath)}"
          data-l3-zoom-title="${escapeHtml(screenObj.mainTitle)}"
          title="اضغط لتكبير صفحة الكتاب"
          loading="eager"
        />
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

  const PROMPT_LAB_SCENARIOS = {
    story: {
      label: 'قصة فضاء',
      lazyPrompt: 'احكيلي قصة عن الفضاء',
      lazyResult: 'في يوم من الأيام، سافر رائد فضاء إلى الفضاء وشاهد النجوم والكواكب ثم عاد إلى الأرض بسلام.',
      defaultRole: 'مؤلف قصص مغامرات مضحكة للأطفال',
      defaultTask: 'اكتب قصة قصيرة من 4 أسطر عن قطة ترتدي خوذة فضاء',
      defaultContext: 'تخاف من الفئران الفضائية ونهايتها مفاجأة مضحكة لطفل عمره 10 سنين',
      smartResult: 'انطلقت القطة «مشمشة» بصاروخها الذهبي نحو كوكب الجبن، وفجأة رأت فأراً صغيراً يرتدي بدلة فضاء! قفزت بخفة وأطلقت فقاعات الحليب المضحكة، فصادقها الفأر وتقاسما بيتزا النجوم في نهاية لم يتوقعها أحد! 🚀🐱'
    },
    sport: {
      label: 'تدريب كرة قدم',
      lazyPrompt: 'اديني تمارين كورة',
      lazyResult: 'يمكنك ممارسة الجري وبعض تمارين الإطالة يومياً للحفاظ على اللياقة البدنية.',
      defaultRole: 'مدرب كرة قدم محترف وصديق للأطفال',
      defaultTask: 'اعمل لي خطة من 3 تمارين لزيادة سرعتي في الجري',
      defaultContext: 'عمري 10 سنين وبتمرن في أوضتي من غير أي أدوات رياضية',
      smartResult: 'أهلاً يا كابتن! ⚽ خطتك في البيت بدون أدوات: 1) الجري في المكان برفع الركبتين 20 ثانية × 3 جولات. 2) قفزات النجوم السريعة 15 مرة. 3) خطوات جانبية سريعة بين نقطتين بالغرفة 30 ثانية!'
    },
    science: {
      label: 'اكتشاف الديناصورات',
      lazyPrompt: 'كلمني عن الديناصورات',
      lazyResult: 'الديناصورات كائنات منقرضة عاشت في عصور جيولوجية سحيقة وتنوعت في أحجامها.',
      defaultRole: 'عالم حفريات مرح يحكي للأطفال',
      defaultTask: 'اشرح لي 3 حقائق مدهشة عن الديناصور تيريكس (T-Rex)',
      defaultContext: 'بلغة سهلة جداً لطفل عمره 11 سنة مع سؤال لغز في النهاية',
      smartResult: 'أهلاً بالمستكشف الصغير! 🦖 1) سن تيريكس كان بحجم الموزة! 2) ذراعاه كانتا قصيرتين لكنهما قويتين جداً. 3) كان يجري بسرعة سيارة داخل الغابة! اللغز: هل كان يأكل النباتات أم اللحوم؟'
    }
  };

  function validatePlanetsPrompt(text) {
    const t = (text || '').trim().toLowerCase();
    const hasMinLen = t.length >= 25;
    const hasRole = ['مدرس', 'معلم', 'تصرف', 'تخيل', 'أنت', 'كأنك'].some((k) => t.includes(k));
    const hasTask = ['كواكب', 'الكواكب', 'اختبار', 'أسئلة', 'سؤال'].some((k) => t.includes(k));
    const hasContext = ['10', 'عشر', 'طفل', 'عمر', 'سنوات', 'سنين', 'اختيارات', 'سهلة', 'سهل'].some((k) => t.includes(k));
    return {
      ok: hasMinLen && hasRole && hasTask && hasContext,
      hasMinLen,
      hasRole,
      hasTask,
      hasContext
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
    const screenNum = Math.min(4, Math.max(1, uiState.l3Screen || 1));
    const currentScreen = screens[screenNum - 1];
    const progressPct = Math.round((screenNum / 4) * 100);
    const localChefKey = `tamayyuz_l3_chef_${state && state.currentUser && state.currentUser.id ? state.currentUser.id : 'guest'}`;

    // Hydrate Lesson 3 Smart Chef Home Mission from submissions or localStorage if draft is empty
    const savedHomeSub = (progress.submittedResponses || []).find(
      (s) => s.lessonId === 3 && s.level === 0 && s.type === 'home_mission'
    );
    if (savedHomeSub && uiState.l3HomeMissionDraft.every((d) => !d.prompt && !d.dish)) {
      const parts = String(savedHomeSub.answerText || '').split('|');
      parts.forEach((p, idx) => {
        if (idx >= 3) return;
        const m = p.trim().match(/^\d+\)\s*(.+?)\s*=>\s*\[(.+?)\]$/);
        if (m) {
          uiState.l3HomeMissionDraft[idx] = { prompt: m[1].trim(), dish: m[2].trim() };
        }
      });
    } else if (uiState.l3HomeMissionDraft.every((d) => !d.prompt && !d.dish)) {
      try {
        const rawDraft = window.localStorage.getItem(localChefKey);
        const parsed = rawDraft ? JSON.parse(rawDraft) : null;
        if (Array.isArray(parsed) && parsed.length === 3) {
          uiState.l3HomeMissionDraft = parsed.map((r) => ({
            prompt: String((r && r.prompt) || ''),
            dish: String((r && r.dish) || '')
          }));
        }
      } catch (_) {
        // Ignore storage errors
      }
    }

    const screenTabsHtml = screens
      .map(
        (s) => `
          <button type="button" class="l1-screen-tab ${s.id === screenNum ? 'active' : ''}" data-l3-screen="${s.id}">
            ${s.tabTitle}
          </button>
        `
      )
      .join('');

    let screenContentHtml = '';

    if (screenNum === 1) {
      const ch = currentScreen.interactiveChallenge;
      screenContentHtml = `
        <div style="text-align:center;">
          <div class="l1-poster-title">${currentScreen.mainTitle}</div><br>
          <span class="l1-pill-subtitle">${currentScreen.courseTag}</span>
          <div style="margin-top:10px;">
            <span class="l3-idea-pill">${currentScreen.ideaTitle}</span>
          </div>
        </div>

        ${renderPosterCard(currentScreen, escapeHtml)}

        <div class="ipo-intro-banner">${currentScreen.intro}</div>

        <div class="l3-compare-grid">
          ${currentScreen.comparisons
            .map(
              (c) => `
                <div class="l3-compare-card ${c.color}">
                  <div class="l3-compare-head">${c.title}</div>
                  <div class="l3-illus-frame">
                    ${c.id === 'vague' ? svgVaguePrompt() : svgSmartPrompt()}
                  </div>
                  <p class="l3-compare-desc">${c.desc}</p>
                </div>
              `
            )
            .join('')}
        </div>

        <!-- Sandwich Interactive Challenge -->
        <div class="class-question-box l3-challenge-box" style="flex-direction:column;align-items:stretch;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
            <strong style="font-size:1rem;color:var(--navy);">🎯 💬 ${ch.heading}: ${ch.prompt}</strong>
            <button type="button" class="btn btn-sm btn-primary" id="l3-sandwich-toggle-btn">
              ${uiState.l3SandwichOpen ? 'إخفاء الأمثلة' : 'اعرض أمثلة لأسئلة'}
            </button>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px;">
            <input type="text" id="l3-sandwich-input" class="discovery-input" style="flex:1;min-width:220px;" placeholder="${escapeHtml(ch.placeholder)}" value="${escapeHtml(uiState.l3SandwichDraft || '')}" />
            <button type="button" class="btn btn-sm btn-mint" id="l3-sandwich-check-btn">أرسل إجابتي</button>
          </div>
          ${
            uiState.l3SandwichOpen
              ? `<div class="l3-sample-bubbles">
                   ${ch.sampleQuestions.map((q) => `<span class="l3-sample-chip">${q}</span>`).join('')}
                 </div>`
              : ''
          }
        </div>

        ${renderFooterBar(currentScreen)}
      `;
    } else if (screenNum === 2) {
      const qc = currentScreen.quickChallenge;
      const isPlanetSolved = progress.completedKnowledgeChecks.includes(3);
      screenContentHtml = `
        <div class="l3-header-with-mascot">
          <div>
            <div class="l1-poster-title">${currentScreen.mainTitle}</div><br>
            <span class="l1-pill-subtitle">${currentScreen.subtitle}</span>
          </div>
          ${svgChefRobotMascot()}
        </div>

        ${renderPosterCard(currentScreen, escapeHtml)}

        <div class="ipo-intro-banner">${currentScreen.intro}</div>

        <div class="l3-flex-note">
          <span style="font-size:1.5rem;">💡</span>
          <span>${currentScreen.flexNote}</span>
        </div>

        <!-- 3 Horizontal Colored Ingredient Cards -->
        <div class="l3-ingredients-list">
          ${currentScreen.ingredients
            .map(
              (ing) => `
                <div class="l3-ingredient-card ${ing.color}">
                  <div class="l3-ingredient-text">
                    <h4>${ing.title}</h4>
                    <p>${ing.desc}</p>
                  </div>
                  <div class="l3-ingredient-illus">
                    ${ing.id === 'role' ? svgRoleRobot() : ing.id === 'task' ? svgTaskChecklist() : svgContextKid()}
                  </div>
                </div>
              `
            )
            .join('')}
        </div>

        <!-- Interactive Quick Challenge: Planets Quiz Prompt -->
        <div class="l3-planets-challenge">
          <div class="l3-planets-badge">🎯 ${qc.heading}</div>
          <p style="font-weight:800;color:var(--navy);margin-bottom:8px;">${qc.intro}</p>
          <div class="l3-parts-pills">
            ${qc.parts.map((pt) => `<div class="l3-part-row"><strong>${pt.label}</strong> <span>${pt.value}</span></div>`).join('')}
          </div>
          <p style="font-weight:800;color:var(--navy);margin:10px 0 6px;">${qc.instruction}</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
            <span style="font-weight:900;color:#92400E;">✏️ أنا هكتب للروبوت:</span>
            <input type="text" id="l3-planet-prompt-input" class="discovery-input" style="flex:1;min-width:240px;" placeholder="${escapeHtml(qc.placeholder)}" value="${escapeHtml(uiState.l3PlanetDraft || '')}" />
            <button type="button" class="btn btn-sm btn-primary" id="l3-planet-verify-btn">
              <span>${isPlanetSolved ? 'تم الحفظ والاختبار ✓' : `احفظ الأمر / اختبر أمري (+${qc.xp} نجمة)`}</span>
            </button>
            <button type="button" class="btn btn-sm btn-outline" id="l3-planet-hint-btn">
              <span>${uiState.l3PlanetHintOpen ? 'إخفاء التلميح' : 'أظهر تلميحاً 💡'}</span>
            </button>
          </div>
          ${
            uiState.l3PlanetHintOpen && qc.hint
              ? `<div style="margin-top:8px;background:#FFFBEB;border:1.5px solid #FDE047;color:#854D0E;padding:10px 14px;border-radius:12px;font-weight:700;">
                   ${qc.hint}
                 </div>`
              : ''
          }
          ${
            uiState.l3PlanetFeedback
              ? `<div class="daily-feedback" style="background:${uiState.l3PlanetFeedback.ok ? 'var(--mint-soft)' : 'var(--danger-soft)'};color:${uiState.l3PlanetFeedback.ok ? '#065F46' : '#991B1B'};margin-top:10px;">
                   ${uiState.l3PlanetFeedback.message}
                 </div>`
              : isPlanetSolved
              ? `<div class="daily-feedback" style="background:var(--mint-soft);color:#065F46;margin-top:10px;">
                   ✅ أحسنت يا مهندس الأوامر! جمعت المكونات الثلاثة بنجاح وحصلت على +${qc.xp} نجمة ⭐
                 </div>`
              : ''
          }
        </div>

        ${renderFooterBar(currentScreen)}
      `;
    } else if (screenNum === 3) {
      screenContentHtml = `
        <div style="text-align:center;">
          <div class="l1-poster-title">${currentScreen.mainTitle}</div><br>
          <span class="l1-pill-subtitle">${currentScreen.subtitle}</span>
        </div>

        ${renderPosterCard(currentScreen, escapeHtml)}

        <div class="ipo-intro-banner">${currentScreen.intro}</div>

        <h3 style="text-align:center;font-weight:900;font-size:1.15rem;color:var(--navy);margin:4px 0;">
          ${currentScreen.exampleHeading}
        </h3>

        <!-- 3 Sequential Step Cards with Arrows -->
        <div class="l3-refine-row">
          ${currentScreen.steps
            .map(
              (st, idx) => `
                <div class="l3-refine-card ${st.color}">
                  <div class="l3-refine-header">${st.title}</div>
                  <div class="l3-refine-body">
                    ${st.id === 'try1' ? svgRefineTry1() : st.id === 'refine1' ? svgRefineTry2() : svgRefineTry3()}
                    <div class="l3-speech-bubble">${st.promptText}</div>
                    <p class="l3-refine-result">${st.resultText}</p>
                  </div>
                </div>
                ${idx < currentScreen.steps.length - 1 ? `<div class="ipo-flow-arrow">←</div>` : ''}
              `
            )
            .join('')}
        </div>

        <!-- Secret Tip Box -->
        <div class="l2-tip-banner" style="display:flex;align-items:center;gap:12px;">
          <span style="font-size:1.8rem;flex-shrink:0;">💡</span>
          <span>${currentScreen.secretTip}</span>
        </div>

        <!-- Class Question with Short Answer Input -->
        <div class="class-question-box" style="flex-direction:column;align-items:stretch;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
            <strong style="font-size:1rem;color:var(--navy);">💬 ${currentScreen.classQuestion}</strong>
            <button type="button" class="btn btn-sm btn-outline" id="l3-class-q-btn">
              ${uiState.l3ClassQuestionOpen ? 'إخفاء الإجابة النموذجية' : 'أظهر الإجابة النموذجية 💡'}
            </button>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px;">
            <input type="text" id="l3-p3-think-input" class="discovery-input" style="flex:1;min-width:220px;" placeholder="اكتب توقعك هنا (مثلاً: سيشرحها لي بكلمات أسهل)..." value="${escapeHtml(uiState.l3P3AnswerDraft || '')}" />
            <button type="button" class="btn btn-sm btn-primary" id="l3-p3-verify-btn">تحقق من الفكرة</button>
          </div>
          ${
            uiState.l3P3AnswerFeedback
              ? `<div style="margin-top:8px;background:${uiState.l3P3AnswerFeedback.ok ? '#ECFDF5' : '#FEF3C7'};padding:10px 14px;border-radius:12px;border:1px solid ${uiState.l3P3AnswerFeedback.ok ? '#6EE7B7' : '#FDE047'};color:${uiState.l3P3AnswerFeedback.ok ? '#065F46' : '#92400E'};font-weight:800;">
                   ${uiState.l3P3AnswerFeedback.message}
                 </div>`
              : ''
          }
          ${
            uiState.l3ClassQuestionOpen
              ? `<div style="margin-top:8px;background:#FFFFFF;padding:10px 14px;border-radius:12px;border:1px solid #7DD3FC;color:#0369A1;font-weight:700;">
                   ✨ ${currentScreen.classQuestionReveal}
                 </div>`
              : ''
          }
        </div>

        ${renderFooterBar(currentScreen)}
      `;
    } else {
      const lab = currentScreen.classLab;
      const hm = currentScreen.homeMission;
      const isHomeSaved = Boolean(savedHomeSub);
      const selectedScenarioKey = uiState.l3LabScenario || 'story';
      const activeScenario = PROMPT_LAB_SCENARIOS[selectedScenarioKey] || PROMPT_LAB_SCENARIOS.story;
      const labStage = uiState.l3LabStage || 'lazy';
      const compareMode = Boolean(uiState.l3LabCompareMode);
      const hasBadge3 = (progress.earnedBadges || []).includes('badge-3');

      screenContentHtml = `
        <div class="l3-header-with-mascot">
          ${svgExplorerKid()}
          <div style="flex:1;text-align:center;">
            <div class="l1-poster-title">${currentScreen.mainTitle}</div><br>
            <span class="l1-pill-subtitle">${currentScreen.subtitle}</span>
          </div>
        </div>

        ${renderPosterCard(currentScreen, escapeHtml)}

        <!-- Section 1: Class Lab -->
        <div class="l3-lab-section">
          <div class="l3-section-ribbon">🤖 ${lab.heading} 🎯</div>
          <div class="l3-lab-grid">
            <div>
              <p style="font-weight:800;color:var(--navy);margin-bottom:8px;">${lab.intro}</p>
              <ol class="l3-lab-steps">
                ${lab.steps.map((s) => `<li>${s}</li>`).join('')}
              </ol>
              <div style="margin-top:12px;">
                <button type="button" class="btn btn-primary" id="l3-open-lab-btn">
                  <span>افتح مختبر الأوامر الذكية 🚀</span>
                </button>
              </div>
            </div>
            <div style="text-align:center;">
              ${svgLabComparisonLaptop()}
            </div>
          </div>

          <!-- Interactive Smart Prompt Simulator -->
          <div class="l3-sim-box" id="l3-prompt-sim-box">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
              <strong>🧪 جرّب بنفسك الفرق بين الأمر الكسلان والأمر الذكي:</strong>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                ${Object.entries(PROMPT_LAB_SCENARIOS)
                  .map(
                    ([k, sc]) => `
                      <button type="button" class="btn btn-sm ${selectedScenarioKey === k ? 'btn-primary' : 'btn-outline'}" data-l3-topic="${k}">
                        ${sc.label}
                      </button>
                    `
                  )
                  .join('')}
              </div>
            </div>

            <div class="l3-sim-toggle-row">
              <button type="button" class="btn btn-sm ${!compareMode && labStage === 'lazy' ? 'btn-yellow' : 'btn-outline'}" id="l3-sim-lazy-btn">
                1. جرّب الأمر الكسلان 😴
              </button>
              <button type="button" class="btn btn-sm ${!compareMode && labStage === 'smart' ? 'btn-mint' : 'btn-outline'}" id="l3-sim-smart-btn">
                2. جرّب الخلطة السحرية (الدور + المهمة + التفاصيل) ✨
              </button>
              <button type="button" class="btn btn-sm ${compareMode ? 'btn-primary' : 'btn-outline'}" id="l3-sim-compare-btn">
                ⚖️ مقارنة النتيجة
              </button>
            </div>

            ${
              compareMode
                ? `<div class="l3-sim-compare-grid">
                     <div class="l3-sim-result lazy">
                       <div><strong>😴 الأمر الكسلان:</strong> "${activeScenario.lazyPrompt}"</div>
                       <div class="l3-sim-ai-reply">🤖 <strong>رد الروبوت:</strong> ${activeScenario.lazyResult}</div>
                     </div>
                     <div class="l3-sim-result smart">
                       <div style="display:grid;gap:4px;">
                         <div><strong>🎭 الدور:</strong> ${activeScenario.defaultRole}</div>
                         <div><strong>🎯 المهمة:</strong> ${activeScenario.defaultTask}</div>
                         <div><strong>🔍 التفاصيل:</strong> ${activeScenario.defaultContext}</div>
                       </div>
                       <div class="l3-sim-ai-reply smart">🤖 <strong>رد الروبوت المبهر:</strong> ${activeScenario.smartResult}</div>
                     </div>
                   </div>`
                : `<div class="l3-sim-result ${labStage}">
                     ${
                       labStage === 'lazy'
                         ? `<div><strong>الأمر الكسلان:</strong> "${activeScenario.lazyPrompt}"</div>
                            <div class="l3-sim-ai-reply">🤖 <strong>رد الروبوت:</strong> ${activeScenario.lazyResult}</div>`
                         : `<div style="display:grid;gap:4px;">
                              <div><strong>🎭 الدور:</strong> ${activeScenario.defaultRole}</div>
                              <div><strong>🎯 المهمة:</strong> ${activeScenario.defaultTask}</div>
                              <div><strong>🔍 التفاصيل:</strong> ${activeScenario.defaultContext}</div>
                            </div>
                            <div class="l3-sim-ai-reply smart">🤖 <strong>رد الروبوت المبهر:</strong> ${activeScenario.smartResult}</div>`
                     }
                   </div>`
            }
          </div>
        </div>

        <!-- Section 2: Smart Chef Home Mission -->
        <div class="l1-subbox" style="border-color:#93C5FD;background:#FFFFFF;">
          <div class="card-title-row" style="margin-bottom:8px;">
            <h3 class="card-title" style="margin:0;">👨‍🍳 ${hm.heading}</h3>
            <span class="pill ${isHomeSaved ? 'pill-mint' : 'pill-yellow'}">${isHomeSaved ? 'تم الحفظ ✓' : `+${hm.xp} نجمة`}</span>
          </div>
          <p style="font-size:0.95rem;font-weight:700;color:var(--navy);margin-bottom:10px;">${hm.prompt}</p>

          <div class="l3-safety-banner" role="note">${hm.safetyWarning}</div>

          <div class="discovery-table-wrap">
            <table class="discovery-table">
              <thead>
                <tr>
                  <th style="width:58%;">الأمر اللي كتبته (الدور + المهمة + المكونات)</th>
                  <th>اسم الأكلة أو العصير المقترح</th>
                </tr>
              </thead>
              <tbody>
                <tr class="example-row">
                  <td>${hm.exampleRow.prompt}</td>
                  <td>${hm.exampleRow.dish}</td>
                </tr>
                ${[0, 1, 2]
                  .map((rowIdx) => {
                    const row = uiState.l3HomeMissionDraft[rowIdx] || { prompt: '', dish: '' };
                    return `
                      <tr>
                        <td>
                          <input type="text" class="discovery-input" data-l3-row="${rowIdx}" data-l3-field="prompt" placeholder="مثال ${rowIdx + 1}: تصرف كشيف أطفال، اخترع أكلة بـ..." value="${escapeHtml(row.prompt)}" />
                        </td>
                        <td>
                          <input type="text" class="discovery-input" data-l3-row="${rowIdx}" data-l3-field="dish" placeholder="اسم الأكلة أو العصير المقترح" value="${escapeHtml(row.dish)}" />
                        </td>
                      </tr>
                    `;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>

          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" id="l3-save-home-btn">
              <i data-lucide="save"></i>
              <span>${isHomeSaved ? 'تحديث مهمتي المنزلية ✓' : 'احفظ مهمتي المنزلية'}</span>
            </button>
            ${
              !isInstructor && isHomeSaved
                ? `<button type="button" class="btn btn-mint" id="l3-open-missions-after-save">
                     <i data-lucide="rocket"></i>
                     <span>انتقل إلى مهام الدرس الثالث</span>
                   </button>`
                : ''
            }
          </div>
        </div>

        <!-- Claim Lesson Badge CTA -->
        <div class="l5-final-cta-wrap">
          <button type="button" class="btn btn-yellow btn-lg l5-final-cta-btn" id="l3-claim-badge-btn">
            <span>${hasBadge3 ? '🏅 تم استلام وسام الحصة: مهندس الأوامر الصغير! ✓' : '🏅 استلم وسام الحصة: مهندس الأوامر الصغير!'}</span>
          </button>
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
                   <div style="font-size:0.8rem;color:#CBD5E1;">الدرس 3: ${lesson.titleAr} — ${currentScreen.tabTitle}</div>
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
          <p>تعلّم سر الكلام الواضح مع الذكاء الاصطناعي عبر 4 صفحات تفاعلية مصوّرة.</p>
        </div>
      </div>

      <div class="lesson-tabs-strip">${tabsHtml}</div>

      <div class="l1-interactive-shell">
        <div class="l1-screen-tabs">${screenTabsHtml}</div>

        <!-- Visual Page Progress Indicator -->
        <div class="l5-progress-bar-wrap">
          <div class="l5-progress-meta">
            <span>تقدمك في الدرس الثالث: ${lesson.titleAr}</span>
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
          <button type="button" class="btn btn-outline" id="l3-prev-screen" ${screenNum <= 1 ? 'disabled' : ''}>
            <i data-lucide="arrow-right"></i>
            <span>الصفحة السابقة</span>
          </button>
          <span class="pill pill-blue">صفحة ${screenNum} من 4</span>
          ${
            screenNum < 4
              ? `<button type="button" class="btn btn-primary" id="l3-next-screen">
                   <span>الصفحة التالية</span>
                   <i data-lucide="arrow-left"></i>
                 </button>`
              : !isInstructor
              ? `<button type="button" class="btn btn-yellow" id="book-go-missions-bottom">
                   <i data-lucide="rocket"></i>
                   <span>ابدأ مهام الدرس الثالث!</span>
                 </button>`
              : `<button type="button" class="btn btn-mint" id="l3-restart-screens">العودة للصفحة 1</button>`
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

    document.querySelectorAll('[data-l3-screen]').forEach((btn) => {
      btn.addEventListener('click', () => {
        uiState.l3Screen = Number(btn.dataset.l3Screen);
        renderApp();
      });
    });
    const prevBtn = document.getElementById('l3-prev-screen');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (uiState.l3Screen > 1) {
          uiState.l3Screen -= 1;
          renderApp();
        }
      });
    }
    const nextBtn = document.getElementById('l3-next-screen');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (uiState.l3Screen < 4) {
          uiState.l3Screen += 1;
          renderApp();
        }
      });
    }
    const restartBtn = document.getElementById('l3-restart-screens');
    if (restartBtn) {
      restartBtn.addEventListener('click', () => {
        uiState.l3Screen = 1;
        renderApp();
      });
    }

    // Lightbox / Fullscreen Zoom Modal
    const openZoomModal = (src, title) => {
      if (typeof openModal !== 'function') return;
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
      if (closeBtn && typeof closeModal === 'function') closeBtn.addEventListener('click', closeModal);
    };

    mainContent.querySelectorAll('[data-l3-zoom-img]').forEach((imgEl) => {
      imgEl.addEventListener('click', () => {
        openZoomModal(imgEl.getAttribute('data-l3-zoom-img'), imgEl.getAttribute('data-l3-zoom-title'));
      });
    });

    mainContent.querySelectorAll('[data-l3-zoom-btn]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openZoomModal(btn.getAttribute('data-l3-zoom-btn'), btn.getAttribute('data-l3-zoom-title'));
      });
    });

    if (screenNum === 1) {
      const sInp = document.getElementById('l3-sandwich-input');
      if (sInp) {
        sInp.addEventListener('input', (e) => {
          uiState.l3SandwichDraft = e.target.value;
        });
      }
      const sToggle = document.getElementById('l3-sandwich-toggle-btn');
      if (sToggle) {
        sToggle.addEventListener('click', () => {
          uiState.l3SandwichOpen = !uiState.l3SandwichOpen;
          renderApp();
        });
      }
      const sCheck = document.getElementById('l3-sandwich-check-btn');
      if (sCheck) {
        sCheck.addEventListener('click', () => {
          if (!uiState.l3SandwichDraft || uiState.l3SandwichDraft.trim().length < 4) {
            showToast('اكتب سؤالاً واحداً على الأقل ممكن يسألهولك صاحبك!', 'warning');
            return;
          }
          uiState.l3SandwichOpen = true;
          showToast('إجابة رائعة! علشان كده التوضيح مهم جداً في الأوامر 🌟');
          renderApp();
        });
      }
    }

    if (screenNum === 2) {
      const pInp = document.getElementById('l3-planet-prompt-input');
      if (pInp) {
        pInp.addEventListener('input', (e) => {
          uiState.l3PlanetDraft = e.target.value;
        });
      }
      const pHintBtn = document.getElementById('l3-planet-hint-btn');
      if (pHintBtn) {
        pHintBtn.addEventListener('click', () => {
          uiState.l3PlanetHintOpen = !uiState.l3PlanetHintOpen;
          renderApp();
        });
      }
      const pVerify = document.getElementById('l3-planet-verify-btn');
      if (pVerify) {
        pVerify.addEventListener('click', async () => {
          const res = validatePlanetsPrompt(uiState.l3PlanetDraft);
          if (!res.ok) {
            const missing = [];
            if (!res.hasRole) missing.push('الدور (مدرس علوم ممتع)');
            if (!res.hasTask) missing.push('المهمة (اختبار 3 أسئلة عن الكواكب)');
            if (!res.hasContext) missing.push('التفاصيل (عمر 10 سنوات + اختيارات سهلة)');
            if (!res.hasMinLen) missing.push('جملة واضحة أطول قليلاً');
            uiState.l3PlanetFeedback = {
              ok: false,
              message: `قريبة جداً! تأكد إن أمرك يذكر: ${missing.join('، ')}.`
            };
            renderApp();
            return;
          }

          if (!isInstructor && !progress.completedKnowledgeChecks.includes(3)) {
            const reward = currentScreen.quickChallenge.xp;
            const nextKC = [...progress.completedKnowledgeChecks, 3];
            const nextXP = (progress.xp || 0) + reward;
            const lvInfo = DATA.getExplorerLevelInfo(nextXP);
            try {
              setGlobalLoading(true, 'جاري حفظ تحدي الكواكب...');
              await DB.updateProfileFields(state.currentUser.id, {
                completed_knowledge_checks: nextKC,
                xp: nextXP,
                current_level: lvInfo.current.level
              });
              progress.completedKnowledgeChecks = nextKC;
              progress.xp = nextXP;
              progress.currentLevel = lvInfo.current.level;
              launchConfetti();
              showToast(`إبداع! جمعت الخلطة السحرية وحصلت على +${reward} نجمة ⭐`);
            } catch (err) {
              showToast(DB.translateError(err, 'تعذر حفظ نتيجة التحدي.'), 'error');
              return;
            } finally {
              setGlobalLoading(false);
            }
          } else {
            showToast('رائع! جمعت المكونات الثلاثة بدقة 🌟');
          }

          uiState.l3PlanetFeedback = {
            ok: true,
            message: '✅ ممتاز! أمر متكامل جمع الدور + المهمة + التفاصيل بنجاح!'
          };
          renderApp();
        });
      }
    }

    if (screenNum === 3) {
      const p3Inp = document.getElementById('l3-p3-think-input');
      if (p3Inp) {
        p3Inp.addEventListener('input', (e) => {
          uiState.l3P3AnswerDraft = e.target.value;
        });
      }
      const p3Verify = document.getElementById('l3-p3-verify-btn');
      if (p3Verify) {
        p3Verify.addEventListener('click', () => {
          const val = (uiState.l3P3AnswerDraft || '').trim();
          if (val.length < 4) {
            uiState.l3P3AnswerFeedback = {
              ok: false,
              message: 'اكتب توقعك أولاً بكلمات بسيطة ثم اضغط «تحقق من الفكرة».'
            };
          } else {
            uiState.l3ClassQuestionOpen = true;
            uiState.l3P3AnswerFeedback = {
              ok: true,
              message: '🎉 فكرة ممتازة! فعلاً الذكاء الاصطناعي هيبسّط الشرح فوراً في نفس المحادثة.'
            };
            showToast('تفكير رائع يا بطل! ✨');
          }
          renderApp();
        });
      }
      const qBtn = document.getElementById('l3-class-q-btn');
      if (qBtn) {
        qBtn.addEventListener('click', () => {
          uiState.l3ClassQuestionOpen = !uiState.l3ClassQuestionOpen;
          renderApp();
        });
      }
    }

    if (screenNum === 4) {
      const openLabBtn = document.getElementById('l3-open-lab-btn');
      if (openLabBtn) {
        openLabBtn.addEventListener('click', () => {
          uiState.l3LabCompareMode = true;
          renderApp();
          setTimeout(() => {
            const box = document.getElementById('l3-prompt-sim-box');
            if (box) box.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 40);
        });
      }

      mainContent.querySelectorAll('[data-l3-topic]').forEach((btn) => {
        btn.addEventListener('click', () => {
          uiState.l3LabScenario = btn.dataset.l3Topic;
          renderApp();
        });
      });

      const lazyBtn = document.getElementById('l3-sim-lazy-btn');
      if (lazyBtn) {
        lazyBtn.addEventListener('click', () => {
          uiState.l3LabCompareMode = false;
          uiState.l3LabStage = 'lazy';
          renderApp();
        });
      }
      const smartBtn = document.getElementById('l3-sim-smart-btn');
      if (smartBtn) {
        smartBtn.addEventListener('click', () => {
          uiState.l3LabCompareMode = false;
          uiState.l3LabStage = 'smart';
          renderApp();
        });
      }
      const compareBtn = document.getElementById('l3-sim-compare-btn');
      if (compareBtn) {
        compareBtn.addEventListener('click', () => {
          uiState.l3LabCompareMode = !uiState.l3LabCompareMode;
          renderApp();
        });
      }

      document.querySelectorAll('[data-l3-row]').forEach((inp) => {
        inp.addEventListener('input', (e) => {
          const r = Number(e.target.dataset.l3Row);
          const f = e.target.dataset.l3Field;
          if (!uiState.l3HomeMissionDraft[r]) uiState.l3HomeMissionDraft[r] = { prompt: '', dish: '' };
          uiState.l3HomeMissionDraft[r][f] = e.target.value;
          try {
            window.localStorage.setItem(localChefKey, JSON.stringify(uiState.l3HomeMissionDraft));
          } catch (_) {
            // Ignore storage errors
          }
        });
      });

      const saveHomeBtn = document.getElementById('l3-save-home-btn');
      if (saveHomeBtn) {
        saveHomeBtn.addEventListener('click', async () => {
          const rows = uiState.l3HomeMissionDraft.map((r) => ({
            prompt: (r.prompt || '').trim(),
            dish: (r.dish || '').trim()
          }));
          const incomplete = rows.some((r) => r.prompt.length < 6 || r.dish.length < 3);
          if (incomplete) {
            showToast('اكتب الأمر واسم الأكلة أو العصير المقترح في الصفوف الثلاثة قبل الحفظ!', 'error');
            return;
          }

          try {
            window.localStorage.setItem(localChefKey, JSON.stringify(rows));
          } catch (_) {
            // Ignore storage errors
          }

          const firstSave = !savedHomeSub;
          const summaryText = rows
            .map((r, i) => `${i + 1}) ${r.prompt} => [${r.dish}]`)
            .join(' | ');

          if (!isInstructor) {
            const rewardStars = firstSave ? currentScreen.homeMission.xp : 0;
            const nextXP = (progress.xp || 0) + rewardStars;
            const lvInfo = DATA.getExplorerLevelInfo(nextXP);
            try {
              setGlobalLoading(true, 'جاري حفظ مهمة الشيف الذكي في السحابة...');
              await saveShortSubmissionToDB(
                progress,
                lesson,
                { level: 0, title: 'تحدي الشيف الذكي - مهمة البيت', type: 'home_mission' },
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
                  ? `عاش يا شيف! تم حفظ المهمة وكسبت +${rewardStars} نجمة ⭐`
                  : 'تم تحديث مهمتي المنزلية بنجاح!'
              );
            } catch (err) {
              showToast(DB.translateError(err, 'تعذر حفظ مهمة البيت.'), 'error');
              return;
            } finally {
              setGlobalLoading(false);
            }
          } else {
            showToast('معاينة المدرب لمهمة الشيف الذكي تمت بنجاح (محفوظة محلياً)');
          }

          renderApp();
        });
      }

      const afterSaveBtn = document.getElementById('l3-open-missions-after-save');
      if (afterSaveBtn) {
        afterSaveBtn.addEventListener('click', () => {
          const nextLv = Math.min(lesson.missions.length, (progress.completedMissions[3] || []).length + 1);
          setView('missions', { missionLessonId: 3, missionLevel: nextLv });
        });
      }

      const claimBadgeBtn = document.getElementById('l3-claim-badge-btn');
      if (claimBadgeBtn) {
        claimBadgeBtn.addEventListener('click', async () => {
          if (isInstructor) {
            launchConfetti();
            if (typeof openModal === 'function') {
              openModal(`
                <div style="text-align:center;">
                  <div style="font-size:3.5rem;margin-bottom:8px;">🪄🏅</div>
                  <span class="pill pill-purple" style="margin-bottom:8px;">${currentScreen.islandName}</span>
                  <h2 style="font-size:1.45rem;font-weight:900;margin-bottom:6px;">معاينة وسام: ${currentScreen.badgeName}</h2>
                  <p style="color:var(--text-muted);margin-bottom:16px;">
                    عند إتمام الطالب مهام الدرس الثالث بنجاح والضغط على زر الوسام، يحصل على وسام <strong>مهندس الأوامر الصغير!</strong> وتُفتح له <strong>الجزيرة الرابعة</strong>!
                  </p>
                  <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
                    <button type="button" class="btn btn-primary" id="l3-modal-go-inst-lessons">إدارة السيشن 3 للطلاب</button>
                    <button type="button" class="btn btn-outline" id="modal-close-btn">متابعة</button>
                  </div>
                </div>
              `);
              const cBtn = document.getElementById('modal-close-btn');
              if (cBtn && typeof closeModal === 'function') cBtn.addEventListener('click', closeModal);
              const gBtn = document.getElementById('l3-modal-go-inst-lessons');
              if (gBtn) {
                gBtn.addEventListener('click', () => {
                  if (typeof closeModal === 'function') closeModal();
                  state.instructorSettings.zoomTeachingMode = false;
                  setView('inst-lessons');
                });
              }
            }
            return;
          }

          if (!DATA.isLessonUnlocked(3, progress)) {
            showToast('الدرس الثالث مقفل حالياً — ستُفتح لك المهام والوسام فور فتح السيشن 3 من مدربك 🌟', 'warning');
            return;
          }

          const doneLevels = (progress.completedMissions && progress.completedMissions[3]) || [];
          const allMissionsDone = lesson.missions.every((m) => doneLevels.includes(m.level));
          if (!allMissionsDone) {
            const nextLv = Math.min(lesson.missions.length, doneLevels.length + 1);
            showToast('أكمل مهام الدرس الثالث في قسم «مهامي» لاستلام وسام مهندس الأوامر الصغير وفتح الجزيرة الرابعة! 🚀');
            setView('missions', { missionLessonId: 3, missionLevel: nextLv });
            return;
          }

          const nextBadges = Array.isArray(progress.earnedBadges) ? [...progress.earnedBadges] : [];
          if (!nextBadges.includes('badge-3')) nextBadges.push('badge-3');
          const sess4Row = (progress.sessionsByNum && progress.sessionsByNum[4]) || {};

          try {
            setGlobalLoading(true, 'جاري تسليم الوسام وفتح الجزيرة الرابعة...');
            if (sess4Row.status === 'locked' || !sess4Row.status) {
              await DB.updateStudentSession(state.currentUser.id, 4, { status: 'unlocked' });
            }
            await DB.updateProfileFields(state.currentUser.id, { earned_badges: nextBadges });
            const freshBundle = await DB.fetchStudentBundle(state.currentUser.id);
            state.students[state.currentUser.id] = freshBundle;
          } catch (err) {
            showToast(DB.translateError(err, 'تعذر تفعيل الوسام والجزيرة الرابعة.'), 'error');
            return;
          } finally {
            setGlobalLoading(false);
          }

          launchConfetti();
          if (typeof openModal === 'function') {
            openModal(`
              <div style="text-align:center;">
                <div style="font-size:3.5rem;margin-bottom:8px;">🪄🏅</div>
                <span class="pill pill-mint" style="margin-bottom:10px;">أتممت جزيرة الأوامر الذكية!</span>
                <h2 style="font-size:1.5rem;font-weight:900;margin-bottom:6px;">مبروك يا مهندس الأوامر الصغير! 🎉</h2>
                <p style="color:var(--text-muted);margin-bottom:18px;">
                  حصلت على وسام الحصة وتم فتح <strong>الجزيرة الرابعة (هل نصدق كل اللي بيقوله الذكاء الاصطناعي؟)</strong> على خريطة المغامرة!
                </p>
                <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
                  <button type="button" class="btn btn-primary" id="l3-go-island4-btn">انطلق للجزيرة الرابعة 🕵️</button>
                  <button type="button" class="btn btn-outline" id="modal-close-btn">متابعة</button>
                </div>
              </div>
            `);
            const cBtn = document.getElementById('modal-close-btn');
            if (cBtn) cBtn.addEventListener('click', () => { closeModal(); renderApp(); });
            const g4Btn = document.getElementById('l3-go-island4-btn');
            if (g4Btn) {
              g4Btn.addEventListener('click', () => {
                closeModal();
                state.activeBookLessonId = 4;
                setView('map');
              });
            }
          }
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
