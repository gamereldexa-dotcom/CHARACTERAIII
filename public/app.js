(() => {
  const STORAGE_KEYS = {
    SETTINGS: 'mequot_ai_settings_v5',
    LEGACY_V4: 'mequot_ai_settings_v4',
    LEGACY_V3: 'mequot_ai_settings_v3',
    CHATS: 'mequot_ai_chats_v1',
    ACTIVE_CHAT: 'mequot_ai_active_chat_v1',
    HISTORY: 'mequot_ai_history_v1',
    BOND: 'mequot_ai_bond_v2',
    WALLPAPER: 'mequot_ai_wallpaper_v1',
  };

  const DEFAULT_PERSONAS = [
    { id: 'default', name: 'Yo mismo/a', pronouns: 'ella', desc: '' },
    { id: 'civil_dod', name: 'Civil de Robloxia', pronouns: 'ella', desc: 'Un civil amable atrapado en el caos de Die of Death intentando sobrevivir a Pursuer, Killdroid y Harken.' },
    { id: 'cookie_crk', name: 'Galleta Exploradora', pronouns: 'ella', desc: 'Una galleta curiosa que terminó cruzando caminos con los Cookies of Darkness.' },
  ];

  const DEFAULT_SETTINGS = {
    geminiApiKey: '',
    geminiBackupApiKey: '',
    geminiModel: 'gemini-3.5-flash-lite',
    geminiCustomModel: '',
    userNickname: '',
    theme: 'gothic', // 'gothic' | 'rose' | 'magic' | 'oled'
    fontSize: 'normal', // 'small' | 'normal' | 'large'
    bubbleColor: 'crimson', // 'crimson' | 'rose' | 'purple' | 'ocean' | 'forest'
    wallpaperDim: 72,
    sansEnabled: true,
    sansStyle: 'auto', // 'auto' | 'cute' | 'sans' | 'chiptune'
    sansVolume: 70, // 10 - 100
    textSpeedMs: 18, // 0 = instant
    replyLength: 'normal', // 'short' | 'normal' | 'detailed'
    proactiveEnabled: true,
    proactiveSeconds: 45,
    worldEventsEnabled: true,
    debounceMs: 900,
    personalityPreset: 'canon',
    customHack: '',
    activeCharId: 'mequot',
    personas: DEFAULT_PERSONAS,
    activePersonaId: 'default',
  };

  const MEMORY_CAT_EMOJI = {
    user: '👤',
    moment: '💞',
    story: '📖',
    pref: '✨',
  };

  const $ = (id) => document.getElementById(id);

  // Lock screen
  const lockScreen = $('lockScreen');
  const loginForm = $('loginForm');
  const pinInput = $('pinInput');
  const lockError = $('lockError');
  const lockNowBtn = $('lockNowBtn');

  // Shell & Stage
  const appShell = $('appShell');
  const worldFxOverlay = $('worldFxOverlay');
  const stageBackdrop = $('stageBackdrop');
  const characterStage = $('characterStage');
  const openStageSheetBtn = $('openStageSheetBtn');
  const closeStageSheetBtn = $('closeStageSheetBtn');
  const closeStageBtn = $('closeStageBtn');

  const charSwitcher = $('charSwitcher');
  const charNameHeading = $('charNameHeading');
  const charBadge = $('charBadge');
  const statusDot = $('statusDot');
  const statusText = $('statusText');
  const affectionTitle = $('affectionTitle');
  const affectionPct = $('affectionPct');
  const affectionFill = $('affectionFill');

  const portraitWrap = $('portraitWrap');
  const portraitImg = $('portraitImg');
  const portraitSheen = $('portraitSheen');
  const emotionParticles = $('emotionParticles');
  const emotionEmoji = $('emotionEmoji');
  const emotionLabel = $('emotionLabel');
  const interactRow = $('interactRow');
  const toggleSansBtn = $('toggleSansBtn');
  const eventBtn = $('eventBtn');
  const apiBanner = $('apiBanner');
  const bannerConfigBtn = $('bannerConfigBtn');

  // Chat Header & Stream
  const chatPanel = document.querySelector('.chat-panel');
  const miniAvatar = $('miniAvatar');
  const miniStatusDot = $('miniStatusDot');
  const chatTitleEl = $('chatTitle');
  const miniEmoTag = $('miniEmoTag');
  const chatSubtitle = $('chatSubtitle');

  const openDirectorBtn = $('openDirectorBtn');
  const newChatBtn = $('newChatBtn');
  const openChatsBtn = $('openChatsBtn');
  const openSettingsBtn = $('openSettingsBtn');

  const messagesContainer = $('messagesContainer');
  const typingBar = $('typingBar');
  const typingLabel = $('typingLabel');
  const quickTray = $('quickTray');
  const quickTrayInner = $('quickTrayInner');
  const toggleTrayBtn = $('toggleTrayBtn');
  const bufferHint = $('bufferHint');
  const messageInput = $('messageInput');
  const sendBtn = $('sendBtn');

  // Settings Modal
  const settingsModal = $('settingsModal');
  const settingsTabs = $('settingsTabs');
  const closeSettingsBtn = $('closeSettingsBtn');
  const cancelSettingsBtn = $('cancelSettingsBtn');
  const saveSettingsBtn = $('saveSettingsBtn');

  const userNicknameInput = $('userNicknameInput');
  const themeSelect = $('themeSelect');
  const fontSizeSelect = $('fontSizeSelect');
  const sansEnabledCheck = $('sansEnabledCheck');
  const sansStyleSelect = $('sansStyle');
  const sansVolumeRange = $('sansVolumeRange');
  const sansVolumeValue = $('sansVolumeValue');
  const textSpeedRange = $('textSpeedRange');
  const textSpeedValue = $('textSpeedValue');
  const testSansBtn = $('testSansBtn');
  const bubbleColorRow = $('bubbleColorRow');
  const wallpaperFileInput = $('wallpaperFileInput');
  const clearWallpaperBtn = $('clearWallpaperBtn');
  const wallpaperDimField = $('wallpaperDimField');
  const wallpaperDimRange = $('wallpaperDimRange');
  const wallpaperDimValue = $('wallpaperDimValue');

  const replyLengthSelect = $('replyLengthSelect');
  const debounceRange = $('debounceRange');
  const debounceValue = $('debounceValue');
  const proactiveEnabledCheck = $('proactiveEnabledCheck');
  const proactiveRange = $('proactiveRange');
  const proactiveValue = $('proactiveValue');
  const worldEventsCheck = $('worldEventsCheck');

  const serverKeyNotice = $('serverKeyNotice');
  const geminiApiKeyInput = $('geminiApiKey');
  const geminiBackupApiKeyInput = $('geminiBackupApiKey');
  const geminiModelSelect = $('geminiModel');
  const customModelField = $('customModelField');
  const geminiCustomModelInput = $('geminiCustomModel');
  const loadModelsBtn = $('loadModelsBtn');
  const testGeminiBtn = $('testGeminiBtn');
  const testGeminiStatus = $('testGeminiStatus');

  // Director Modal
  const directorModal = $('directorModal');
  const directorTabs = $('directorTabs');
  const closeDirectorBtn = $('closeDirectorBtn');
  const saveDirectorBtn = $('saveDirectorBtn');
  const scenePresetsChips = $('scenePresetsChips');
  const sceneLocationInput = $('sceneLocationInput');
  const personalityPresetsEl = $('personalityPresets');
  const customHackInput = $('customHackInput');
  const directorIdeaChipsEl = $('directorIdeaChips');
  const secretIdeaInput = $('secretIdeaInput');
  const injectNowBtn = $('injectNowBtn');
  const queueIdeaBtn = $('queueIdeaBtn');
  const queuedIdeaBanner = $('queuedIdeaBanner');
  const personasListEl = $('personasList');
  const personaFormTitle = $('personaFormTitle');
  const personaNameInput = $('personaNameInput');
  const personaPronounsSelect = $('personaPronounsSelect');
  const personaDescInput = $('personaDescInput');
  const savePersonaBtn = $('savePersonaBtn');
  const resetPersonaFormBtn = $('resetPersonaFormBtn');
  const pinnedCount = $('pinnedCount');
  const pinnedList = $('pinnedList');
  const newMemoryCategory = $('newMemoryCategory');
  const newMemoryInput = $('newMemoryInput');
  const addMemoryBtn = $('addMemoryBtn');
  const memoriesCount = $('memoriesCount');
  const memoriesList = $('memoriesList');
  const clearMemoriesBtn = $('clearMemoriesBtn');
  const storySummaryInput = $('storySummaryInput');

  // Chats Modal
  const chatsModal = $('chatsModal');
  const closeChatsBtn = $('closeChatsBtn');
  const modalNewChatBtn = $('modalNewChatBtn');
  const deleteCurrentChatBtn = $('deleteCurrentChatBtn');
  const chatsListEl = $('chatsList');
  const exportTxtBtn = $('exportTxtBtn');
  const exportBackupBtn = $('exportBackupBtn');
  const importBackupInput = $('importBackupInput');

  let editingPersonaId = null;

  const toastContainer = $('toastContainer');

  // App State
  let settings = loadSettings();
  let serverKeyCount = 0;
  let bond = { affection: 18, memories: [], storySummary: '', summarizedUpTo: 0 };
  let chatsState = loadChatsState();
  let history = getActiveChat().messages;
  let currentEmotion = 'neutral';
  let currentImageSrc = '';
  let queuedSecretIdea = '';

  let pendingUserMessages = [];
  let debounceTimer = null;
  let proactiveTimer = null;
  let unansweredProactiveCount = 0;
  let isGenerating = false;
  let isBursting = false;
  let generationToken = 0;
  let activeChatAbort = null;
  let skipCurrentTypewriter = false;
  let isSummarizing = false;

  let audioCtx = null;
  let lastPetReactionTime = 0;
  let appInitialized = false;

  function getActiveChar() {
    return (window.CHARACTERS && (window.CHARACTERS[settings.activeCharId] || window.CHARACTERS.mequot)) || {};
  }

  function hasUsableApiKey() {
    return Boolean(settings.geminiApiKey || settings.geminiBackupApiKey || serverKeyCount > 0);
  }

  // ================= STORAGE =================
  function loadSettings() {
    try {
      const rawV5 = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (rawV5) {
        const parsed = { ...DEFAULT_SETTINGS, ...JSON.parse(rawV5) };
        if (/^gemini-(1\.|2\.0|2\.5)/i.test(parsed.geminiModel || '')) {
          parsed.geminiModel = 'gemini-3.5-flash-lite';
        }
        return parsed;
      }
      const rawOld = localStorage.getItem(STORAGE_KEYS.LEGACY_V4) || localStorage.getItem(STORAGE_KEYS.LEGACY_V3);
      if (rawOld) {
        const legacy = JSON.parse(rawOld);
        const migrated = {
          ...DEFAULT_SETTINGS,
          ...legacy,
          sansEnabled: legacy.voiceProvider !== 'none',
          sansStyle: legacy.sansStyle || 'auto',
        };
        if (/^gemini-(1\.|2\.0|2\.5)/i.test(migrated.geminiModel || '')) {
          migrated.geminiModel = 'gemini-3.5-flash-lite';
        }
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(migrated));
        return migrated;
      }
    } catch {
      // ignore
    }
    return { ...DEFAULT_SETTINGS };
  }

  function saveSettingsToStorage() {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    applyAppearance();
  }

  function applyAppearance() {
    document.documentElement.setAttribute('data-theme', settings.theme || 'gothic');
    document.documentElement.setAttribute('data-fontsize', settings.fontSize || 'normal');
    document.documentElement.setAttribute('data-bcolor', settings.bubbleColor || 'crimson');

    const wall = localStorage.getItem(STORAGE_KEYS.WALLPAPER) || '';
    if (chatPanel) {
      if (wall) {
        chatPanel.classList.add('has-wallpaper');
        chatPanel.style.setProperty('--chat-wallpaper', `url(${wall})`);
        chatPanel.style.setProperty('--wall-dim', String((Number(settings.wallpaperDim) || 72) / 100));
      } else {
        chatPanel.classList.remove('has-wallpaper');
        chatPanel.style.removeProperty('--chat-wallpaper');
      }
    }
  }
  applyAppearance();

  function loadChatsState() {
    try {
      const savedChats = JSON.parse(localStorage.getItem(STORAGE_KEYS.CHATS) || 'null');
      const activeId = localStorage.getItem(STORAGE_KEYS.ACTIVE_CHAT);
      if (Array.isArray(savedChats) && savedChats.length > 0) {
        const validActive = savedChats.some((c) => c.id === activeId) ? activeId : savedChats[0].id;
        return { chats: savedChats, activeId: validActive };
      }

      const legacy = JSON.parse(localStorage.getItem(STORAGE_KEYS.HISTORY) || '[]');
      const firstId = `chat_mequot_${Date.now()}`;
      const state = {
        chats: [{
          id: firstId,
          charId: 'mequot',
          title: 'Chat principal',
          updatedAt: Date.now(),
          affection: 18,
          memories: [],
          storySummary: '',
          summarizedUpTo: 0,
          messages: Array.isArray(legacy) ? legacy : [],
        }],
        activeId: firstId,
      };
      localStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify(state.chats));
      localStorage.setItem(STORAGE_KEYS.ACTIVE_CHAT, state.activeId);
      return state;
    } catch {
      const firstId = `chat_mequot_${Date.now()}`;
      return {
        chats: [{ id: firstId, charId: 'mequot', title: 'Chat principal', updatedAt: Date.now(), affection: 18, memories: [], storySummary: '', summarizedUpTo: 0, messages: [] }],
        activeId: firstId,
      };
    }
  }

  function getChatsForActiveChar() {
    const cid = getActiveChar().id || 'mequot';
    return chatsState.chats.filter((c) => (c.charId || 'mequot') === cid);
  }

  function getActiveChat() {
    const char = getActiveChar();
    const cid = char.id || 'mequot';
    const charChats = getChatsForActiveChar();
    let found = charChats.find((c) => c.id === chatsState.activeId);
    if (!found) {
      if (charChats.length > 0) {
        found = charChats[0];
      } else {
        found = {
          id: `chat_${cid}_${Date.now()}`,
          charId: cid,
          title: `Chat con ${char.name}`,
          updatedAt: Date.now(),
          affection: 18,
          memories: [],
          storySummary: '',
          summarizedUpTo: 0,
          messages: [],
        };
        chatsState.chats.unshift(found);
        localStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify(chatsState.chats));
      }
      chatsState.activeId = found.id;
      localStorage.setItem(STORAGE_KEYS.ACTIVE_CHAT, found.id);
    }
    return found;
  }

  function saveBond() {
    const active = getActiveChat();
    if (active) {
      active.affection = bond.affection;
      active.memories = bond.memories;
      active.storySummary = bond.storySummary;
      active.summarizedUpTo = bond.summarizedUpTo;
      localStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify(chatsState.chats));
    }
    localStorage.setItem(STORAGE_KEYS.BOND, JSON.stringify(bond));
  }

  function syncBondFromActiveChat() {
    const active = getActiveChat();
    bond.affection = typeof active.affection === 'number' ? active.affection : 18;
    bond.memories = Array.isArray(active.memories) ? active.memories : [];
    bond.storySummary = typeof active.storySummary === 'string' ? active.storySummary : '';
    bond.summarizedUpTo = Number(active.summarizedUpTo) || 0;
  }

  function saveHistory() {
    const active = getActiveChat();
    const trimmed = history.slice(-140);
    history = trimmed;
    active.messages = trimmed;
    active.updatedAt = Date.now();
    const firstUserMsg = trimmed.find((m) => m.role === 'user');
    if (firstUserMsg) {
      active.title = firstUserMsg.text.replace(/\s+/g, ' ').slice(0, 36);
    }
    localStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify(chatsState.chats));
    localStorage.setItem(STORAGE_KEYS.ACTIVE_CHAT, chatsState.activeId);
  }

  // ================= UI HELPERS =================
  function showToast(msg, isError = false) {
    const el = document.createElement('div');
    el.className = `toast${isError ? ' error' : ''}`;
    el.textContent = msg;
    toastContainer.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.22s ease';
      setTimeout(() => el.remove(), 240);
    }, 3400);
  }

  function showSystemErrorInChat(msg) {
    const el = document.createElement('div');
    el.className = 'system-error-bubble';
    el.textContent = `⚠️ ${msg}`;
    const btn = document.createElement('button');
    btn.textContent = 'Ajustes';
    btn.addEventListener('click', () => openSettings('tabApis'));
    el.appendChild(btn);
    messagesContainer.appendChild(el);
    scrollToBottom();
  }

  function showEventBannerInChat(text, isWorldEvent = false) {
    const el = document.createElement('div');
    el.className = `event-banner-bubble${isWorldEvent ? ' world-event' : ''}`;
    el.textContent = text;
    messagesContainer.appendChild(el);
    scrollToBottom();
  }

  function formatTime(ts) {
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function getActiveGeminiModel() {
    if (settings.geminiModel === 'custom' && settings.geminiCustomModel.trim()) {
      return settings.geminiCustomModel.trim();
    }
    return settings.geminiModel === 'custom' ? 'gemini-3.5-flash-lite' : settings.geminiModel;
  }

  function describeSpeed(ms) {
    if (ms <= 0) return 'Instantánea';
    if (ms <= 12) return `Ultra rápida (${ms}ms)`;
    if (ms <= 22) return `Rápida (${ms}ms)`;
    if (ms <= 32) return `Normal (${ms}ms)`;
    return `Cinemática (${ms}ms)`;
  }

  // Mobile character bottom sheet
  function openStageSheet() {
    if (window.innerWidth > 860) return;
    characterStage.classList.add('sheet-open');
    stageBackdrop.classList.add('open');
  }

  function closeStageSheet() {
    characterStage.classList.remove('sheet-open');
    stageBackdrop.classList.remove('open');
  }

  openStageSheetBtn.addEventListener('click', openStageSheet);
  closeStageSheetBtn.addEventListener('click', closeStageSheet);
  closeStageBtn.addEventListener('click', closeStageSheet);
  stageBackdrop.addEventListener('click', closeStageSheet);

  // ================= AFFECTION & MEMORIES =================
  function getAffectionLevel(val) {
    const levels = getActiveChar().affectionLevels || [];
    let current = levels[0] || { title: 'Amigable', emoji: '🎀', hint: '' };
    for (const lvl of levels) {
      if (val >= lvl.min) current = lvl;
    }
    return current;
  }

  function updateAffectionUI() {
    const clamped = Math.max(0, Math.min(100, Math.round(bond.affection)));
    bond.affection = clamped;
    const lvl = getAffectionLevel(clamped);
    affectionTitle.textContent = `${lvl.emoji} ${lvl.title}`;
    affectionPct.textContent = `${clamped}%`;
    affectionFill.style.width = `${clamped}%`;
    chatSubtitle.textContent = `${lvl.emoji} ${lvl.title} (${clamped}%) · Toca para ver perfil`;
  }

  function adjustAffection(delta) {
    if (!delta || isNaN(delta)) return;
    const prevLevel = getAffectionLevel(bond.affection).title;
    bond.affection = Math.max(0, Math.min(100, bond.affection + delta));
    saveBond();
    updateAffectionUI();
    const newLevel = getAffectionLevel(bond.affection);
    if (newLevel.title !== prevLevel && delta > 0) {
      showToast(`💛 Vínculo subió a: ${newLevel.emoji} ${newLevel.title}`);
      spawnParticles('happy', 5);
    }
  }

  function addMemoryNote(noteOrObj) {
    let category = 'user';
    let text = '';
    if (typeof noteOrObj === 'string') {
      text = noteOrObj.trim();
    } else if (noteOrObj && typeof noteOrObj === 'object') {
      category = MEMORY_CAT_EMOJI[noteOrObj.category] ? noteOrObj.category : 'user';
      text = (noteOrObj.text || '').trim();
    }
    if (!text || text.length < 3) return;

    const exists = bond.memories.some((m) => (m.text || '').toLowerCase() === text.toLowerCase());
    if (!exists) {
      bond.memories.push({ category, text: text.slice(0, 120) });
      if (bond.memories.length > 60) bond.memories.shift();
      saveBond();
      renderMemoriesUI();
    }
  }

  function renderMemoriesUI() {
    memoriesCount.textContent = String(bond.memories.length);
    if (!bond.memories.length) {
      memoriesList.textContent = 'Sin recuerdos todavía.';
      return;
    }
    memoriesList.innerHTML = '';
    bond.memories.forEach((mem, idx) => {
      const chip = document.createElement('span');
      chip.className = 'memory-chip';
      const icon = MEMORY_CAT_EMOJI[mem.category] || '🧠';
      const label = document.createElement('span');
      label.textContent = `${icon} ${mem.text}`;
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.textContent = '×';
      delBtn.addEventListener('click', () => {
        bond.memories.splice(idx, 1);
        saveBond();
        renderMemoriesUI();
      });
      chip.appendChild(label);
      chip.appendChild(delBtn);
      memoriesList.appendChild(chip);
    });
  }

  function stripMarkup(text) {
    return (text || '')
      .replace(/\[(shake|wave|whisper|glow|glitch)\]/gi, '')
      .replace(/\[\/(shake|wave|whisper|glow|glitch)\]/gi, '')
      .trim();
  }

  async function maybeAutoSummarizeHistory() {
    if (isSummarizing || !hasUsableApiKey()) return;
    if (history.length - bond.summarizedUpTo < 34) return;

    isSummarizing = true;
    try {
      const slice = history.slice(bond.summarizedUpTo, history.length - 16);
      if (slice.length < 12) return;

      const charName = getActiveChar().name;
      const transcript = slice
        .map((m) => `${m.role === 'user' ? 'Usuario' : charName}: ${stripMarkup(m.text)}`)
        .join('\n');

      const prompt = `Resume en máximo 4 frases breves en español lo más importante ocurrido entre el Usuario y ${charName} para conservar memoria a largo plazo.${bond.storySummary ? `\nResumen previo: ${bond.storySummary}` : ''}\n\nNuevos mensajes:\n${transcript}`;

      const resp = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apiKey: settings.geminiApiKey,
          backupApiKey: settings.geminiBackupApiKey,
          model: getActiveGeminiModel(),
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 220, responseMimeType: 'text/plain' },
        }),
      });
      const data = await resp.json().catch(() => ({}));
      const summaryText = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('').trim();
      if (resp.ok && summaryText) {
        bond.storySummary = summaryText.slice(0, 650);
        bond.summarizedUpTo = history.length - 16;
        saveBond();
        if (storySummaryInput) storySummaryInput.value = bond.storySummary;
      }
    } catch {
      // ignore
    } finally {
      isSummarizing = false;
    }
  }

  function buildDynamicSystemPrompt() {
    const char = getActiveChar();
    const activeChat = getActiveChat();
    const lvl = getAffectionLevel(bond.affection);
    const presets = char.personalityPresets || {};
    const preset = presets[settings.personalityPreset] || presets.canon || Object.values(presets)[0];

    let extra = `\n\n=== PREFERENCIAS Y ESTILO DE CONVERSACIÓN ===\n`;
    extra += `- Actitud activa: ${preset ? preset.instruction : ''}\n`;

    // Active Persona
    const personas = Array.isArray(settings.personas) ? settings.personas : DEFAULT_PERSONAS;
    const activePersona = personas.find((p) => p.id === settings.activePersonaId) || personas[0];
    const displayName = (activePersona && activePersona.id !== 'default' && activePersona.name)
      ? activePersona.name
      : (settings.userNickname || '').trim();

    if (displayName) {
      extra += `- El usuario se llama "${displayName}" (pronombres: ${activePersona?.pronouns || 'neutro'}). Llámalo por su nombre cuando sea natural.\n`;
    }
    if (activePersona && activePersona.desc && activePersona.desc.trim()) {
      extra += `- Identidad / Apariencia del usuario en este rol: ${activePersona.desc.trim()}\n`;
    }

    if (activeChat && activeChat.sceneLocation && activeChat.sceneLocation.trim()) {
      extra += `- Escenario / Lugar actual donde están ahora mismo: ${activeChat.sceneLocation.trim()}\n`;
    }

    if (settings.replyLength === 'short') {
      extra += `- Longitud preferida: CORTA. Envía solo 1 o 2 burbujas breves y ágiles tipo chat rápido.\n`;
    } else if (settings.replyLength === 'detailed') {
      extra += `- Longitud preferida: DETALLADA. Envía de 2 a 4 burbujas ricas en expresividad, reacciones y *acciones breves*.\n`;
    } else {
      extra += `- Longitud preferida: NORMAL (1 a 3 burbujas naturales).\n`;
    }

    if (settings.customHack && settings.customHack.trim()) {
      extra += `- Reglas/Contexto extra del usuario: ${settings.customHack.trim()}\n`;
    }

    extra += `\n=== ESTADO ACTUAL DEL VÍNCULO ===\n- Confianza: ${bond.affection}/100 (${lvl.title} — ${lvl.hint})\n`;

    const pinnedMsgs = history.filter((m) => m.pinned);
    if (pinnedMsgs.length) {
      extra += `\n=== MENSAJES FIJADOS IMPORTANTES (NUNCA OLVIDAR) ===\n`;
      for (const pm of pinnedMsgs.slice(-12)) {
        extra += `- [${pm.role === 'user' ? 'Usuario' : char.name}]: ${stripMarkup(pm.text)}\n`;
      }
    }

    if (bond.storySummary && bond.storySummary.trim()) {
      extra += `\n=== RESUMEN DE ESCENAS ANTERIORES ===\n${bond.storySummary.trim()}\n`;
    }

    if (bond.memories.length) {
      const grouped = bond.memories.map((m) => `[${m.category}] ${m.text}`).join(' | ');
      extra += `\n=== RECUERDOS DE ESTE CHAT ===\n${grouped}\n`;
    }

    return char.systemPrompt + extra;
  }

  // ================= KINETIC TEXT & SANS BLIPS =================
  function parseKineticTokens(text) {
    const tokens = [];
    const regex = /\[(shake|wave|whisper|glow|glitch)\]([\s\S]*?)\[\/\1\]|\*([^*\n]+)\*/gi;
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        tokens.push({ type: 'dialogue', fx: null, text: text.slice(lastIndex, match.index) });
      }
      if (match[1]) {
        tokens.push({ type: 'dialogue', fx: match[1].toLowerCase(), text: match[2] });
      } else if (match[3]) {
        tokens.push({ type: 'action', fx: null, text: `*${match[3]}*` });
      }
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < text.length) {
      tokens.push({ type: 'dialogue', fx: null, text: text.slice(lastIndex) });
    }

    return tokens.length ? tokens : [{ type: 'dialogue', fx: null, text }];
  }

  function createFxCharSpan(ch, idx) {
    const span = document.createElement('span');
    span.className = 'fx-char';
    span.style.setProperty('--ci', idx);
    span.textContent = ch;
    return span;
  }

  function renderRichText(container, text) {
    container.innerHTML = '';
    const tokens = parseKineticTokens(text);

    for (const tok of tokens) {
      if (tok.type === 'action') {
        const span = document.createElement('span');
        span.className = 'msg-action';
        span.textContent = tok.text;
        container.appendChild(span);
      } else if (tok.fx) {
        const wrap = document.createElement('span');
        wrap.className = `fx-${tok.fx}`;
        if (tok.fx === 'whisper' || tok.fx === 'glow') {
          wrap.textContent = tok.text;
        } else {
          for (let i = 0; i < tok.text.length; i++) {
            wrap.appendChild(createFxCharSpan(tok.text[i], i));
          }
        }
        container.appendChild(wrap);
      } else {
        container.appendChild(document.createTextNode(tok.text));
      }
    }
  }

  function ensureAudioCtx() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function resolveSansStyle() {
    if (settings.sansStyle && settings.sansStyle !== 'auto') return settings.sansStyle;
    return getActiveChar().defaultSansStyle || 'cute';
  }

  function playSansBlip(emotion = 'neutral', styleOverride = null, fxOverride = null) {
    if (!settings.sansEnabled && !styleOverride) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;

    const style = styleOverride || resolveSansStyle();
    const now = ctx.currentTime;

    let baseFreq = 435;
    let wave = 'triangle';
    let duration = 0.052;
    let filterFreq = 1950;

    if (style === 'sans') {
      baseFreq = 165;
      wave = 'square';
      duration = 0.058;
      filterFreq = 740;
    } else if (style === 'chiptune') {
      baseFreq = 515;
      wave = 'square';
      duration = 0.044;
      filterFreq = 2200;
    }

    const emotionMult = {
      neutral: 1.0,
      happy: 1.15,
      nervous: 1.12,
      scared: 1.24,
      sad: 0.84,
      shy: 1.08,
      surprised: 1.22,
      annoyed: 0.9,
    }[emotion] || 1.0;

    const volScale = Math.max(0.1, Math.min(1, (Number(settings.sansVolume) || 70) / 100));
    let fxMult = 1.0;
    let vol = (style === 'sans' ? 0.11 : 0.13) * volScale;

    if (fxOverride === 'shake') { fxMult = 1.18; vol *= 1.15; }
    else if (fxOverride === 'whisper') { fxMult = 0.86; vol *= 0.48; }
    else if (fxOverride === 'wave') { fxMult = 1.1; }
    else if (fxOverride === 'glitch') { fxMult = 0.7 + Math.random() * 0.7; wave = 'sawtooth'; }

    const jitter = (Math.random() - 0.5) * (emotion === 'scared' || fxOverride === 'shake' ? 0.15 : 0.07);
    const freq = Math.max(90, baseFreq * emotionMult * fxMult * (1 + jitter));

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * (style === 'sans' ? 0.92 : 1.04), now + duration);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  async function typewriteBubble(textEl, fullText, emotion, myToken, playBlips = true) {
    const baseSpeed = Number(settings.textSpeedMs);
    if (baseSpeed <= 0) {
      renderRichText(textEl, fullText);
      if (playBlips && settings.sansEnabled) playSansBlip(emotion);
      scrollToBottom();
      return;
    }

    textEl.innerHTML = '';
    skipCurrentTypewriter = false;

    const tokens = parseKineticTokens(fullText);
    const hasDialogue = tokens.some((t) => t.type === 'dialogue' && t.text.trim().length > 0);
    if (playBlips && settings.sansEnabled && hasDialogue) setSpeakingUI(true);

    const emoFactor = emotion === 'scared' ? 0.82 : emotion === 'sad' ? 1.28 : 1.0;
    const speedBase = Math.max(6, Math.round(baseSpeed * emoFactor));
    let charCounter = 0;

    const onSkipClick = () => { skipCurrentTypewriter = true; };
    textEl.addEventListener('click', onSkipClick, { once: true });

    for (const tok of tokens) {
      if (myToken !== generationToken || skipCurrentTypewriter) break;

      let container;
      if (tok.type === 'action') {
        container = document.createElement('span');
        container.className = 'msg-action';
        textEl.appendChild(container);
      } else if (tok.fx) {
        container = document.createElement('span');
        container.className = `fx-${tok.fx}`;
        textEl.appendChild(container);
      } else {
        container = document.createTextNode('');
        textEl.appendChild(container);
      }

      const usePerCharSpan = tok.fx && tok.fx !== 'whisper' && tok.fx !== 'glow';

      for (let i = 0; i < tok.text.length; i++) {
        if (myToken !== generationToken || skipCurrentTypewriter) break;
        const ch = tok.text[i];

        if (usePerCharSpan) {
          container.appendChild(createFxCharSpan(ch, i));
        } else {
          container.textContent += ch;
        }
        scrollToBottom();

        const isSpace = /\s/.test(ch);
        const isPunct = /[.,!?¿¡…—*]/.test(ch);

        if (playBlips && settings.sansEnabled && tok.type === 'dialogue' && !isSpace && !isPunct) {
          if (charCounter % 2 === 0) {
            playSansBlip(emotion, null, tok.fx);
          }
          charCounter++;
        }

        const stepSpeed = tok.type === 'action' ? Math.max(6, speedBase * 0.55) : speedBase;
        const pause = isPunct ? stepSpeed * 2.3 : isSpace ? stepSpeed * 0.45 : stepSpeed;
        await sleep(pause);
      }
    }

    textEl.removeEventListener('click', onSkipClick);
    renderRichText(textEl, fullText);
    scrollToBottom();
    if (playBlips && settings.sansEnabled && hasDialogue) setSpeakingUI(false);
  }

  // ================= EMOTIONS & VISUALS =================
  function setEmotion(emotionKey) {
    const char = getActiveChar();
    const validKey = char.emotions[emotionKey] ? emotionKey : 'neutral';
    const info = char.emotions[validKey];
    currentEmotion = validKey;

    characterStage.dataset.emotion = validKey;
    document.documentElement.style.setProperty('--emotion-accent', info.accent);
    emotionEmoji.textContent = info.emoji;
    emotionLabel.textContent = info.label;
    miniEmoTag.textContent = `${info.emoji} ${info.label}`;

    if (!isGenerating && !isBursting) {
      statusText.textContent = info.statusText;
    }

    if (currentImageSrc !== info.image) {
      currentImageSrc = info.image;
      portraitImg.classList.add('fading');
      setTimeout(() => {
        portraitImg.src = info.image;
        miniAvatar.src = info.image;
        portraitImg.classList.remove('fading');
      }, 120);
    }

    spawnParticles(validKey);
  }

  function spawnParticles(emotionKey, customCount = null, customPool = null) {
    const charParticles = getActiveChar().particles || {};
    const pool = customPool || charParticles[emotionKey] || ['✨'];
    const count = customCount ?? (emotionKey === 'neutral' ? 1 : 3);
    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = 'particle';
      p.textContent = pool[Math.floor(Math.random() * pool.length)];
      p.style.left = `${14 + Math.random() * 72}%`;
      p.style.top = `${28 + Math.random() * 52}%`;
      p.style.animationDelay = `${i * 0.12}s`;
      emotionParticles.appendChild(p);
      setTimeout(() => p.remove(), 2300);
    }
  }

  function triggerWorldFx(fxClass) {
    if (!fxClass) return;
    if (fxClass === 'fx-shake') {
      appShell.classList.remove('fx-shake');
      void appShell.offsetWidth;
      appShell.classList.add('fx-shake');
      setTimeout(() => appShell.classList.remove('fx-shake'), 1000);
      return;
    }
    worldFxOverlay.className = `world-fx-overlay ${fxClass}`;
    setTimeout(() => {
      worldFxOverlay.className = 'world-fx-overlay';
    }, 1700);
  }

  function setTypingUI(active, label = null) {
    const charName = getActiveChar().name;
    const text = label || `${charName} está escribiendo...`;
    typingBar.classList.toggle('visible', active);
    typingLabel.textContent = text;
    if (active) {
      statusDot.className = 'status-dot typing';
      miniStatusDot.className = 'mini-status-dot typing';
      statusText.textContent = text;
    } else {
      statusDot.className = 'status-dot';
      miniStatusDot.className = 'mini-status-dot';
      statusText.textContent = getActiveChar().emotions[currentEmotion]?.statusText || 'En línea';
    }
  }

  function setSpeakingUI(active) {
    characterStage.classList.toggle('is-speaking', active);
    if (active) {
      statusDot.className = 'status-dot speaking';
      miniStatusDot.className = 'mini-status-dot speaking';
    } else if (!isGenerating && !isBursting) {
      statusDot.className = 'status-dot';
      miniStatusDot.className = 'mini-status-dot';
    }
  }

  // ================= MESSAGES RENDERING, SWIPES, PINS & ACTIONS =================
  function syncEmotionFromHistory() {
    const char = getActiveChar();
    const lastAssistant = [...history].reverse().find((m) => m.role === 'assistant');
    setEmotion(lastAssistant?.emotion || char.defaultEmotion || 'neutral');
  }

  function getTurnBoundsAt(idx) {
    if (idx < 0 || idx >= history.length) return { start: idx, end: idx };
    const target = history[idx];
    if (target.turnId) {
      let start = idx;
      let end = idx;
      while (start > 0 && history[start - 1].turnId === target.turnId) start--;
      while (end < history.length - 1 && history[end + 1].turnId === target.turnId) end++;
      return { start, end };
    }
    let start = idx;
    let end = idx;
    while (start > 0 && history[start - 1].role === 'assistant' && !history[start - 1].turnId) start--;
    while (end < history.length - 1 && history[end + 1].role === 'assistant' && !history[end + 1].turnId) end++;
    return { start, end };
  }

  function swipeTurn(turnId, delta) {
    const active = getActiveChat();
    if (!active.swipes || !active.swipes[turnId]) return;
    const entry = active.swipes[turnId];
    const nextIndex = entry.index + delta;
    if (nextIndex < 0 || nextIndex >= entry.variants.length) return;

    cancelOngoingActivity();
    entry.index = nextIndex;
    const replacement = entry.variants[nextIndex].map((b) => ({
      ...b,
      id: b.id || `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      turnId,
    }));

    const firstIdx = history.findIndex((m) => m.turnId === turnId);
    if (firstIdx === -1) return;
    let endIdx = firstIdx;
    while (endIdx < history.length - 1 && history[endIdx + 1].turnId === turnId) endIdx++;

    history.splice(firstIdx, endIdx - firstIdx + 1, ...replacement);
    saveHistory();
    renderAllMessages();
    syncEmotionFromHistory();
  }

  function refreshQuickRetryButtons() {
    messagesContainer.querySelectorAll('.msg-retry-quick, .swipe-controls').forEach((el) => el.remove());
    if (history.length === 0) return;

    const lastMsg = history[history.length - 1];
    if (lastMsg.role !== 'assistant') return;

    const row = messagesContainer.querySelector(`.msg-row[data-msg-id="${lastMsg.id}"]`);
    const meta = row && row.querySelector('.msg-meta');
    if (!meta) return;

    const active = getActiveChat();
    const swipeEntry = lastMsg.turnId && active.swipes ? active.swipes[lastMsg.turnId] : null;
    if (swipeEntry && swipeEntry.variants.length > 1) {
      const wrap = document.createElement('span');
      wrap.className = 'swipe-controls';

      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'swipe-btn';
      prevBtn.textContent = '◀';
      prevBtn.disabled = swipeEntry.index <= 0;
      prevBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        swipeTurn(lastMsg.turnId, -1);
      });

      const countSpan = document.createElement('span');
      countSpan.className = 'swipe-counter';
      countSpan.textContent = `${swipeEntry.index + 1}/${swipeEntry.variants.length}`;

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'swipe-btn';
      nextBtn.textContent = '▶';
      nextBtn.disabled = swipeEntry.index >= swipeEntry.variants.length - 1;
      nextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        swipeTurn(lastMsg.turnId, 1);
      });

      wrap.appendChild(prevBtn);
      wrap.appendChild(countSpan);
      wrap.appendChild(nextBtn);
      meta.insertBefore(wrap, meta.lastElementChild);
    }

    const retryBtn = document.createElement('button');
    retryBtn.type = 'button';
    retryBtn.className = 'msg-meta-btn msg-retry-quick';
    retryBtn.title = 'Reintentar / nueva versión';
    retryBtn.textContent = '🔄';
    retryBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      retryFromMessage(lastMsg.id);
    });
    meta.insertBefore(retryBtn, meta.lastElementChild);
  }

  function togglePinMessage(msgId) {
    const msg = history.find((m) => m.id === msgId);
    if (!msg) return;
    msg.pinned = !msg.pinned;
    saveHistory();
    renderAllMessages();
    renderPinnedUI();
    showToast(msg.pinned ? '📌 Mensaje fijado (no lo olvidará)' : 'Mensaje desfijado');
  }

  function renderPinnedUI() {
    if (!pinnedList || !pinnedCount) return;
    const pinned = history.filter((m) => m.pinned);
    pinnedCount.textContent = String(pinned.length);
    if (!pinned.length) {
      pinnedList.textContent = 'Toca ⋯ → 📌 Fijar en cualquier mensaje importante para que nunca lo olvide.';
      return;
    }
    pinnedList.innerHTML = '';
    for (const m of pinned) {
      const item = document.createElement('div');
      item.className = 'pinned-item';
      const txt = document.createElement('span');
      txt.textContent = `${m.role === 'user' ? 'Tú' : getActiveChar().name}: ${stripMarkup(m.text).slice(0, 75)}`;
      const unpinBtn = document.createElement('button');
      unpinBtn.type = 'button';
      unpinBtn.className = 'mini-link-btn';
      unpinBtn.textContent = 'Quitar';
      unpinBtn.addEventListener('click', () => togglePinMessage(m.id));
      item.appendChild(txt);
      item.appendChild(unpinBtn);
      pinnedList.appendChild(item);
    }
  }

  function deleteSingleMessage(msgId) {
    const idx = history.findIndex((m) => m.id === msgId);
    if (idx === -1) return;
    cancelOngoingActivity();
    history.splice(idx, 1);
    bond.summarizedUpTo = Math.min(bond.summarizedUpTo, history.length);
    saveBond();
    saveHistory();
    renderAllMessages();
    syncEmotionFromHistory();
    showToast('🗑 Mensaje eliminado');
  }

  function rewindToMessage(msgId) {
    const idx = history.findIndex((m) => m.id === msgId);
    if (idx === -1) return;
    const removedCount = history.length - 1 - idx;
    if (removedCount <= 0) {
      showToast('Ya estás en el último mensaje.');
      return;
    }
    if (!confirm(`¿Revertir el chat hasta aquí? Se borrarán ${removedCount} mensaje(s) posteriores.`)) return;
    cancelOngoingActivity();
    history.splice(idx + 1);
    bond.summarizedUpTo = Math.min(bond.summarizedUpTo, history.length);
    saveBond();
    saveHistory();
    renderAllMessages();
    syncEmotionFromHistory();
    showToast('⏪ Conversación revertida');
  }

  function retryFromMessage(msgId) {
    const idx = history.findIndex((m) => m.id === msgId);
    if (idx === -1) return;
    cancelOngoingActivity();

    const active = getActiveChat();
    if (!active.swipes) active.swipes = {};

    const target = history[idx];
    let retryTurnId = null;

    if (target.role === 'assistant') {
      const { start, end } = getTurnBoundsAt(idx);
      const oldBubbles = history.slice(start, end + 1).map((m) => ({ ...m }));
      const isLastTurn = end === history.length - 1;

      if (isLastTurn) {
        retryTurnId = target.turnId || `t_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
        if (!active.swipes[retryTurnId]) {
          active.swipes[retryTurnId] = { variants: [oldBubbles], index: 0 };
        }
      }
      history.splice(start);
    } else {
      history.splice(idx + 1);
    }

    bond.summarizedUpTo = Math.min(bond.summarizedUpTo, history.length);
    saveBond();
    saveHistory();
    renderAllMessages();
    syncEmotionFromHistory();
    ensureAudioCtx();
    requestCharacterTurn({ isProactive: history.length === 0, retryTurnId });
  }

  function startInlineEdit(msgId, bubble, textNode) {
    const idx = history.findIndex((m) => m.id === msgId);
    if (idx === -1) return;
    const msg = history[idx];
    if (bubble.querySelector('.msg-edit-box')) return;

    const actionsBar = bubble.parentElement?.querySelector('.msg-actions-bar');
    if (actionsBar) actionsBar.classList.remove('open');

    const editBox = document.createElement('div');
    editBox.className = 'msg-edit-box';

    const ta = document.createElement('textarea');
    ta.className = 'msg-edit-textarea';
    ta.value = msg.text;
    editBox.appendChild(ta);

    const btnRow = document.createElement('div');
    btnRow.className = 'msg-edit-actions';

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'msg-edit-cancel';
    cancelBtn.textContent = 'Cancelar';
    cancelBtn.addEventListener('click', () => {
      editBox.remove();
      textNode.style.display = '';
    });

    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'msg-edit-save';
    saveBtn.textContent = 'Guardar';
    saveBtn.addEventListener('click', () => {
      const updated = ta.value.trim();
      if (!updated) return;
      msg.text = updated;
      saveHistory();
      renderRichText(textNode, updated);
      editBox.remove();
      textNode.style.display = '';
      showToast('✏️ Mensaje editado');
    });

    btnRow.appendChild(cancelBtn);
    btnRow.appendChild(saveBtn);

    if (msg.role === 'user') {
      const resendBtn = document.createElement('button');
      resendBtn.type = 'button';
      resendBtn.className = 'msg-edit-resend';
      resendBtn.textContent = 'Guardar y reintentar';
      resendBtn.addEventListener('click', () => {
        const updated = ta.value.trim();
        if (!updated) return;
        msg.text = updated;
        saveHistory();
        retryFromMessage(msg.id);
      });
      btnRow.appendChild(resendBtn);
    }

    editBox.appendChild(btnRow);
    textNode.style.display = 'none';
    bubble.insertBefore(editBox, textNode);
    ta.focus();
  }

  function renderAllMessages() {
    messagesContainer.innerHTML = '';
    let prevRole = null;
    for (const msg of history) {
      appendMessageElement(msg, msg.role !== prevRole);
      prevRole = msg.role;
    }
    refreshQuickRetryButtons();
    scrollToBottom();
  }

  function appendMessageElement(msg, isNewGroup, emptyTextInitially = false) {
    const row = document.createElement('div');
    row.className = `msg-row ${msg.role}${isNewGroup ? ' new-group' : ''}${msg.pinned ? ' pinned-msg' : ''}`;
    row.dataset.msgId = msg.id;
    if (msg.emotion) row.dataset.emotion = msg.emotion;

    if (msg.role === 'assistant') {
      const char = getActiveChar();
      const avatar = document.createElement('img');
      const emotionInfo = char.emotions[msg.emotion] || char.emotions.neutral;
      avatar.src = emotionInfo.image;
      avatar.alt = char.name;
      avatar.className = `msg-avatar${isNewGroup ? '' : ' spacer'}`;
      row.appendChild(avatar);
    }

    const wrap = document.createElement('div');
    wrap.className = 'msg-wrap';

    const bubble = document.createElement('div');
    bubble.className = 'msg-bubble';

    const textNode = document.createElement('div');
    if (!emptyTextInitially) {
      renderRichText(textNode, msg.text);
    }
    bubble.appendChild(textNode);

    const meta = document.createElement('div');
    meta.className = 'msg-meta';

    const timeSpan = document.createElement('span');
    timeSpan.textContent = formatTime(msg.timestamp);
    meta.appendChild(timeSpan);

    if (msg.pinned) {
      const pinBadge = document.createElement('span');
      pinBadge.className = 'pin-badge';
      pinBadge.textContent = '📌 Fijado';
      meta.appendChild(pinBadge);
    }

    if (msg.role === 'assistant') {
      const emo = getActiveChar().emotions[msg.emotion];
      if (emo) {
        const emoSpan = document.createElement('span');
        emoSpan.textContent = `${emo.emoji} ${emo.label}`;
        meta.appendChild(emoSpan);
      }
      if (msg.proactive) {
        const pTag = document.createElement('span');
        pTag.className = 'proactive-tag';
        pTag.textContent = 'espontáneo';
        meta.appendChild(pTag);
      }
    }

    const moreBtn = document.createElement('button');
    moreBtn.type = 'button';
    moreBtn.className = 'msg-meta-btn';
    moreBtn.title = 'Editar, fijar, revertir, reintentar o borrar';
    moreBtn.textContent = '⋯';
    meta.appendChild(moreBtn);

    bubble.appendChild(meta);
    wrap.appendChild(bubble);

    // Collapsible per-message actions bar
    const actionsBar = document.createElement('div');
    actionsBar.className = 'msg-actions-bar';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'msg-act-btn';
    editBtn.textContent = '✏️ Editar';
    editBtn.addEventListener('click', () => startInlineEdit(msg.id, bubble, textNode));

    const pinBtn = document.createElement('button');
    pinBtn.type = 'button';
    pinBtn.className = 'msg-act-btn';
    pinBtn.textContent = msg.pinned ? '📌 Desfijar' : '📌 Fijar';
    pinBtn.addEventListener('click', () => togglePinMessage(msg.id));

    const retryBtn = document.createElement('button');
    retryBtn.type = 'button';
    retryBtn.className = 'msg-act-btn';
    retryBtn.textContent = '🔄 Reintentar';
    retryBtn.addEventListener('click', () => retryFromMessage(msg.id));

    const rewindBtn = document.createElement('button');
    rewindBtn.type = 'button';
    rewindBtn.className = 'msg-act-btn';
    rewindBtn.textContent = '⏪ Revertir';
    rewindBtn.addEventListener('click', () => rewindToMessage(msg.id));

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'msg-act-btn danger';
    delBtn.textContent = '🗑 Borrar';
    delBtn.addEventListener('click', () => deleteSingleMessage(msg.id));

    actionsBar.appendChild(editBtn);
    actionsBar.appendChild(pinBtn);
    actionsBar.appendChild(retryBtn);
    actionsBar.appendChild(rewindBtn);
    actionsBar.appendChild(delBtn);

    moreBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !actionsBar.classList.contains('open');
      messagesContainer.querySelectorAll('.msg-actions-bar.open').forEach((b) => b.classList.remove('open'));
      if (willOpen) actionsBar.classList.add('open');
    });

    wrap.appendChild(actionsBar);
    row.appendChild(wrap);
    messagesContainer.appendChild(row);
    return { row, textNode };
  }

  function addMessageToHistory(role, text, emotion = 'neutral', proactive = false, emptyTextInitially = false, turnId = null) {
    const prev = history[history.length - 1];
    const isNewGroup = !prev || prev.role !== role;
    const msg = {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      role,
      text,
      emotion,
      proactive,
      turnId: turnId || undefined,
      timestamp: Date.now(),
    };
    history.push(msg);
    saveHistory();
    const els = appendMessageElement(msg, isNewGroup, emptyTextInitially);
    refreshQuickRetryButtons();
    scrollToBottom();
    return { msg, ...els };
  }

  function scrollToBottom() {
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  // ================= GEMINI + FLUID ENGINE =================
  function buildGeminiContents(extraPrompt = null) {
    const recent = history.slice(-34);
    const merged = [];

    for (const item of recent) {
      const role = item.role === 'user' ? 'user' : 'model';
      const formatted = role === 'model'
        ? `[emoción: ${item.emotion || 'neutral'}] ${item.text}`
        : item.text;

      if (merged.length > 0 && merged[merged.length - 1].role === role) {
        merged[merged.length - 1].parts[0].text += `\n${formatted}`;
      } else {
        merged.push({ role, parts: [{ text: formatted }] });
      }
    }

    let combinedExtra = extraPrompt || '';
    if (queuedSecretIdea) {
      combinedExtra += `${combinedExtra ? '\n' : ''}[DIRECTOR — IDEA SECRETA PARA ESTE TURNO]: ${queuedSecretIdea}`;
      queuedSecretIdea = '';
      updateQueuedIdeaUI();
    }

    if (combinedExtra) {
      if (merged.length > 0 && merged[merged.length - 1].role === 'user') {
        merged[merged.length - 1].parts[0].text += `\n${combinedExtra}`;
      } else {
        merged.push({ role: 'user', parts: [{ text: combinedExtra }] });
      }
    }

    if (merged.length > 0 && merged[0].role === 'model') {
      merged.unshift({
        role: 'user',
        parts: [{ text: '(El usuario acaba de abrir el chat contigo)' }],
      });
    }

    return merged;
  }

  function parseCharacterResponse(rawText) {
    const cleaned = rawText
      .trim()
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```$/i, '')
      .trim();

    const maxBubbles = settings.replyLength === 'short' ? 2 : settings.replyLength === 'detailed' ? 4 : 3;

    try {
      const parsed = JSON.parse(cleaned);
      if (parsed && Array.isArray(parsed.messages) && parsed.messages.length > 0) {
        return {
          messages: parsed.messages
            .filter((m) => m && typeof m.text === 'string' && m.text.trim())
            .slice(0, maxBubbles)
            .map((m) => ({
              text: m.text.trim(),
              emotion: getActiveChar().emotions[m.emotion] ? m.emotion : 'neutral',
              delay_ms: Math.min(1000, Math.max(200, Number(m.delay_ms) || 480)),
              speak: m.speak !== false,
            })),
          affection_delta: Math.max(-5, Math.min(6, Number(parsed.affection_delta) || 0)),
          memory_note: parsed.memory_note || '',
          wants_followup: parsed.wants_followup !== false,
          followup_seconds: Math.min(120, Math.max(20, Number(parsed.followup_seconds) || settings.proactiveSeconds)),
        };
      }
    } catch {
      // Fallback
    }

    const fallbackLines = cleaned.split(/\n+/).map((s) => s.trim()).filter(Boolean).slice(0, maxBubbles);
    return {
      messages: (fallbackLines.length ? fallbackLines : ['ehh... perdón, me distraje un segundo']).map((line) => ({
        text: line,
        emotion: currentEmotion || 'neutral',
        delay_ms: 400,
        speak: true,
      })),
      affection_delta: 0,
      memory_note: '',
      wants_followup: true,
      followup_seconds: settings.proactiveSeconds,
    };
  }

  function sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  async function requestCharacterTurn({ isProactive = false, customPrompt = null, retryTurnId = null } = {}) {
    if (!hasUsableApiKey()) {
      updateControlsUI();
      if (!isProactive) {
        showToast('Agrega tu API Key de Google Gemini en ⚙️ Ajustes → APIs', true);
        openSettings('tabApis');
      }
      return;
    }

    if (activeChatAbort) activeChatAbort.abort();
    const abortCtrl = new AbortController();
    activeChatAbort = abortCtrl;
    const clientTimeout = setTimeout(() => abortCtrl.abort(), 28000);

    const myToken = ++generationToken;
    clearProactiveTimer();
    isGenerating = true;
    const charName = getActiveChar().name;
    setTypingUI(true, isProactive ? `${charName} quiere decirte algo...` : `${charName} está escribiendo...`);

    try {
      const extraPrompt = customPrompt || (isProactive
        ? `[INICIATIVA PROPIA] El usuario lleva un rato sin escribir (${unansweredProactiveCount === 0 ? 'primer toque espontáneo' : 'segundo toque breve'}). Escribe algo natural por tu cuenta sin mencionar este aviso.`
        : null);

      const contents = buildGeminiContents(extraPrompt);

      const resp = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: abortCtrl.signal,
        body: JSON.stringify({
          apiKey: settings.geminiApiKey,
          backupApiKey: settings.geminiBackupApiKey,
          model: getActiveGeminiModel(),
          systemInstruction: buildDynamicSystemPrompt(),
          contents,
          generationConfig: {
            responseMimeType: 'application/json',
          },
        }),
      });

      clearTimeout(clientTimeout);
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) throw new Error(data.error || `Error HTTP ${resp.status}`);
      if (myToken !== generationToken) return;

      const rawText = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
      if (!rawText) throw new Error('Gemini devolvió una respuesta vacía.');

      const plan = parseCharacterResponse(rawText);
      if (plan.affection_delta) adjustAffection(plan.affection_delta);
      if (plan.memory_note) addMemoryNote(plan.memory_note);

      const turnId = retryTurnId || `t_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
      const burstRecord = [];

      isGenerating = false;
      isBursting = true;

      for (let i = 0; i < plan.messages.length; i++) {
        if (myToken !== generationToken) {
          isBursting = false;
          setTypingUI(false);
          return;
        }

        const bubble = plan.messages[i];
        setTypingUI(true);

        const computedDelay = i === 0
          ? 140
          : Math.min(680, Math.max(240, Math.round(bubble.delay_ms * 0.45)));

        await sleep(computedDelay);

        if (myToken !== generationToken) {
          isBursting = false;
          setTypingUI(false);
          return;
        }

        setEmotion(bubble.emotion);
        const animateTyping = Number(settings.textSpeedMs) > 0;
        const { msg, textNode } = addMessageToHistory(
          'assistant',
          bubble.text,
          bubble.emotion,
          isProactive && i === 0,
          animateTyping,
          turnId
        );
        burstRecord.push({ ...msg });

        setTypingUI(false);
        await typewriteBubble(textNode, bubble.text, bubble.emotion, myToken, bubble.speak);

        if (i < plan.messages.length - 1) {
          await sleep(140);
        }
      }

      // Save this reply as a swipe variant!
      const active = getActiveChat();
      if (!active.swipes) active.swipes = {};
      if (active.swipes[turnId]) {
        active.swipes[turnId].variants.push(burstRecord);
        active.swipes[turnId].index = active.swipes[turnId].variants.length - 1;
      } else {
        active.swipes[turnId] = { variants: [burstRecord], index: 0 };
      }
      // Keep swipe history lightweight for older turns
      const swipeKeys = Object.keys(active.swipes);
      if (swipeKeys.length > 15) {
        delete active.swipes[swipeKeys[0]];
      }
      saveHistory();
      refreshQuickRetryButtons();

      isBursting = false;
      setTypingUI(false);

      if (isProactive) unansweredProactiveCount++;
      else unansweredProactiveCount = 0;

      maybeAutoSummarizeHistory();

      if (settings.proactiveEnabled && plan.wants_followup && unansweredProactiveCount < 2) {
        scheduleProactiveMessage(plan.followup_seconds || settings.proactiveSeconds);
      }
    } catch (err) {
      clearTimeout(clientTimeout);
      if (myToken !== generationToken) return;
      isGenerating = false;
      isBursting = false;
      setTypingUI(false);

      const errMsg = err.name === 'AbortError'
        ? 'Gemini tardó demasiado en responder. Revisa tu conexión o modelo en Ajustes.'
        : err.message;

      showToast(errMsg, true);
      if (!isProactive) showSystemErrorInChat(errMsg);
    } finally {
      if (activeChatAbort === abortCtrl) activeChatAbort = null;
    }
  }

  function scheduleProactiveMessage(seconds) {
    clearProactiveTimer();
    if (!settings.proactiveEnabled || !hasUsableApiKey()) return;

    const baseSec = Math.max(20, Number(seconds) || settings.proactiveSeconds);
    const jitter = Math.floor(Math.random() * 10) - 3;
    const delayMs = Math.max(18000, (baseSec + jitter) * 1000);

    proactiveTimer = setTimeout(() => {
      if (isGenerating || isBursting || pendingUserMessages.length > 0 || messageInput.value.trim().length > 0) {
        scheduleProactiveMessage(20);
        return;
      }
      if (settings.worldEventsEnabled && Math.random() < 0.22) triggerWorldEvent();
      else requestCharacterTurn({ isProactive: true });
    }, delayMs);
  }

  function clearProactiveTimer() {
    if (proactiveTimer) {
      clearTimeout(proactiveTimer);
      proactiveTimer = null;
    }
  }

  // ================= MULTI-CHAT MANAGEMENT =================
  function cancelOngoingActivity() {
    generationToken++;
    skipCurrentTypewriter = true;
    if (activeChatAbort) activeChatAbort.abort();
    clearProactiveTimer();
    isGenerating = false;
    isBursting = false;
    setTypingUI(false);
    setSpeakingUI(false);
    unansweredProactiveCount = 0;
  }

  function createNewChat() {
    cancelOngoingActivity();
    const char = getActiveChar();
    const newId = `chat_${char.id}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    const newChat = {
      id: newId,
      charId: char.id,
      title: `Chat nuevo (${char.name})`,
      updatedAt: Date.now(),
      affection: 18,
      memories: [],
      storySummary: '',
      summarizedUpTo: 0,
      messages: [],
    };
    chatsState.chats.unshift(newChat);
    chatsState.activeId = newId;
    history = newChat.messages;
    syncBondFromActiveChat();
    updateAffectionUI();
    renderMemoriesUI();
    if (storySummaryInput) storySummaryInput.value = '';
    localStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify(chatsState.chats));
    localStorage.setItem(STORAGE_KEYS.ACTIVE_CHAT, newId);
    messagesContainer.innerHTML = '';
    setEmotion(char.defaultEmotion || 'neutral');
    seedWelcomeMessage();
    closeChatsModal();
    showToast(`✨ Nuevo chat limpio con ${char.name}`);
  }

  function switchToChat(chatId) {
    if (chatId === chatsState.activeId) {
      closeChatsModal();
      return;
    }
    cancelOngoingActivity();
    chatsState.activeId = chatId;
    localStorage.setItem(STORAGE_KEYS.ACTIVE_CHAT, chatId);
    const active = getActiveChat();
    history = active.messages;
    syncBondFromActiveChat();
    updateAffectionUI();
    renderMemoriesUI();
    if (storySummaryInput) storySummaryInput.value = bond.storySummary || '';
    messagesContainer.innerHTML = '';
    seedWelcomeMessage();
    messageInput.value = active.draft || '';
    autoResizeTextarea();
    closeChatsModal();
    showToast('💬 Chat cargado');
  }

  function deleteChatById(chatId) {
    const idx = chatsState.chats.findIndex((c) => c.id === chatId);
    if (idx === -1) return;

    const wasActive = chatId === chatsState.activeId;
    chatsState.chats.splice(idx, 1);

    const charChats = getChatsForActiveChar();
    if (charChats.length === 0) {
      const char = getActiveChar();
      const freshId = `chat_${char.id}_${Date.now()}`;
      chatsState.chats.unshift({
        id: freshId,
        charId: char.id,
        title: `Chat con ${char.name}`,
        updatedAt: Date.now(),
        affection: 18,
        memories: [],
        storySummary: '',
        summarizedUpTo: 0,
        messages: [],
      });
      chatsState.activeId = freshId;
    } else if (wasActive) {
      chatsState.activeId = charChats[0].id;
    }

    localStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify(chatsState.chats));
    localStorage.setItem(STORAGE_KEYS.ACTIVE_CHAT, chatsState.activeId);

    if (wasActive) {
      cancelOngoingActivity();
      const active = getActiveChat();
      history = active.messages;
      syncBondFromActiveChat();
      updateAffectionUI();
      renderMemoriesUI();
      if (storySummaryInput) storySummaryInput.value = bond.storySummary || '';
      messagesContainer.innerHTML = '';
      setEmotion(getActiveChar().defaultEmotion || 'neutral');
      seedWelcomeMessage();
    }
    renderChatsList();
    showToast('🗑 Chat eliminado');
  }

  function renderChatsList() {
    chatsListEl.innerHTML = '';
    for (const c of getChatsForActiveChar()) {
      const item = document.createElement('div');
      item.className = `chat-item${c.id === chatsState.activeId ? ' active' : ''}`;

      const info = document.createElement('div');
      info.className = 'chat-item-info';

      const title = document.createElement('div');
      title.className = 'chat-item-title';
      title.textContent = c.title || 'Chat';

      const meta = document.createElement('div');
      meta.className = 'chat-item-meta';
      const pct = typeof c.affection === 'number' ? c.affection : 18;
      meta.textContent = `${c.messages.length} msgs · ${pct}% confianza · ${formatTime(c.updatedAt || Date.now())}`;

      info.appendChild(title);
      info.appendChild(meta);
      info.addEventListener('click', () => switchToChat(c.id));

      const delBtn = document.createElement('button');
      delBtn.className = 'chat-item-del';
      delBtn.type = 'button';
      delBtn.textContent = '🗑';
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (confirm('¿Eliminar este chat?')) deleteChatById(c.id);
      });

      item.appendChild(info);
      item.appendChild(delBtn);
      chatsListEl.appendChild(item);
    }
  }

  function openChatsModal() {
    renderChatsList();
    chatsModal.classList.add('open');
  }
  function closeChatsModal() {
    chatsModal.classList.remove('open');
  }

  // ================= CHARACTER SWITCHING & INTERACTIONS =================
  function renderInteractButtons() {
    const char = getActiveChar();
    interactRow.innerHTML = '';
    for (const act of (char.actions || [])) {
      const btn = document.createElement('button');
      btn.className = 'interact-btn';
      btn.type = 'button';
      btn.title = act.title;
      btn.textContent = act.btn;
      btn.addEventListener('click', () => {
        closeStageSheet();
        triggerQuickAction(act.key);
      });
      interactRow.appendChild(btn);
    }

    // Also populate mobile quick tray!
    quickTrayInner.innerHTML = '';

    const contChip = document.createElement('button');
    contChip.type = 'button';
    contChip.className = 'tray-chip';
    contChip.textContent = '⏭️ Continuar';
    contChip.addEventListener('click', () => {
      if (isGenerating || isBursting) return;
      ensureAudioCtx();
      quickTray.classList.remove('open');
      toggleTrayBtn.classList.remove('active');
      requestCharacterTurn({
        isProactive: true,
        customPrompt: '[CONTINUAR ESCENA] El usuario quiere que sigas hablando o narrando la escena justo desde donde se quedó, con naturalidad (1 a 3 burbujas).',
      });
    });
    quickTrayInner.appendChild(contChip);

    const otherChar = char.id === 'mequot' ? window.CHARACTERS.licorice : window.CHARACTERS.mequot;
    if (otherChar) {
      const swChip = document.createElement('button');
      swChip.type = 'button';
      swChip.className = 'tray-chip';
      swChip.textContent = otherChar.id === 'licorice' ? '🪄 Ir con Licorice' : '🎀 Ir con Mequot';
      swChip.addEventListener('click', () => switchCharacter(otherChar.id));
      quickTrayInner.appendChild(swChip);
    }

    for (const act of (char.actions || [])) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'tray-chip';
      chip.textContent = act.btn;
      chip.addEventListener('click', () => triggerQuickAction(act.key));
      quickTrayInner.appendChild(chip);
    }

    const evChip = document.createElement('button');
    evChip.type = 'button';
    evChip.className = 'tray-chip';
    evChip.textContent = '🎲 Evento';
    evChip.addEventListener('click', triggerWorldEvent);
    quickTrayInner.appendChild(evChip);
  }

  function applyCharacterHeaderUI() {
    const char = getActiveChar();
    charNameHeading.textContent = char.name;
    charBadge.textContent = char.badge;
    chatTitleEl.textContent = char.name;
    document.title = `${char.name} AI`;
    messageInput.placeholder = `Mensaje para ${char.name}...`;

    charSwitcher.querySelectorAll('.char-tab').forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.char === char.id);
    });
    const active = getActiveChat();
    messageInput.value = active.draft || '';
    autoResizeTextarea();
    renderInteractButtons();
  }

  function switchCharacter(charId) {
    if (!window.CHARACTERS[charId] || settings.activeCharId === charId) return;
    cancelOngoingActivity();
    settings.activeCharId = charId;
    settings.personalityPreset = 'canon';
    saveSettingsToStorage();

    const active = getActiveChat();
    history = active.messages;
    syncBondFromActiveChat();
    applyCharacterHeaderUI();
    updateControlsUI();
    renderMemoriesUI();
    if (storySummaryInput) storySummaryInput.value = bond.storySummary || '';

    messagesContainer.innerHTML = '';
    const char = getActiveChar();
    currentImageSrc = char.defaultPortrait;
    portraitImg.src = char.defaultPortrait;
    miniAvatar.src = char.defaultPortrait;
    setEmotion(char.defaultEmotion || 'neutral');
    seedWelcomeMessage();
    closeStageSheet();
    showToast(`Cambiaste a ${char.name}`);
  }

  charSwitcher.querySelectorAll('.char-tab').forEach((tab) => {
    tab.addEventListener('click', () => switchCharacter(tab.dataset.char));
  });

  function triggerQuickAction(actionKey) {
    const action = (getActiveChar().actions || []).find((a) => a.key === actionKey);
    if (!action) return;

    ensureAudioCtx();
    portraitWrap.classList.add('squish');
    setTimeout(() => portraitWrap.classList.remove('squish'), 200);
    spawnParticles(currentEmotion, 5, action.particles);

    if (settings.sansEnabled) {
      playSansBlip(actionKey === 'sword' || actionKey === 'diary' ? 'scared' : 'happy');
    }

    if (isGenerating || isBursting) return;
    showEventBannerInChat(action.label, false);
    requestCharacterTurn({ isProactive: false, customPrompt: action.prompt });
  }

  function triggerWorldEvent() {
    const events = getActiveChar().events || [];
    if (!events.length) return;
    const ev = events[Math.floor(Math.random() * events.length)];

    closeStageSheet();
    ensureAudioCtx();
    triggerWorldFx(ev.fx);
    setEmotion(ev.emotion);
    showEventBannerInChat(ev.banner, true);

    if (!isGenerating && !isBursting) {
      requestCharacterTurn({ isProactive: true, customPrompt: ev.prompt });
    }
  }

  portraitWrap.addEventListener('mousemove', (e) => {
    if (window.innerWidth <= 860) return;
    const rect = portraitWrap.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    portraitWrap.style.transform = `perspective(650px) rotateX(${(0.5 - y) * 12}deg) rotateY(${(x - 0.5) * 12}deg) scale(1.02)`;
    portraitSheen.style.setProperty('--mx', `${Math.round(x * 100)}%`);
    portraitSheen.style.setProperty('--my', `${Math.round(y * 100)}%`);
  });
  portraitWrap.addEventListener('mouseleave', () => { portraitWrap.style.transform = ''; });

  portraitWrap.addEventListener('click', () => {
    ensureAudioCtx();
    portraitWrap.classList.add('squish');
    setTimeout(() => portraitWrap.classList.remove('squish'), 200);
    spawnParticles('happy', 4);
    if (settings.sansEnabled) playSansBlip('happy');

    const now = Date.now();
    const firstAction = (getActiveChar().actions || [])[0];
    if (firstAction && now - lastPetReactionTime > 7000 && !isGenerating && !isBursting && hasUsableApiKey()) {
      lastPetReactionTime = now;
      closeStageSheet();
      triggerQuickAction(firstAction.key);
    }
  });

  // ================= USER SENDING =================
  function handleUserSend() {
    const text = messageInput.value.trim();
    if (!text) return;

    ensureAudioCtx();
    messageInput.value = '';
    getActiveChat().draft = '';
    autoResizeTextarea();
    clearProactiveTimer();
    unansweredProactiveCount = 0;

    addMessageToHistory('user', text);
    pendingUserMessages.push(text);

    if (isGenerating || isBursting) {
      generationToken++;
      skipCurrentTypewriter = true;
      if (activeChatAbort) activeChatAbort.abort();
      isGenerating = false;
      isBursting = false;
      setTypingUI(false);
    }

    scheduleDebouncedReply();
  }

  function scheduleDebouncedReply() {
    if (debounceTimer) clearTimeout(debounceTimer);
    const waitMs = Number(settings.debounceMs) || 900;
    bufferHint.textContent = 'Leyendo... (puedes mandar otro mensaje seguido)';

    debounceTimer = setTimeout(() => {
      debounceTimer = null;
      bufferHint.textContent = '';
      if (pendingUserMessages.length > 0) {
        pendingUserMessages = [];
        requestCharacterTurn({ isProactive: false });
      }
    }, waitMs);
  }

  function autoResizeTextarea() {
    messageInput.style.height = 'auto';
    messageInput.style.height = `${Math.min(120, messageInput.scrollHeight)}px`;
  }

  // ================= DIRECTOR, SCENE, PERSONAS & MEMORIES =================
  function switchDirectorTab(dtabId) {
    directorTabs.querySelectorAll('.stab').forEach((b) => {
      b.classList.toggle('active', b.dataset.dtab === dtabId);
    });
    document.querySelectorAll('.dtab-pane').forEach((p) => {
      p.classList.toggle('active', p.id === dtabId);
    });
  }

  directorTabs.querySelectorAll('.stab').forEach((btn) => {
    btn.addEventListener('click', () => switchDirectorTab(btn.dataset.dtab));
  });

  function getPersonasList() {
    if (!Array.isArray(settings.personas) || settings.personas.length === 0) {
      settings.personas = [...DEFAULT_PERSONAS];
    }
    return settings.personas;
  }

  function resetPersonaForm() {
    editingPersonaId = null;
    personaFormTitle.textContent = '✨ Crear nueva Persona';
    personaNameInput.value = '';
    personaPronounsSelect.value = 'ella';
    personaDescInput.value = '';
    savePersonaBtn.textContent = '+ Guardar Persona';
    resetPersonaFormBtn.style.display = 'none';
  }

  function renderPersonasList() {
    const list = getPersonasList();
    personasListEl.innerHTML = '';

    for (const p of list) {
      const card = document.createElement('div');
      card.className = `persona-card${p.id === settings.activePersonaId ? ' active' : ''}`;

      const info = document.createElement('div');
      info.className = 'persona-info';

      const name = document.createElement('div');
      name.className = 'persona-name';
      name.textContent = `${p.id === settings.activePersonaId ? '✅ ' : '🪪 '}${p.name} (${p.pronouns || 'ella'})`;

      const desc = document.createElement('div');
      desc.className = 'persona-desc';
      desc.textContent = p.desc ? p.desc : 'Usa tu apodo normal de Ajustes';

      info.appendChild(name);
      info.appendChild(desc);
      info.addEventListener('click', () => {
        settings.activePersonaId = p.id;
        saveSettingsToStorage();
        renderPersonasList();
        showToast(`🪪 Persona activa: ${p.name}`);
      });

      const actions = document.createElement('div');
      actions.className = 'persona-actions';

      if (p.id !== 'default') {
        const editB = document.createElement('button');
        editB.type = 'button';
        editB.className = 'msg-meta-btn';
        editB.textContent = '✏️';
        editB.addEventListener('click', (e) => {
          e.stopPropagation();
          editingPersonaId = p.id;
          personaFormTitle.textContent = `✏️ Editando a "${p.name}"`;
          personaNameInput.value = p.name;
          personaPronounsSelect.value = p.pronouns || 'ella';
          personaDescInput.value = p.desc || '';
          savePersonaBtn.textContent = 'Guardar cambios';
          resetPersonaFormBtn.style.display = 'inline-flex';
        });
        actions.appendChild(editB);

        const delB = document.createElement('button');
        delB.type = 'button';
        delB.className = 'msg-meta-btn';
        delB.textContent = '🗑';
        delB.addEventListener('click', (e) => {
          e.stopPropagation();
          settings.personas = getPersonasList().filter((x) => x.id !== p.id);
          if (settings.activePersonaId === p.id) settings.activePersonaId = 'default';
          saveSettingsToStorage();
          renderPersonasList();
          showToast('Persona eliminada');
        });
        actions.appendChild(delB);
      }

      card.appendChild(info);
      card.appendChild(actions);
      personasListEl.appendChild(card);
    }
  }

  savePersonaBtn.addEventListener('click', () => {
    const name = personaNameInput.value.trim();
    if (!name) {
      showToast('Ponle un nombre a tu Persona primero.', true);
      return;
    }
    const pronouns = personaPronounsSelect.value;
    const desc = personaDescInput.value.trim();
    const list = getPersonasList();

    if (editingPersonaId) {
      const target = list.find((p) => p.id === editingPersonaId);
      if (target) {
        target.name = name;
        target.pronouns = pronouns;
        target.desc = desc;
      }
      showToast(`✏️ Persona "${name}" actualizada`);
    } else {
      const newP = { id: `p_${Date.now()}`, name, pronouns, desc };
      list.push(newP);
      settings.activePersonaId = newP.id;
      showToast(`🪪 Persona "${name}" creada y activada`);
    }

    saveSettingsToStorage();
    resetPersonaForm();
    renderPersonasList();
  });

  resetPersonaFormBtn.addEventListener('click', resetPersonaForm);

  function buildDirectorUI() {
    const char = getActiveChar();
    const activeChat = getActiveChat();
    const presets = char.personalityPresets || {};
    if (!presets[settings.personalityPreset]) settings.personalityPreset = 'canon';

    sceneLocationInput.value = activeChat.sceneLocation || '';
    scenePresetsChips.innerHTML = '';
    for (const sc of (char.scenePresets || [])) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'idea-chip';
      chip.textContent = sc;
      chip.addEventListener('click', () => {
        sceneLocationInput.value = sc;
      });
      scenePresetsChips.appendChild(chip);
    }

    personalityPresetsEl.innerHTML = '';
    for (const [key, info] of Object.entries(presets)) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `preset-pill${settings.personalityPreset === key ? ' active' : ''}`;
      btn.textContent = info.label;
      btn.addEventListener('click', () => {
        settings.personalityPreset = key;
        saveSettingsToStorage();
        buildDirectorUI();
        showToast(`Actitud: ${info.label}`);
      });
      personalityPresetsEl.appendChild(btn);
    }

    directorIdeaChipsEl.innerHTML = '';
    for (const idea of (char.directorIdeas || [])) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'idea-chip';
      chip.textContent = idea.label;
      chip.addEventListener('click', () => {
        secretIdeaInput.value = idea.prompt;
        secretIdeaInput.focus();
      });
      directorIdeaChipsEl.appendChild(chip);
    }

    customHackInput.value = settings.customHack || '';
    storySummaryInput.value = bond.storySummary || '';
    renderPersonasList();
    renderPinnedUI();
    renderMemoriesUI();
    updateQueuedIdeaUI();
  }

  function updateQueuedIdeaUI() {
    if (queuedSecretIdea) {
      queuedIdeaBanner.style.display = 'block';
      queuedIdeaBanner.textContent = `📌 Para el siguiente turno: "${queuedSecretIdea}"`;
    } else {
      queuedIdeaBanner.style.display = 'none';
    }
  }

  function openDirector() {
    buildDirectorUI();
    directorModal.classList.add('open');
  }
  function closeDirector() {
    directorModal.classList.remove('open');
  }

  injectNowBtn.addEventListener('click', () => {
    const idea = secretIdeaInput.value.trim();
    if (!idea) {
      showToast('Elige o escribe una idea primero.', true);
      return;
    }
    settings.customHack = customHackInput.value.trim();
    saveSettingsToStorage();
    secretIdeaInput.value = '';
    closeDirector();
    ensureAudioCtx();
    requestCharacterTurn({
      isProactive: true,
      customPrompt: `[DIRECTOR — IDEA SECRETA INMEDIATA]: ${idea} (Actúa esto ahora mismo con naturalidad sin mencionar al director).`,
    });
  });

  queueIdeaBtn.addEventListener('click', () => {
    const idea = secretIdeaInput.value.trim();
    if (!idea) return;
    queuedSecretIdea = idea;
    secretIdeaInput.value = '';
    updateQueuedIdeaUI();
    showToast('📌 Idea lista para tu próximo mensaje');
  });

  addMemoryBtn.addEventListener('click', () => {
    const txt = newMemoryInput.value.trim();
    if (!txt) return;
    addMemoryNote({ category: newMemoryCategory.value, text: txt });
    newMemoryInput.value = '';
    showToast('🧠 Recuerdo añadido');
  });

  newMemoryInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addMemoryBtn.click();
    }
  });

  saveDirectorBtn.addEventListener('click', () => {
    settings.customHack = customHackInput.value.trim();
    const active = getActiveChat();
    active.sceneLocation = sceneLocationInput.value.trim();
    bond.storySummary = storySummaryInput.value.trim();
    saveSettingsToStorage();
    saveBond();
    closeDirector();
    showToast('🎬 Cambios guardados');
  });

  // ================= SETTINGS MODAL & TABS =================
  function switchSettingsTab(tabId) {
    settingsTabs.querySelectorAll('.stab').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === tabId);
    });
    document.querySelectorAll('.tab-pane').forEach((p) => {
      p.classList.toggle('active', p.id === tabId);
    });
  }

  settingsTabs.querySelectorAll('.stab').forEach((btn) => {
    btn.addEventListener('click', () => switchSettingsTab(btn.dataset.tab));
  });

  function updateControlsUI() {
    apiBanner.classList.toggle('visible', !hasUsableApiKey());
    toggleSansBtn.classList.toggle('active', settings.sansEnabled);
    toggleSansBtn.textContent = settings.sansEnabled ? '💀 Sonido Sans ON' : '🔇 Silencio';
    serverKeyNotice.style.display = serverKeyCount > 0 ? 'block' : 'none';
    updateAffectionUI();
  }

  function openSettings(defaultTab = 'tabGeneral') {
    userNicknameInput.value = settings.userNickname || '';
    themeSelect.value = settings.theme || 'gothic';
    fontSizeSelect.value = settings.fontSize || 'normal';

    bubbleColorRow.querySelectorAll('.color-dot').forEach((d) => {
      d.classList.toggle('active', d.dataset.bcolor === (settings.bubbleColor || 'crimson'));
    });
    const hasWall = Boolean(localStorage.getItem(STORAGE_KEYS.WALLPAPER));
    wallpaperDimField.style.display = hasWall ? 'flex' : 'none';
    wallpaperDimRange.value = settings.wallpaperDim ?? 72;
    wallpaperDimValue.textContent = `${wallpaperDimRange.value}%`;

    sansEnabledCheck.checked = settings.sansEnabled !== false;
    sansStyleSelect.value = settings.sansStyle || 'auto';
    sansVolumeRange.value = settings.sansVolume ?? 70;
    sansVolumeValue.textContent = `${sansVolumeRange.value}%`;
    textSpeedRange.value = settings.textSpeedMs ?? 18;
    textSpeedValue.textContent = describeSpeed(Number(textSpeedRange.value));

    replyLengthSelect.value = settings.replyLength || 'normal';
    debounceRange.value = settings.debounceMs || 900;
    debounceValue.textContent = `${(Number(debounceRange.value) / 1000).toFixed(1)}s`;
    proactiveEnabledCheck.checked = settings.proactiveEnabled !== false;
    proactiveRange.value = settings.proactiveSeconds || 45;
    proactiveValue.textContent = `${proactiveRange.value}s`;
    worldEventsCheck.checked = settings.worldEventsEnabled !== false;

    geminiApiKeyInput.value = settings.geminiApiKey || '';
    geminiBackupApiKeyInput.value = settings.geminiBackupApiKey || '';

    const hasOpt = [...geminiModelSelect.options].some((o) => o.value === settings.geminiModel);
    if (hasOpt) {
      geminiModelSelect.value = settings.geminiModel;
    } else {
      geminiModelSelect.value = 'custom';
      geminiCustomModelInput.value = settings.geminiModel;
    }
    if (settings.geminiModel === 'custom') {
      geminiCustomModelInput.value = settings.geminiCustomModel;
    }
    customModelField.style.display = geminiModelSelect.value === 'custom' ? 'flex' : 'none';
    serverKeyNotice.style.display = serverKeyCount > 0 ? 'block' : 'none';
    testGeminiStatus.textContent = '';

    switchSettingsTab(typeof defaultTab === 'string' ? defaultTab : 'tabGeneral');
    settingsModal.classList.add('open');
  }

  function closeSettings() {
    settingsModal.classList.remove('open');
  }

  function saveSettingsFromModal() {
    settings.userNickname = userNicknameInput.value.trim();
    settings.theme = themeSelect.value;
    settings.fontSize = fontSizeSelect.value;
    settings.wallpaperDim = Number(wallpaperDimRange.value) || 72;
    settings.sansEnabled = sansEnabledCheck.checked;
    settings.sansStyle = sansStyleSelect.value;
    settings.sansVolume = Number(sansVolumeRange.value) || 70;
    settings.textSpeedMs = Number(textSpeedRange.value);

    settings.replyLength = replyLengthSelect.value;
    settings.debounceMs = Number(debounceRange.value) || 900;
    settings.proactiveEnabled = proactiveEnabledCheck.checked;
    settings.proactiveSeconds = Number(proactiveRange.value) || 45;
    settings.worldEventsEnabled = worldEventsCheck.checked;

    settings.geminiApiKey = geminiApiKeyInput.value.trim();
    settings.geminiBackupApiKey = geminiBackupApiKeyInput.value.trim();
    settings.geminiModel = geminiModelSelect.value;
    settings.geminiCustomModel = geminiCustomModelInput.value.trim();

    saveSettingsToStorage();
    updateControlsUI();
    closeSettings();
    showToast('⚙️ Ajustes guardados');

    if (settings.proactiveEnabled && hasUsableApiKey()) {
      scheduleProactiveMessage(settings.proactiveSeconds);
    } else {
      clearProactiveTimer();
    }
  }

  async function loadAvailableGeminiModels() {
    const apiKey = geminiApiKeyInput.value.trim();
    const backupApiKey = geminiBackupApiKeyInput.value.trim();
    if (!apiKey && !backupApiKey && serverKeyCount === 0) {
      testGeminiStatus.textContent = 'Pega al menos una API Key primero.';
      return;
    }
    testGeminiStatus.textContent = 'Cargando modelos...';
    try {
      const resp = await fetch('/api/models', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey, backupApiKey }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || `Error ${resp.status}`);
      const models = data.models || [];
      if (!models.length) throw new Error('No se encontraron modelos.');

      geminiModelSelect.innerHTML = '';
      for (const m of models) {
        const opt = document.createElement('option');
        opt.value = m.id;
        opt.textContent = m.id;
        geminiModelSelect.appendChild(opt);
      }
      const customOpt = document.createElement('option');
      customOpt.value = 'custom';
      customOpt.textContent = 'Personalizado...';
      geminiModelSelect.appendChild(customOpt);

      const bestMatch = models.find((m) => m.id === 'gemini-3.5-flash-lite')?.id
        || models.find((m) => m.id === 'gemini-3.8-flash')?.id
        || models.find((m) => /flash/i.test(m.id))?.id
        || models[0].id;
      geminiModelSelect.value = bestMatch;
      customModelField.style.display = 'none';
      testGeminiStatus.textContent = `✅ ${models.length} modelos listos (${bestMatch})`;
    } catch (err) {
      testGeminiStatus.textContent = `❌ ${err.message}`;
    }
  }

  async function testGeminiConnection() {
    const apiKey = geminiApiKeyInput.value.trim();
    const backupApiKey = geminiBackupApiKeyInput.value.trim();
    const model = geminiModelSelect.value === 'custom'
      ? geminiCustomModelInput.value.trim()
      : geminiModelSelect.value;

    if (!apiKey && !backupApiKey && serverKeyCount === 0) {
      testGeminiStatus.textContent = 'Pega tu API Key primero.';
      return;
    }
    testGeminiStatus.textContent = `Probando ${model}...`;
    const t0 = performance.now();
    try {
      const resp = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apiKey,
          backupApiKey,
          model,
          contents: [{ role: 'user', parts: [{ text: 'Responde solo con JSON: {"ok":true}' }] }],
          generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 32 },
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || `Error ${resp.status}`);
      const ms = Math.round(performance.now() - t0);
      const whichKey = data._keyIndexUsed === 2 ? ' (usó API de Respaldo #2)' : '';
      testGeminiStatus.textContent = `✅ ¡Conectado en ${ms}ms!${whichKey}`;
    } catch (err) {
      testGeminiStatus.textContent = `❌ ${err.message}`;
    }
  }

  // ================= EVENT LISTENERS =================
  sendBtn.addEventListener('click', handleUserSend);
  messageInput.addEventListener('input', () => {
    autoResizeTextarea();
    const active = getActiveChat();
    active.draft = messageInput.value;
    localStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify(chatsState.chats));
    if (debounceTimer && messageInput.value.trim().length > 0) scheduleDebouncedReply();
  });
  messageInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleUserSend();
    }
  });

  toggleTrayBtn.addEventListener('click', () => {
    const isOpen = quickTray.classList.toggle('open');
    toggleTrayBtn.classList.toggle('active', isOpen);
  });

  toggleSansBtn.addEventListener('click', () => {
    settings.sansEnabled = !settings.sansEnabled;
    saveSettingsToStorage();
    updateControlsUI();
    if (settings.sansEnabled) {
      ensureAudioCtx();
      playSansBlip('happy');
      showToast('💀 Sonido Sans activado');
    } else {
      showToast('🔇 Sonido silenciado');
    }
  });

  testSansBtn.addEventListener('click', async () => {
    ensureAudioCtx();
    const st = sansStyleSelect.value === 'auto' ? (getActiveChar().defaultSansStyle || 'cute') : sansStyleSelect.value;
    settings.sansVolume = Number(sansVolumeRange.value) || 70;
    for (let i = 0; i < 10; i++) {
      playSansBlip('happy', st);
      await sleep(65);
    }
  });

  eventBtn.addEventListener('click', triggerWorldEvent);
  newChatBtn.addEventListener('click', createNewChat);
  modalNewChatBtn.addEventListener('click', createNewChat);
  deleteCurrentChatBtn.addEventListener('click', () => {
    if (confirm('¿Eliminar el chat actual?')) {
      deleteChatById(chatsState.activeId);
    }
  });

  openChatsBtn.addEventListener('click', openChatsModal);
  closeChatsBtn.addEventListener('click', closeChatsModal);
  chatsModal.addEventListener('click', (e) => { if (e.target === chatsModal) closeChatsModal(); });

  clearMemoriesBtn.addEventListener('click', () => {
    bond.memories = [];
    bond.storySummary = '';
    bond.summarizedUpTo = 0;
    saveBond();
    storySummaryInput.value = '';
    renderMemoriesUI();
    showToast('Recuerdos de este chat borrados');
  });

  openDirectorBtn.addEventListener('click', openDirector);
  closeDirectorBtn.addEventListener('click', closeDirector);
  directorModal.addEventListener('click', (e) => { if (e.target === directorModal) closeDirector(); });

  openSettingsBtn.addEventListener('click', () => openSettings('tabGeneral'));
  bannerConfigBtn.addEventListener('click', () => openSettings('tabApis'));
  closeSettingsBtn.addEventListener('click', closeSettings);
  cancelSettingsBtn.addEventListener('click', closeSettings);
  saveSettingsBtn.addEventListener('click', saveSettingsFromModal);
  loadModelsBtn.addEventListener('click', loadAvailableGeminiModels);
  testGeminiBtn.addEventListener('click', testGeminiConnection);
  settingsModal.addEventListener('click', (e) => { if (e.target === settingsModal) closeSettings(); });

  geminiModelSelect.addEventListener('change', () => {
    customModelField.style.display = geminiModelSelect.value === 'custom' ? 'flex' : 'none';
  });
  sansVolumeRange.addEventListener('input', () => {
    sansVolumeValue.textContent = `${sansVolumeRange.value}%`;
  });
  textSpeedRange.addEventListener('input', () => {
    textSpeedValue.textContent = describeSpeed(Number(textSpeedRange.value));
  });
  debounceRange.addEventListener('input', () => {
    debounceValue.textContent = `${(Number(debounceRange.value) / 1000).toFixed(1)}s`;
  });
  proactiveRange.addEventListener('input', () => {
    proactiveValue.textContent = `${proactiveRange.value}s`;
  });

  // Live preview of theme, font size, bubble color, and wallpaper!
  themeSelect.addEventListener('change', () => {
    document.documentElement.setAttribute('data-theme', themeSelect.value);
  });
  fontSizeSelect.addEventListener('change', () => {
    document.documentElement.setAttribute('data-fontsize', fontSizeSelect.value);
  });

  bubbleColorRow.querySelectorAll('.color-dot').forEach((dot) => {
    dot.addEventListener('click', () => {
      settings.bubbleColor = dot.dataset.bcolor;
      document.documentElement.setAttribute('data-bcolor', settings.bubbleColor);
      bubbleColorRow.querySelectorAll('.color-dot').forEach((d) => d.classList.toggle('active', d === dot));
    });
  });

  wallpaperDimRange.addEventListener('input', () => {
    wallpaperDimValue.textContent = `${wallpaperDimRange.value}%`;
    settings.wallpaperDim = Number(wallpaperDimRange.value) || 72;
    applyAppearance();
  });

  wallpaperFileInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 1080;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        try {
          const dataUrl = canvas.toDataURL('image/jpeg', 0.72);
          localStorage.setItem(STORAGE_KEYS.WALLPAPER, dataUrl);
          wallpaperDimField.style.display = 'flex';
          applyAppearance();
          showToast('🖼️ Fondo de chat actualizado');
        } catch {
          showToast('Esa imagen es muy pesada para guardarse.', true);
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
    wallpaperFileInput.value = '';
  });

  clearWallpaperBtn.addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEYS.WALLPAPER);
    wallpaperDimField.style.display = 'none';
    applyAppearance();
    showToast('Fondo quitado');
  });

  // Export & Backup
  function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  exportTxtBtn.addEventListener('click', () => {
    const char = getActiveChar();
    const active = getActiveChat();
    const lines = [
      `=== ${active.title || 'Chat'} (${char.name}) ===`,
      `Exportado: ${new Date().toLocaleString()}`,
      '',
    ];
    for (const m of history) {
      const who = m.role === 'user' ? 'Tú' : `${char.name} [${m.emotion || 'neutral'}]`;
      lines.push(`[${formatTime(m.timestamp)}] ${who}:`);
      lines.push(stripMarkup(m.text));
      lines.push('');
    }
    downloadFile(`chat_${char.id}_${Date.now()}.txt`, lines.join('\n'), 'text/plain;charset=utf-8');
    showToast('📄 Chat exportado en .txt');
  });

  exportBackupBtn.addEventListener('click', () => {
    const backup = {
      version: 1,
      exportedAt: new Date().toISOString(),
      chats: chatsState.chats,
      activeId: chatsState.activeId,
      personas: getPersonasList(),
      activePersonaId: settings.activePersonaId,
    };
    downloadFile(`respaldo_chats_${Date.now()}.json`, JSON.stringify(backup, null, 2), 'application/json');
    showToast('💾 Respaldo guardado');
  });

  importBackupInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (!Array.isArray(data.chats)) throw new Error('Archivo inválido');

        const existingIds = new Set(chatsState.chats.map((c) => c.id));
        let added = 0;
        for (const c of data.chats) {
          if (c && c.id && !existingIds.has(c.id)) {
            chatsState.chats.push(c);
            added++;
          }
        }
        if (Array.isArray(data.personas)) {
          const pIds = new Set(getPersonasList().map((p) => p.id));
          for (const p of data.personas) {
            if (p && p.id && !pIds.has(p.id)) settings.personas.push(p);
          }
          saveSettingsToStorage();
        }
        localStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify(chatsState.chats));
        renderChatsList();
        showToast(`📥 Respaldo cargado (+${added} chats nuevos)`);
      } catch {
        showToast('No se pudo leer ese archivo de respaldo.', true);
      }
    };
    reader.readAsText(file);
    importBackupInput.value = '';
  });

  // Close open per-message bars when tapping empty chat space
  messagesContainer.addEventListener('click', () => {
    messagesContainer.querySelectorAll('.msg-actions-bar.open').forEach((b) => b.classList.remove('open'));
  });

  // ================= AUTH / LOCK SCREEN =================
  function seedWelcomeMessage() {
    const char = getActiveChar();
    if (history.length === 0) {
      for (const wm of (char.welcomeMessages || [])) {
        addMessageToHistory('assistant', wm.text, wm.emotion, false);
      }
      setEmotion(char.defaultEmotion || 'neutral');
    } else {
      renderAllMessages();
      const lastAssistant = [...history].reverse().find((m) => m.role === 'assistant');
      setEmotion(lastAssistant?.emotion || char.defaultEmotion || 'neutral');
    }
  }

  async function unlockAppUI(initialServerKeys = 0) {
    if (typeof initialServerKeys === 'number') serverKeyCount = initialServerKeys;
    lockScreen.classList.add('hidden');
    appShell.style.display = 'grid';

    if (serverKeyCount === 0) {
      try {
        const cfg = await fetch('/api/config-status').then((r) => r.json());
        if (typeof cfg.serverKeyCount === 'number') serverKeyCount = cfg.serverKeyCount;
      } catch {
        // ignore
      }
    }

    if (!appInitialized) {
      appInitialized = true;
      syncBondFromActiveChat();
      const char = getActiveChar();
      currentImageSrc = char.defaultPortrait;
      portraitImg.src = char.defaultPortrait;
      miniAvatar.src = char.defaultPortrait;
      applyCharacterHeaderUI();
      updateControlsUI();
      seedWelcomeMessage();
      if (settings.proactiveEnabled && hasUsableApiKey()) {
        scheduleProactiveMessage(settings.proactiveSeconds);
      }
    } else {
      applyCharacterHeaderUI();
      updateControlsUI();
    }
  }

  async function lockAppUI() {
    closeSettings();
    cancelOngoingActivity();
    await fetch('/api/logout', { method: 'POST' }).catch(() => {});
    appShell.style.display = 'none';
    lockScreen.classList.remove('hidden');
    document.title = 'Panel Privado';
    pinInput.value = '';
    lockError.textContent = '';
    pinInput.focus();
  }

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    lockError.textContent = '';
    const pin = pinInput.value.trim();
    if (!pin) return;
    try {
      const resp = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok) {
        lockError.textContent = data.error || 'Código incorrecto.';
        pinInput.value = '';
        pinInput.focus();
        return;
      }
      await unlockAppUI();
    } catch {
      lockError.textContent = 'No se pudo conectar con el servidor.';
    }
  });

  lockNowBtn.addEventListener('click', lockAppUI);

  (async function checkInitialAuth() {
    try {
      const resp = await fetch('/api/auth-status');
      const data = await resp.json();
      if (data.authenticated) {
        await unlockAppUI(data.serverKeyCount || 0);
      } else {
        pinInput.focus();
      }
    } catch {
      pinInput.focus();
    }
  })();
})();
