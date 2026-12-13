/* ==========================================================================
   TAMAYYUZ | التميّز — Custom SVG Avatar Generator & Customizer
   ========================================================================== */

window.TAMAYYUZ_AVATAR = (() => {
  let uidCounter = 0;

  function renderAvatarSVG(avatarCfg, className = '') {
    const { AVATAR_OPTIONS } = window.TAMAYYUZ_DATA;
    const cfg = avatarCfg || {
      base: 'warm',
      hair: 'short',
      outfit: 'hoodie',
      accessory: 'glasses',
      bg: 'sky'
    };

    const baseObj = AVATAR_OPTIONS.bases.find(b => b.id === cfg.base) || AVATAR_OPTIONS.bases[1];
    const hairObj = AVATAR_OPTIONS.hairs.find(h => h.id === cfg.hair) || AVATAR_OPTIONS.hairs[0];
    const outfitObj = AVATAR_OPTIONS.outfits.find(o => o.id === cfg.outfit) || AVATAR_OPTIONS.outfits[0];
    const bgObj = AVATAR_OPTIONS.backgrounds.find(g => g.id === cfg.bg) || AVATAR_OPTIONS.backgrounds[0];

    uidCounter += 1;
    const gradId = `avBg_${uidCounter}`;

    // Hair / Headwear SVG layers
    let hairBack = '';
    let hairFront = '';
    if (cfg.hair === 'short') {
      hairFront = `
        <path d="M58 64 C58 38, 102 38, 102 64 C96 52, 64 52, 58 64 Z" fill="${hairObj.color}" />
        <path d="M62 54 Q80 42 98 54" stroke="${hairObj.color}" stroke-width="6" stroke-linecap="round" fill="none"/>
      `;
    } else if (cfg.hair === 'curly') {
      hairBack = `
        <circle cx="58" cy="64" r="14" fill="${hairObj.color}" />
        <circle cx="102" cy="64" r="14" fill="${hairObj.color}" />
      `;
      hairFront = `
        <circle cx="64" cy="48" r="12" fill="${hairObj.color}" />
        <circle cx="80" cy="43" r="14" fill="${hairObj.color}" />
        <circle cx="96" cy="48" r="12" fill="${hairObj.color}" />
      `;
    } else if (cfg.hair === 'spiky') {
      hairFront = `
        <path d="M57 62 L63 39 L73 48 L81 34 L90 47 L99 38 L103 62 Q80 50 57 62 Z" fill="${hairObj.color}" />
      `;
    } else if (cfg.hair === 'hijab') {
      hairBack = `
        <path d="M47 68 C47 36, 113 36, 113 68 L116 115 C100 124, 60 124, 44 115 Z" fill="${hairObj.color}" />
      `;
      hairFront = `
        <path d="M54 66 C54 44, 106 44, 106 66 C98 53, 62 53, 54 66 Z" fill="#6D28D9" />
      `;
    } else if (cfg.hair === 'cap') {
      hairFront = `
        <path d="M55 60 C55 39, 105 39, 105 60 Z" fill="${hairObj.color}" />
        <path d="M52 59 H114 C114 64, 105 65, 95 63 H54 Z" fill="#14213D" />
        <circle cx="80" cy="49" r="4.5" fill="#FACC15" />
      `;
    }

    // Outfit SVG layer
    let outfitLayer = `
      <path d="M38 148 C40 116, 56 106, 80 106 C104 106, 120 116, 122 148 Z" fill="${outfitObj.primary}" />
      <path d="M68 106 L80 121 L92 106" fill="none" stroke="${outfitObj.accent}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    `;

    if (cfg.outfit === 'hoodie') {
      outfitLayer += `
        <path d="M62 110 Q80 124 98 110" fill="none" stroke="${outfitObj.accent}" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="73" y1="117" x2="73" y2="132" stroke="#F8FAFC" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="87" y1="117" x2="87" y2="132" stroke="#F8FAFC" stroke-width="2.5" stroke-linecap="round"/>
      `;
    } else if (cfg.outfit === 'space') {
      outfitLayer += `
        <circle cx="80" cy="129" r="9" fill="${outfitObj.accent}" />
        <path d="M76 129 L79 132 L85 126" stroke="#FFFFFF" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      `;
    } else if (cfg.outfit === 'creator') {
      outfitLayer += `
        <rect x="64" y="122" width="32" height="14" rx="5" fill="${outfitObj.accent}" />
        <text x="80" y="132" text-anchor="middle" font-size="9" font-weight="800" fill="#14213D">AI</text>
      `;
    }

    // Accessory SVG layer
    let accessoryLayer = '';
    if (cfg.accessory === 'glasses') {
      accessoryLayer = `
        <rect x="60" y="66" width="17" height="12" rx="4" fill="rgba(59,130,246,0.16)" stroke="#14213D" stroke-width="2.5" />
        <rect x="83" y="66" width="17" height="12" rx="4" fill="rgba(59,130,246,0.16)" stroke="#14213D" stroke-width="2.5" />
        <line x1="77" y1="71" x2="83" y2="71" stroke="#14213D" stroke-width="2.5" />
      `;
    } else if (cfg.accessory === 'headphones') {
      accessoryLayer = `
        <path d="M51 74 C51 42, 109 42, 109 74" fill="none" stroke="#14213D" stroke-width="5" stroke-linecap="round" />
        <rect x="46" y="65" width="9" height="19" rx="4.5" fill="#FACC15" stroke="#14213D" stroke-width="2"/>
        <rect x="105" y="65" width="9" height="19" rx="4.5" fill="#FACC15" stroke="#14213D" stroke-width="2"/>
      `;
    } else if (cfg.accessory === 'visor') {
      accessoryLayer = `
        <rect x="57" y="65" width="46" height="14" rx="7" fill="rgba(52, 211, 153, 0.45)" stroke="#14213D" stroke-width="2.2" />
        <line x1="63" y1="70" x2="76" y2="70" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
      `;
    } else if (cfg.accessory === 'star') {
      accessoryLayer = `
        <polygon points="103,115 106,121 112,122 107,126 108,132 103,129 98,132 99,126 94,122 100,121" fill="#FACC15" stroke="#14213D" stroke-width="1.5" />
      `;
    }

    // Robot detail if bot base selected
    const botAntenna = cfg.base === 'bot'
      ? `<line x1="80" y1="43" x2="80" y2="30" stroke="#14213D" stroke-width="3" stroke-linecap="round"/>
         <circle cx="80" cy="27" r="5" fill="#FACC15" stroke="#14213D" stroke-width="2"/>`
      : '';

    return `
      <svg viewBox="0 0 160 150" class="tamayyuz-avatar-svg ${className}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="أفاتار المستكشف">
        <defs>
          <linearGradient id="${gradId}" x1="0" y1="0" x2="160" y2="150" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="${bgObj.color1}" />
            <stop offset="100%" stop-color="${bgObj.color2}" />
          </linearGradient>
        </defs>
        <rect width="160" height="150" fill="url(#${gradId})" />
        <circle cx="24" cy="26" r="10" fill="rgba(255,255,255,0.14)" />
        <circle cx="136" cy="34" r="16" fill="rgba(255,255,255,0.1)" />

        ${outfitLayer}
        ${hairBack}

        <!-- Neck & Ears -->
        <rect x="71" y="92" width="18" height="18" rx="7" fill="${baseObj.shadow}" />
        <circle cx="55" cy="74" r="6.5" fill="${baseObj.shadow}" />
        <circle cx="105" cy="74" r="6.5" fill="${baseObj.shadow}" />

        <!-- Head -->
        ${botAntenna}
        <rect x="56" y="46" width="48" height="52" rx="22" fill="${baseObj.skin}" />

        <!-- Eyes & Smile -->
        <circle cx="69" cy="72" r="3.4" fill="#14213D" />
        <circle cx="91" cy="72" r="3.4" fill="#14213D" />
        <circle cx="70.2" cy="70.8" r="1.1" fill="#FFFFFF" />
        <circle cx="92.2" cy="70.8" r="1.1" fill="#FFFFFF" />
        <path d="M72 84 Q80 90 88 84" stroke="#14213D" stroke-width="2.6" stroke-linecap="round" fill="none" />

        <!-- Cheeks -->
        <circle cx="64" cy="79" r="3.5" fill="rgba(244, 63, 94, 0.22)" />
        <circle cx="96" cy="79" r="3.5" fill="rgba(244, 63, 94, 0.22)" />

        ${hairFront}
        ${accessoryLayer}
      </svg>
    `;
  }

  return { renderAvatarSVG };
})();
