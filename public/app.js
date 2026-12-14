(() => {
  const STORAGE_KEYS = {
    SETTINGS: 'mequot_ai_settings_v4',
    LEGACY_V3: 'mequot_ai_settings_v3',
    LEGACY_V2: 'mequot_ai_settings_v2',
    LEGACY_V1: 'mequot_ai_settings_v1',
    HISTORY: 'mequot_ai_history_v1',
    CHATS: 'mequot_ai_chats_v1',
    ACTIVE_CHAT: 'mequot_ai_active_chat_v1',
    BOND: 'mequot_ai_bond_v2',
    LEGACY_BOND: 'mequot_ai_bond_v1',
  };

  const DEFAULT_SETTINGS = {
    geminiApiKey: '',
    geminiModel: 'gemini-2.5-flash',
    geminiCustomModel: '',
    voiceProvider: 'sans', // 'sans' | 'none' | 'gemini' | 'browser' | 'fish'
    sansStyle: 'cute', // 'cute' | 'sans' | 'chiptune'
    geminiVoiceName: 'Leda',
    browserVoiceUri: '',
    browserPitch: 1.15,
    fishApiKey: '',
    fishVoiceId: '',
    fishModel: 's3-pro',
    proactiveEnabled: true,
    debounceMs: 900,
    proactiveSeconds: 40,
    textSpeedMs: 20,
    personalityPreset: 'canon',
    customHack: '',
    activeCharId: 'mequot',
  };

  const MEMORY_CAT_EMOJI = {
    user: '👤',
    moment: '💞',
    story: '📖',
    pref: '✨',
  };

  const $ = (id) => document.getElementById(id);
  const lockScreen = $('lockScreen');
  const loginForm = $('loginForm');
  const pinInput = $('pinInput');
  const lockError = $('lockError');
  const lockNowBtn = $('lockNowBtn');
  const appShell = $('appShell');
  const worldFxOverlay = $('worldFxOverlay');
  const characterStage = $('characterStage');
  const charSwitcher = $('charSwitcher');
  const charNameHeading = $('charNameHeading');
  const charBadge = $('charBadge');
  const chatTitleEl = $('chatTitle');
  const interactRow = $('interactRow');
  const portraitWrap = $('portraitWrap');
  const portraitImg = $('portraitImg');
  const portraitSheen = $('portraitSheen');
  const miniAvatar = $('miniAvatar');
  const emotionParticles = $('emotionParticles');
  const emotionEmoji = $('emotionEmoji');
  const emotionLabel = $('emotionLabel');
  const statusDot = $('statusDot');
  const statusText = $('statusText');
  const voiceLabel = $('voiceLabel');
  const apiBanner = $('apiBanner');

  const affectionTitle = $('affectionTitle');
  const affectionPct = $('affectionPct');
  const affectionFill = $('affectionFill');

  const messagesContainer = $('messagesContainer');
  const typingBar = $('typingBar');
  const typingLabel = $('typingLabel');
  const bufferHint = $('bufferHint');
  const messageInput = $('messageInput');
  const sendBtn = $('sendBtn');
  const micBtn = $('micBtn');
  const stopAudioBtn = $('stopAudioBtn');
  const openChatsBtn = $('openChatsBtn');
  const newChatBtn = $('newChatBtn');
  const deleteChatBtn = $('deleteChatBtn');
  const chatsModal = $('chatsModal');
  const closeChatsBtn = $('closeChatsBtn');
  const modalNewChatBtn = $('modalNewChatBtn');
  const chatsListEl = $('chatsList');

  const cycleVoiceModeBtn = $('cycleVoiceModeBtn');
  const toggleProactiveBtn = $('toggleProactiveBtn');
  const eventBtn = $('eventBtn');
  const nudgeBtn = $('nudgeBtn');

  // Settings modal elements
  const settingsModal = $('settingsModal');
  const openSettingsBtn = $('openSettingsBtn');
  const bannerConfigBtn = $('bannerConfigBtn');
  const closeSettingsBtn = $('closeSettingsBtn');
  const cancelSettingsBtn = $('cancelSettingsBtn');
  const saveSettingsBtn = $('saveSettingsBtn');
  const loadModelsBtn = $('loadModelsBtn');
  const testGeminiBtn = $('testGeminiBtn');
  const testGeminiStatus = $('testGeminiStatus');
  const testVoiceBtn = $('testVoiceBtn');
  const testVoiceStatus = $('testVoiceStatus');

  const geminiApiKeyInput = $('geminiApiKey');
  const geminiModelSelect = $('geminiModel');
  const customModelField = $('customModelField');
  const geminiCustomModelInput = $('geminiCustomModel');

  const voiceProviderSelect = $('voiceProvider');
  const sansVoiceOptions = $('sansVoiceOptions');
  const sansStyleSelect = $('sansStyle');
  const geminiVoiceOptions = $('geminiVoiceOptions');
  const browserVoiceOptions = $('browserVoiceOptions');
  const fishVoiceOptions = $('fishVoiceOptions');
  const geminiVoiceNameSelect = $('geminiVoiceName');
  const browserVoiceUriSelect = $('browserVoiceUri');
  const browserPitchRange = $('browserPitchRange');
  const browserPitchValue = $('browserPitchValue');
  const fishApiKeyInput = $('fishApiKey');
  const fishVoiceIdInput = $('fishVoiceId');
  const fishModelSelect = $('fishModel');

  const textSpeedRange = $('textSpeedRange');
  const textSpeedValue = $('textSpeedValue');
  const debounceRange = $('debounceRange');
  const debounceValue = $('debounceValue');
  const proactiveRange = $('proactiveRange');
  const proactiveValue = $('proactiveValue');

  // Director / Hacks modal elements
  const directorModal = $('directorModal');
  const openDirectorBtn = $('openDirectorBtn');
  const closeDirectorBtn = $('closeDirectorBtn');
  const saveDirectorBtn = $('saveDirectorBtn');
  const personalityPresetsEl = $('personalityPresets');
  const customHackInput = $('customHackInput');
  const directorIdeaChipsEl = $('directorIdeaChips');
  const secretIdeaInput = $('secretIdeaInput');
  const injectNowBtn = $('injectNowBtn');
  const queueIdeaBtn = $('queueIdeaBtn');
  const queuedIdeaBanner = $('queuedIdeaBanner');
  const newMemoryCategory = $('newMemoryCategory');
  const newMemoryInput = $('newMemoryInput');
  const addMemoryBtn = $('addMemoryBtn');
  const memoriesCount = $('memoriesCount');
  const memoriesList = $('memoriesList');
  const clearMemoriesBtn = $('clearMemoriesBtn');
  const storySummaryInput = $('storySummaryInput');

  const toastContainer = $('toastContainer');

  // App State
  let settings = loadSettings();
  let bond = loadBond();
  let chatsState = loadChatsState();
  let history = getActiveChat().messages;
  let currentEmotion = 'neutral';
  let currentImageSrc = getActiveChar().defaultPortrait;
  let queuedSecretIdea = '';

  function getActiveChar() {
    return (window.CHARACTERS && (window.CHARACTERS[settings.activeCharId] || window.CHARACTERS.mequot)) || {};
  }

  // Fluid conversation engine state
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

  // Audio / Sans blip state
  let audioCtx = null;
  let audioQueue = [];
  let isPlayingAudio = false;
  let currentAudioEl = null;

  // Speech recognition state
  let recognition = null;
  let isRecording = false;
  let lastPetReactionTime = 0;

  // ================= STORAGE =================
  function loadSettings() {
    try {
      const rawV4 = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (rawV4) return { ...DEFAULT_SETTINGS, ...JSON.parse(rawV4) };
      const rawOld = localStorage.getItem(STORAGE_KEYS.LEGACY_V3)
        || localStorage.getItem(STORAGE_KEYS.LEGACY_V2)
        || localStorage.getItem(STORAGE_KEYS.LEGACY_V1);
      if (rawOld) {
        const legacy = JSON.parse(rawOld);
        const migrated = { ...DEFAULT_SETTINGS, ...legacy };
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(migrated));
        return migrated;
      }
      return { ...DEFAULT_SETTINGS };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  function saveSettingsToStorage() {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }

  function loadBond() {
    try {
      const rawV2 = localStorage.getItem(STORAGE_KEYS.BOND);
      if (rawV2) {
        const parsed = JSON.parse(rawV2);
        return {
          affection: typeof parsed.affection === 'number' ? parsed.affection : 18,
          memories: Array.isArray(parsed.memories) ? parsed.memories : [],
          storySummary: typeof parsed.storySummary === 'string' ? parsed.storySummary : '',
          summarizedUpTo: Number(parsed.summarizedUpTo) || 0,
        };
      }
      const rawOld = localStorage.getItem(STORAGE_KEYS.LEGACY_BOND);
      if (rawOld) {
        const old = JSON.parse(rawOld);
        const migrated = {
          affection: typeof old.affection === 'number' ? old.affection : 18,
          memories: (Array.isArray(old.memories) ? old.memories : []).map((m) =>
            typeof m === 'string' ? { category: 'user', text: m } : m
          ),
          storySummary: '',
          summarizedUpTo: 0,
        };
        localStorage.setItem(STORAGE_KEYS.BOND, JSON.stringify(migrated));
        return migrated;
      }
    } catch {
      // ignore
    }
    return { affection: 18, memories: [], storySummary: '', summarizedUpTo: 0 };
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
    localStorage.setItem(STORAGE_KEYS.BOND, JSON.stringify(bond));
  }

  function loadChatsState() {
    try {
      const savedChats = JSON.parse(localStorage.getItem(STORAGE_KEYS.CHATS) || 'null');
      const activeId = localStorage.getItem(STORAGE_KEYS.ACTIVE_CHAT);
      if (Array.isArray(savedChats) && savedChats.length > 0) {
        const validActive = savedChats.some((c) => c.id === activeId) ? activeId : savedChats[0].id;
        return { chats: savedChats, activeId: validActive };
      }

      // Migrate single legacy history into first chat
      const legacy = JSON.parse(localStorage.getItem(STORAGE_KEYS.HISTORY) || '[]');
      const firstId = `chat_${Date.now()}`;
      const state = {
        chats: [{
          id: firstId,
          title: 'Chat principal',
          updatedAt: Date.now(),
          messages: Array.isArray(legacy) ? legacy : [],
        }],
        activeId: firstId,
      };
      localStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify(state.chats));
      localStorage.setItem(STORAGE_KEYS.ACTIVE_CHAT, state.activeId);
      return state;
    } catch {
      const firstId = `chat_${Date.now()}`;
      return {
        chats: [{ id: firstId, title: 'Chat principal', updatedAt: Date.now(), messages: [] }],
        activeId: firstId,
      };
    }
  }

  function getChatsForActiveChar() {
    const cid = getActiveChar().id;
    return chatsState.chats.filter((c) => (c.charId || 'mequot') === cid);
  }

  function getActiveChat() {
    const cid = getActiveChar().id;
    const charChats = getChatsForActiveChar();
    let found = charChats.find((c) => c.id === chatsState.activeId);
    if (!found) {
      if (charChats.length > 0) {
        found = charChats[0];
      } else {
        found = {
          id: `chat_${cid}_${Date.now()}`,
          charId: cid,
          title: `Chat con ${getActiveChar().name}`,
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

  function saveHistory() {
    const active = getActiveChat();
    const trimmed = history.slice(-140);
    history = trimmed;
    active.messages = trimmed;
    active.updatedAt = Date.now();
    const firstUserMsg = trimmed.find((m) => m.role === 'user');
    if (firstUserMsg) {
      active.title = firstUserMsg.text.replace(/\s+/g, ' ').slice(0, 34);
    }
    localStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify(chatsState.chats));
    localStorage.setItem(STORAGE_KEYS.ACTIVE_CHAT, chatsState.activeId);
  }

  function cancelOngoingActivity() {
    generationToken++;
    skipCurrentTypewriter = true;
    if (activeChatAbort) activeChatAbort.abort();
    clearProactiveTimer();
    stopAudio();
    isGenerating = false;
    isBursting = false;
    setTypingUI(false);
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
    setEmotion('neutral');
    seedWelcomeMessage();
    closeChatsModal();
    showToast(`✨ Nuevo chat con ${char.name} (sin memoria anterior)`);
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
    closeChatsModal();
    showToast('💬 Chat cambiado');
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
      setEmotion('neutral');
      seedWelcomeMessage();
    }
    renderChatsList();
    showToast('🗑 Chat eliminado');
  }

  function renderChatsList() {
    chatsListEl.innerHTML = '';
    const charChats = getChatsForActiveChar();
    for (const c of charChats) {
      const item = document.createElement('div');
      item.className = `chat-item${c.id === chatsState.activeId ? ' active' : ''}`;

      const info = document.createElement('div');
      info.className = 'chat-item-info';

      const title = document.createElement('div');
      title.className = 'chat-item-title';
      title.textContent = c.title || 'Chat con Mequot';

      const meta = document.createElement('div');
      meta.className = 'chat-item-meta';
      meta.textContent = `${c.messages.length} mensajes · ${formatTime(c.updatedAt || Date.now())}`;

      info.appendChild(title);
      info.appendChild(meta);
      info.addEventListener('click', () => switchToChat(c.id));

      const delBtn = document.createElement('button');
      delBtn.className = 'chat-item-del';
      delBtn.type = 'button';
      delBtn.textContent = '🗑';
      delBtn.title = 'Eliminar este chat';
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (confirm('¿Eliminar este chat?')) {
          deleteChatById(c.id);
        }
      });

      item.appendChild(info);
      item.appendChild(delBtn);
      chatsListEl.appendChild(item);
    }
  }

  function openChatsModal() {
    renderChatsList();
    chatsModal.classList.add('open');
    chatsModal.setAttribute('aria-hidden', 'false');
  }

  function closeChatsModal() {
    chatsModal.classList.remove('open');
    chatsModal.setAttribute('aria-hidden', 'true');
  }

  function showToast(msg, isError = false) {
    const el = document.createElement('div');
    el.className = `toast${isError ? ' error' : ''}`;
    el.textContent = msg;
    toastContainer.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(6px)';
      el.style.transition = 'all 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 4200);
  }

  function showSystemErrorInChat(msg) {
    const el = document.createElement('div');
    el.className = 'system-error-bubble';
    el.textContent = `⚠️ ${msg}`;
    const btn = document.createElement('button');
    btn.textContent = 'Abrir Configuración';
    btn.addEventListener('click', openSettings);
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
    return settings.geminiModel === 'custom' ? 'gemini-2.5-flash' : settings.geminiModel;
  }

  function describeSpeed(ms) {
    if (ms <= 12) return `Ultra rápida (${ms}ms)`;
    if (ms <= 22) return `Rápida (${ms}ms)`;
    if (ms <= 32) return `Normal (${ms}ms)`;
    return `Cinemática (${ms}ms)`;
  }

  // ================= AFFECTION & EXTENDED MEMORIES =================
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
  }

  function adjustAffection(delta) {
    if (!delta || isNaN(delta)) return;
    const prevLevel = getAffectionLevel(bond.affection).title;
    bond.affection = Math.max(0, Math.min(100, bond.affection + delta));
    const active = getActiveChat();
    active.affection = bond.affection;
    localStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify(chatsState.chats));
    saveBond();
    updateAffectionUI();
    const newLevel = getAffectionLevel(bond.affection);
    if (newLevel.title !== prevLevel && delta > 0) {
      showToast(`💛 ¡Subió tu vínculo con Mequot! Ahora eres: ${newLevel.emoji} ${newLevel.title}`);
      spawnParticles('happy', 6);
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
      memoriesList.textContent = 'Todavía no tiene recuerdos guardados.';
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
      delBtn.title = 'Eliminar recuerdo';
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

  async function maybeAutoSummarizeHistory() {
    if (isSummarizing || !settings.geminiApiKey) return;
    if (history.length - bond.summarizedUpTo < 34) return;

    isSummarizing = true;
    try {
      const sliceToSummarize = history.slice(bond.summarizedUpTo, history.length - 16);
      if (sliceToSummarize.length < 12) return;

      const transcript = sliceToSummarize
        .map((m) => `${m.role === 'user' ? 'Usuario' : 'Mequot'}: ${cleanTextForSpeech(m.text)}`)
        .join('\n');

      const prompt = `Resume en máximo 4 frases cortas en español lo más importante que pasó entre el Usuario y Mequot para mantener continuidad de memoria a largo plazo.${bond.storySummary ? `\nResumen previo: ${bond.storySummary}` : ''}\n\nNuevos mensajes:\n${transcript}`;

      const resp = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apiKey: settings.geminiApiKey,
          model: getActiveGeminiModel(),
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.4, maxOutputTokens: 220, responseMimeType: 'text/plain' },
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
    } catch (e) {
      console.warn('Auto-summary skipped:', e);
    } finally {
      isSummarizing = false;
    }
  }

  function buildDynamicSystemPrompt() {
    const char = getActiveChar();
    const lvl = getAffectionLevel(bond.affection);
    const presets = char.personalityPresets || {};
    const preset = presets[settings.personalityPreset] || presets.canon || Object.values(presets)[0];

    let extra = `\n\n=== ACTITUD Y PERSONALIDAD ACTIVA ===\n- ${preset ? preset.instruction : ''}\n`;
    if (settings.customHack && settings.customHack.trim()) {
      extra += `- Reglas/Personalidad extra del usuario (síguelas con naturalidad): ${settings.customHack.trim()}\n`;
    }

    extra += `\n=== ESTADO ACTUAL DEL VÍNCULO ===\n- Nivel de confianza: ${bond.affection}/100 (${lvl.title} — ${lvl.hint})\n`;

    if (bond.storySummary && bond.storySummary.trim()) {
      extra += `\n=== RESUMEN DE ESCENAS ANTERIORES (MEMORIA LARGA) ===\n${bond.storySummary.trim()}\n`;
    }

    if (bond.memories.length) {
      const grouped = bond.memories.map((m) => `[${m.category}] ${m.text}`).join(' | ');
      extra += `\n=== RECUERDOS EXTENDIDOS QUE GUARDAS ===\n${grouped}\n`;
    }

    return char.systemPrompt + extra;
  }

  // ================= KINETIC ANIMATED TEXT PARSER =================
  function parseKineticTokens(text) {
    // Supports *action* and [shake|wave|blush|whisper|glow|glitch]...[/tag]
    const tokens = [];
    const regex = /\[(shake|wave|blush|whisper|glow|glitch)\]([\s\S]*?)\[\/\1\]|\*([^*\n]+)\*/gi;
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

  // ================= SANS / UNDERTALE WEB AUDIO BLIP ENGINE =================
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

  function playSansBlip(emotion = 'neutral', styleOverride = null, fxOverride = null) {
    const ctx = ensureAudioCtx();
    if (!ctx) return;

    const style = styleOverride || settings.sansStyle || 'cute';
    const now = ctx.currentTime;

    let baseFreq = 435;
    let wave = 'triangle';
    let duration = 0.052;
    let filterFreq = 1950;

    if (style === 'sans') {
      baseFreq = 162;
      wave = 'square';
      duration = 0.06;
      filterFreq = 720;
    } else if (style === 'chiptune') {
      baseFreq = 520;
      wave = 'square';
      duration = 0.044;
      filterFreq = 2200;
    }

    const emotionMult = {
      neutral: 1.0,
      happy: 1.15,
      flirty: 1.07,
      smug: 0.96,
      nervous: 1.12,
      scared: 1.24,
      sad: 0.84,
      shy: 1.09,
      surprised: 1.22,
      annoyed: 0.9,
    }[emotion] || 1.0;

    let fxMult = 1.0;
    let vol = style === 'sans' ? 0.088 : 0.105;
    if (fxOverride === 'shake') { fxMult = 1.18; vol *= 1.15; }
    else if (fxOverride === 'whisper') { fxMult = 0.86; vol *= 0.5; }
    else if (fxOverride === 'wave' || fxOverride === 'blush') { fxMult = 1.1; }
    else if (fxOverride === 'glitch') { fxMult = 0.7 + Math.random() * 0.7; wave = 'sawtooth'; }

    const jitter = (Math.random() - 0.5) * (emotion === 'scared' || fxOverride === 'shake' ? 0.16 : 0.07);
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

  async function typewriteBubble(textEl, fullText, emotion, myToken, withSansSound = true) {
    textEl.innerHTML = '';
    skipCurrentTypewriter = false;

    const tokens = parseKineticTokens(fullText);
    const hasDialogue = tokens.some((t) => t.type === 'dialogue' && t.text.trim().length > 0);
    if (withSansSound && hasDialogue) setSpeakingUI(true);

    const baseSpeed = Math.max(8, Number(settings.textSpeedMs) || 20);
    const emoFactor = emotion === 'scared' ? 0.82 : emotion === 'sad' ? 1.3 : 1.0;
    const speedBase = Math.max(8, Math.round(baseSpeed * emoFactor));
    let charCounter = 0;

    // Click bubble to instantly complete typing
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

        if (withSansSound && tok.type === 'dialogue' && !isSpace && !isPunct) {
          if (charCounter % 2 === 0) {
            playSansBlip(emotion, null, tok.fx);
          }
          charCounter++;
        }

        const stepSpeed = tok.type === 'action' ? Math.max(8, speedBase * 0.55) : speedBase;
        const pause = isPunct ? stepSpeed * 2.4 : isSpace ? stepSpeed * 0.45 : stepSpeed;
        await sleep(pause);
      }
    }

    textEl.removeEventListener('click', onSkipClick);
    renderRichText(textEl, fullText);
    scrollToBottom();
    if (withSansSound && hasDialogue) setSpeakingUI(false);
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

    if (!isGenerating && !isBursting && !isPlayingAudio) {
      statusText.textContent = info.statusText;
    }

    if (currentImageSrc !== info.image) {
      currentImageSrc = info.image;
      portraitImg.classList.add('fading');
      setTimeout(() => {
        portraitImg.src = info.image;
        miniAvatar.src = info.image;
        portraitImg.classList.remove('fading');
      }, 130);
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
      setTimeout(() => p.remove(), 2400);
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

  function getVoiceStatusText() {
    switch (settings.voiceProvider) {
      case 'sans':
        return settings.sansStyle === 'sans' ? 'Modo Sans Clásico 💀' : 'Modo Sans (Mequot) 🎀';
      case 'none':
        return 'Modo Sin Voz 🔇';
      case 'gemini':
        return settings.geminiApiKey ? `Voz Gemini (${settings.geminiVoiceName})` : 'Falta Gemini API Key';
      case 'browser':
        return 'Voz Navegador (Gratis)';
      case 'fish':
        return settings.fishApiKey ? 'Voz Fish Audio lista' : 'Fish Audio sin API Key';
      default:
        return 'Modo Sans 💀';
    }
  }

  function setTypingUI(active, label = 'Mequot está escribiendo...') {
    typingBar.classList.toggle('visible', active);
    typingLabel.textContent = label;
    if (active) {
      statusDot.className = 'status-dot typing';
      statusText.textContent = label;
    } else if (isPlayingAudio) {
      statusDot.className = 'status-dot speaking';
      statusText.textContent = 'Hablando contigo...';
    } else {
      statusDot.className = 'status-dot';
      statusText.textContent = getActiveChar().emotions[currentEmotion]?.statusText || 'En línea';
    }
  }

  function setSpeakingUI(active) {
    characterStage.classList.toggle('is-speaking', active);
    stopAudioBtn.style.display = active && settings.voiceProvider !== 'sans' ? 'inline-flex' : 'none';
    voiceLabel.textContent = active ? 'Hablando...' : getVoiceStatusText();
    if (active) {
      statusDot.className = 'status-dot speaking';
      statusText.textContent = 'Hablando contigo...';
    } else if (!isGenerating && !isBursting) {
      statusDot.className = 'status-dot';
      statusText.textContent = getActiveChar().emotions[currentEmotion]?.statusText || 'En línea';
    }
  }

  // ================= MESSAGES RENDERING =================
  function renderAllMessages() {
    messagesContainer.innerHTML = '';
    let prevRole = null;
    for (const msg of history) {
      appendMessageElement(msg, msg.role !== prevRole);
      prevRole = msg.role;
    }
    scrollToBottom();
  }

  function appendMessageElement(msg, isNewGroup, emptyTextInitially = false) {
    const row = document.createElement('div');
    row.className = `msg-row ${msg.role}${isNewGroup ? ' new-group' : ''}`;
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

      const replayBtn = document.createElement('button');
      replayBtn.className = 'replay-voice-btn';
      replayBtn.title = 'Reproducir voz / animación';
      replayBtn.textContent = '🔊';
      replayBtn.addEventListener('click', () => {
        stopAudio();
        if (settings.voiceProvider === 'sans') {
          typewriteBubble(textNode, msg.text, msg.emotion || 'neutral', generationToken, true);
        } else if (settings.voiceProvider === 'none') {
          typewriteBubble(textNode, msg.text, msg.emotion || 'neutral', generationToken, false);
        } else {
          enqueueSpeech(msg.text, msg.emotion || 'neutral', true);
        }
      });
      meta.appendChild(replayBtn);
    }

    bubble.appendChild(meta);
    row.appendChild(bubble);
    messagesContainer.appendChild(row);
    return { row, textNode };
  }

  function addMessageToHistory(role, text, emotion = 'neutral', proactive = false, emptyTextInitially = false) {
    const prev = history[history.length - 1];
    const isNewGroup = !prev || prev.role !== role;
    const msg = {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      role,
      text,
      emotion,
      proactive,
      timestamp: Date.now(),
    };
    history.push(msg);
    saveHistory();
    const els = appendMessageElement(msg, isNewGroup, emptyTextInitially);
    scrollToBottom();
    return { msg, ...els };
  }

  function scrollToBottom() {
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  // ================= MULTI-ENGINE TTS =================
  function cleanTextForSpeech(text) {
    return text
      .replace(/\[(shake|wave|blush|whisper|glow|glitch)\]/gi, '')
      .replace(/\[\/(shake|wave|blush|whisper|glow|glitch)\]/gi, '')
      .replace(/\*[^*]+\*/g, ' ')
      .replace(/https?:\/\/\S+/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function populateBrowserVoices() {
    if (!('speechSynthesis' in window)) return;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return;

    const sorted = [...voices].sort((a, b) => {
      const aEs = /^es/i.test(a.lang) ? 0 : 1;
      const bEs = /^es/i.test(b.lang) ? 0 : 1;
      if (aEs !== bEs) return aEs - bEs;
      const aNeural = /natural|online|dalia|elvira|elena|sabina|paloma|salome|larissa/i.test(a.name) ? 0 : 1;
      const bNeural = /natural|online|dalia|elvira|elena|sabina|paloma|salome|larissa/i.test(b.name) ? 0 : 1;
      return aNeural - bNeural;
    });

    browserVoiceUriSelect.innerHTML = '';
    for (const v of sorted) {
      const opt = document.createElement('option');
      opt.value = v.voiceURI;
      opt.textContent = `${v.name} (${v.lang})`;
      browserVoiceUriSelect.appendChild(opt);
    }

    if (settings.browserVoiceUri && sorted.some((v) => v.voiceURI === settings.browserVoiceUri)) {
      browserVoiceUriSelect.value = settings.browserVoiceUri;
    } else {
      const preferred = sorted.find((v) => /^es/i.test(v.lang) && /dalia|elvira|elena|sabina|helena|laura|paulina|monica|natural|female/i.test(v.name))
        || sorted.find((v) => /^es/i.test(v.lang))
        || sorted[0];
      if (preferred) {
        settings.browserVoiceUri = preferred.voiceURI;
        browserVoiceUriSelect.value = preferred.voiceURI;
      }
    }
  }

  if ('speechSynthesis' in window) {
    populateBrowserVoices();
    window.speechSynthesis.onvoiceschanged = populateBrowserVoices;
  }

  function speakWithBrowser(text, overrideUri = null, overridePitch = null) {
    return new Promise((resolve) => {
      if (!('speechSynthesis' in window)) {
        resolve();
        return;
      }
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'es-MX';
      utter.pitch = Number(overridePitch ?? settings.browserPitch) || 1.15;
      utter.rate = 1.04;

      const voices = window.speechSynthesis.getVoices();
      const targetUri = overrideUri ?? settings.browserVoiceUri;
      const chosen = voices.find((v) => v.voiceURI === targetUri)
        || voices.find((v) => /^es/i.test(v.lang) && /dalia|elvira|elena|sabina|helena|laura|paulina|natural/i.test(v.name))
        || voices.find((v) => /^es/i.test(v.lang));
      if (chosen) utter.voice = chosen;

      utter.onstart = () => setSpeakingUI(true);
      utter.onend = () => resolve();
      utter.onerror = () => resolve();
      window.speechSynthesis.speak(utter);
    });
  }

  function enqueueSpeech(text, emotion = 'neutral', force = false) {
    if (settings.voiceProvider === 'none' || settings.voiceProvider === 'sans') return;
    const clean = cleanTextForSpeech(text);
    if (!clean) return;

    if (settings.voiceProvider === 'gemini' && !settings.geminiApiKey) return;
    if (settings.voiceProvider === 'fish' && !settings.fishApiKey) {
      if (force) showToast('Fish Audio no tiene API Key configurada.', true);
      return;
    }

    audioQueue.push({ text: clean, emotion });
    if (!isPlayingAudio) playNextAudio();
  }

  async function playBlobAudio(blob) {
    const url = URL.createObjectURL(blob);
    await new Promise((resolve) => {
      const audio = new Audio(url);
      currentAudioEl = audio;
      setSpeakingUI(true);
      const cleanup = () => {
        URL.revokeObjectURL(url);
        if (currentAudioEl === audio) currentAudioEl = null;
        resolve();
      };
      audio.onended = cleanup;
      audio.onerror = cleanup;
      audio.play().catch(cleanup);
    });
  }

  async function playNextAudio() {
    if (audioQueue.length === 0) {
      isPlayingAudio = false;
      setSpeakingUI(false);
      return;
    }

    isPlayingAudio = true;
    const item = audioQueue.shift();

    try {
      if (settings.voiceProvider === 'browser') {
        await speakWithBrowser(item.text);
      } else if (settings.voiceProvider === 'gemini') {
        voiceLabel.textContent = 'Generando voz IA...';
        const resp = await fetch('/api/tts-gemini', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            apiKey: settings.geminiApiKey,
            voiceName: settings.geminiVoiceName || 'Leda',
            text: item.text,
            emotion: item.emotion,
          }),
        });
        if (!resp.ok) {
          await speakWithBrowser(item.text);
        } else {
          await playBlobAudio(await resp.blob());
        }
      } else if (settings.voiceProvider === 'fish') {
        voiceLabel.textContent = 'Generando Fish Audio...';
        const resp = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            apiKey: settings.fishApiKey,
            voiceId: settings.fishVoiceId,
            model: settings.fishModel || 's3-pro',
            text: item.text,
          }),
        });
        if (!resp.ok) {
          const errData = await resp.json().catch(() => ({}));
          throw new Error(errData.error || `Error Fish Audio (${resp.status})`);
        }
        await playBlobAudio(await resp.blob());
      }
    } catch (err) {
      console.error('TTS error:', err);
      showToast(`Voz: ${err.message}`, true);
    }

    playNextAudio();
  }

  function stopAudio() {
    audioQueue = [];
    if (currentAudioEl) {
      currentAudioEl.pause();
      currentAudioEl = null;
    }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    isPlayingAudio = false;
    setSpeakingUI(false);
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

  function parseMequotResponse(rawText) {
    const cleaned = rawText
      .trim()
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```$/i, '')
      .trim();

    try {
      const parsed = JSON.parse(cleaned);
      if (parsed && Array.isArray(parsed.messages) && parsed.messages.length > 0) {
        return {
          messages: parsed.messages
            .filter((m) => m && typeof m.text === 'string' && m.text.trim())
            .slice(0, 4)
            .map((m) => ({
              text: m.text.trim(),
              emotion: getActiveChar().emotions[m.emotion] ? m.emotion : 'neutral',
              delay_ms: Math.min(1100, Math.max(220, Number(m.delay_ms) || 500)),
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

    const fallbackLines = cleaned.split(/\n+/).map((s) => s.trim()).filter(Boolean).slice(0, 3);
    return {
      messages: (fallbackLines.length ? fallbackLines : ['ehh... perdón, me distraje un segundo']).map((line) => ({
        text: line,
        emotion: currentEmotion || 'neutral',
        delay_ms: 420,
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

  async function requestMequotTurn({ isProactive = false, customPrompt = null } = {}) {
    if (!settings.geminiApiKey) {
      updateControlsUI();
      if (!isProactive) {
        showToast('Primero agrega tu API Key de Google Gemini en Configuración.', true);
        openSettings();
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
    setTypingUI(true, isProactive ? 'Mequot quiere decirte algo...' : 'Mequot está escribiendo...');

    try {
      const extraPrompt = customPrompt || (isProactive
        ? `[INICIATIVA PROPIA] El usuario lleva un rato sin escribir (${unansweredProactiveCount === 0 ? 'primer toque espontáneo' : 'segundo toque, sé breve y linda'}). Escribe algo natural por tu cuenta sin mencionar este aviso.`
        : null);

      const contents = buildGeminiContents(extraPrompt);

      const resp = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: abortCtrl.signal,
        body: JSON.stringify({
          apiKey: settings.geminiApiKey,
          model: getActiveGeminiModel(),
          systemInstruction: buildDynamicSystemPrompt(),
          contents,
          generationConfig: {
            temperature: 0.96,
            topP: 0.95,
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

      const plan = parseMequotResponse(rawText);
      if (plan.affection_delta) adjustAffection(plan.affection_delta);
      if (plan.memory_note) addMemoryNote(plan.memory_note);

      isGenerating = false;
      isBursting = true;

      for (let i = 0; i < plan.messages.length; i++) {
        if (myToken !== generationToken) {
          isBursting = false;
          setTypingUI(false);
          return;
        }

        const bubble = plan.messages[i];
        setTypingUI(true, 'Mequot está escribiendo...');

        const computedDelay = i === 0
          ? 160
          : Math.min(720, Math.max(260, Math.round(bubble.delay_ms * 0.45)));

        await sleep(computedDelay);

        if (myToken !== generationToken) {
          isBursting = false;
          setTypingUI(false);
          return;
        }

        setEmotion(bubble.emotion);
        const animateTyping = settings.voiceProvider === 'sans' || settings.voiceProvider === 'none';
        const { textNode } = addMessageToHistory(
          'assistant',
          bubble.text,
          bubble.emotion,
          isProactive && i === 0,
          animateTyping
        );

        if (animateTyping) {
          setTypingUI(false);
          const withSound = settings.voiceProvider === 'sans' && bubble.speak;
          await typewriteBubble(textNode, bubble.text, bubble.emotion, myToken, withSound);
        } else if (bubble.speak) {
          enqueueSpeech(bubble.text, bubble.emotion);
        }

        if (i < plan.messages.length - 1) {
          setTypingUI(false);
          await sleep(160);
        }
      }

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
        ? 'Gemini tardó demasiado en responder (timeout). Verifica tu modelo en Configuración.'
        : err.message;

      console.error('Chat error:', err);
      showToast(`Error: ${errMsg}`, true);
      if (!isProactive) showSystemErrorInChat(errMsg);
    } finally {
      if (activeChatAbort === abortCtrl) activeChatAbort = null;
    }
  }

  function scheduleProactiveMessage(seconds) {
    clearProactiveTimer();
    if (!settings.proactiveEnabled || !settings.geminiApiKey) return;

    const baseSec = Math.max(20, Number(seconds) || settings.proactiveSeconds);
    const jitter = Math.floor(Math.random() * 10) - 3;
    const delayMs = Math.max(18000, (baseSec + jitter) * 1000);

    proactiveTimer = setTimeout(() => {
      if (isGenerating || isBursting || pendingUserMessages.length > 0 || messageInput.value.trim().length > 0) {
        scheduleProactiveMessage(20);
        return;
      }
      if (Math.random() < 0.25) triggerDieOfDeathEvent();
      else requestMequotTurn({ isProactive: true });
    }, delayMs);
  }

  function clearProactiveTimer() {
    if (proactiveTimer) {
      clearTimeout(proactiveTimer);
      proactiveTimer = null;
    }
  }

  // ================= DIRECTOR / HACKS UI =================
  function buildDirectorUI() {
    const char = getActiveChar();
    const presets = char.personalityPresets || {};
    if (!presets[settings.personalityPreset]) settings.personalityPreset = 'canon';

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
        showToast(`Personalidad cambiada a: ${info.label}`);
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
    renderMemoriesUI();
    updateQueuedIdeaUI();
  }

  function updateQueuedIdeaUI() {
    if (queuedSecretIdea) {
      queuedIdeaBanner.style.display = 'block';
      queuedIdeaBanner.textContent = `📌 Idea en cola para el próximo mensaje: "${queuedSecretIdea}"`;
    } else {
      queuedIdeaBanner.style.display = 'none';
    }
  }

  function openDirector() {
    buildDirectorUI();
    directorModal.classList.add('open');
    directorModal.setAttribute('aria-hidden', 'false');
  }

  function closeDirector() {
    directorModal.classList.remove('open');
    directorModal.setAttribute('aria-hidden', 'true');
  }

  injectNowBtn.addEventListener('click', () => {
    const idea = secretIdeaInput.value.trim();
    if (!idea) {
      showToast('Escribe o elige una idea secreta primero.', true);
      return;
    }
    settings.customHack = customHackInput.value.trim();
    saveSettingsToStorage();
    secretIdeaInput.value = '';
    closeDirector();
    ensureAudioCtx();
    showToast('🎬 Idea inyectada en secreto...');
    requestMequotTurn({
      isProactive: true,
      customPrompt: `[DIRECTOR — IDEA SECRETA INMEDIATA]: ${idea} (Actúa esto ahora mismo de forma natural sin mencionar al director).`,
    });
  });

  queueIdeaBtn.addEventListener('click', () => {
    const idea = secretIdeaInput.value.trim();
    if (!idea) {
      showToast('Escribe o elige una idea secreta primero.', true);
      return;
    }
    queuedSecretIdea = idea;
    secretIdeaInput.value = '';
    updateQueuedIdeaUI();
    showToast('📌 Idea guardada para cuando le escribas');
  });

  addMemoryBtn.addEventListener('click', () => {
    const txt = newMemoryInput.value.trim();
    if (!txt) return;
    addMemoryNote({ category: newMemoryCategory.value, text: txt });
    newMemoryInput.value = '';
    showToast('🧠 Recuerdo guardado');
  });

  newMemoryInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addMemoryBtn.click();
    }
  });

  saveDirectorBtn.addEventListener('click', () => {
    settings.customHack = customHackInput.value.trim();
    bond.storySummary = storySummaryInput.value.trim();
    saveSettingsToStorage();
    saveBond();
    closeDirector();
    showToast('🎬 Hacks y memoria guardados');
  });

  // ================= INTERACTIONS & DIE OF DEATH EVENTS =================
  function renderInteractButtons() {
    const char = getActiveChar();
    interactRow.innerHTML = '';
    for (const act of (char.actions || [])) {
      const btn = document.createElement('button');
      btn.className = 'interact-btn';
      btn.type = 'button';
      btn.title = act.title;
      btn.textContent = act.btn;
      btn.addEventListener('click', () => triggerQuickAction(act.key));
      interactRow.appendChild(btn);
    }
  }

  function triggerQuickAction(actionKey) {
    const action = (getActiveChar().actions || []).find((a) => a.key === actionKey);
    if (!action) return;

    ensureAudioCtx();
    portraitWrap.classList.add('squish');
    setTimeout(() => portraitWrap.classList.remove('squish'), 220);
    spawnParticles(currentEmotion, 5, action.particles);

    if (settings.voiceProvider === 'sans') {
      playSansBlip(actionKey === 'sword' || actionKey === 'diary' ? 'scared' : 'happy');
    }

    if (isGenerating || isBursting) return;
    showEventBannerInChat(action.label, false);
    requestMequotTurn({ isProactive: false, customPrompt: action.prompt });
  }

  function triggerDieOfDeathEvent() {
    const events = getActiveChar().events || [];
    if (!events.length) return;
    const ev = events[Math.floor(Math.random() * events.length)];

    ensureAudioCtx();
    triggerWorldFx(ev.fx);
    setEmotion(ev.emotion);
    showEventBannerInChat(ev.banner, true);

    if (!isGenerating && !isBursting) {
      requestMequotTurn({ isProactive: true, customPrompt: ev.prompt });
    }
  }

  portraitWrap.addEventListener('mousemove', (e) => {
    const rect = portraitWrap.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rotY = (x - 0.5) * 14;
    const rotX = (0.5 - y) * 14;
    portraitWrap.style.transform = `perspective(650px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.02)`;
    portraitSheen.style.setProperty('--mx', `${Math.round(x * 100)}%`);
    portraitSheen.style.setProperty('--my', `${Math.round(y * 100)}%`);
  });

  portraitWrap.addEventListener('mouseleave', () => {
    portraitWrap.style.transform = '';
  });

  portraitWrap.addEventListener('click', () => {
    ensureAudioCtx();
    portraitWrap.classList.add('squish');
    setTimeout(() => portraitWrap.classList.remove('squish'), 200);
    spawnParticles('happy', 4, getActiveChar().particles?.happy || ['✨']);
    if (settings.voiceProvider === 'sans') playSansBlip('happy');

    const now = Date.now();
    const firstAction = (getActiveChar().actions || [])[0];
    if (firstAction && now - lastPetReactionTime > 7000 && !isGenerating && !isBursting && settings.geminiApiKey) {
      lastPetReactionTime = now;
      triggerQuickAction(firstAction.key);
    }
  });

  // Remove old static interact-btn listener (handled dynamically by renderInteractButtons)

  // ================= USER SENDING =================
  function handleUserSend() {
    const text = messageInput.value.trim();
    if (!text) return;

    ensureAudioCtx();
    messageInput.value = '';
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
    bufferHint.textContent = 'Leyendo... (puedes mandar otro mensaje seguido si quieres)';

    debounceTimer = setTimeout(() => {
      debounceTimer = null;
      bufferHint.textContent = '';
      if (pendingUserMessages.length > 0) {
        pendingUserMessages = [];
        requestMequotTurn({ isProactive: false });
      }
    }, waitMs);
  }

  function autoResizeTextarea() {
    messageInput.style.height = 'auto';
    messageInput.style.height = `${Math.min(130, messageInput.scrollHeight)}px`;
  }

  // ================= MICROPHONE =================
  function toggleMicrophone() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      showToast('Tu navegador no soporta reconocimiento de voz.', true);
      return;
    }
    if (isRecording && recognition) {
      recognition.stop();
      return;
    }

    recognition = new SpeechRec();
    recognition.lang = 'es-MX';
    recognition.interimResults = true;
    recognition.continuous = false;
    let finalTranscript = '';

    recognition.onstart = () => {
      isRecording = true;
      micBtn.classList.add('recording');
      bufferHint.textContent = '🎙️ Escuchando... habla con Mequot';
    };
    recognition.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        if (res.isFinal) finalTranscript += res[0].transcript;
        else interim += res[0].transcript;
      }
      messageInput.value = (finalTranscript + interim).trim();
      autoResizeTextarea();
    };
    recognition.onerror = (event) => showToast(`Micrófono: ${event.error}`, true);
    recognition.onend = () => {
      isRecording = false;
      micBtn.classList.remove('recording');
      bufferHint.textContent = '';
      if (messageInput.value.trim()) handleUserSend();
    };
    recognition.start();
  }

  // ================= SETTINGS UI =================
  function syncVoicePanels() {
    const p = voiceProviderSelect.value;
    sansVoiceOptions.style.display = p === 'sans' ? 'flex' : 'none';
    geminiVoiceOptions.style.display = p === 'gemini' ? 'flex' : 'none';
    browserVoiceOptions.style.display = p === 'browser' ? 'flex' : 'none';
    fishVoiceOptions.style.display = p === 'fish' ? 'flex' : 'none';
  }

  function updateControlsUI() {
    apiBanner.classList.toggle('visible', !settings.geminiApiKey);
    toggleProactiveBtn.classList.toggle('active', settings.proactiveEnabled);
    toggleProactiveBtn.textContent = settings.proactiveEnabled ? '💭 Espontánea' : '💤 Callada';

    const modeMap = {
      sans: { label: '💀 Modo Sans', active: true },
      none: { label: '🔇 Sin Voz', active: false },
      gemini: { label: '✨ Voz Gemini', active: true },
      browser: { label: '🌐 Voz Gratis', active: true },
      fish: { label: '🐟 Fish Audio', active: true },
    };
    const m = modeMap[settings.voiceProvider] || modeMap.sans;
    cycleVoiceModeBtn.textContent = m.label;
    cycleVoiceModeBtn.classList.toggle('active', m.active);
    voiceLabel.textContent = getVoiceStatusText();
    updateAffectionUI();
  }

  function cycleQuickVoiceMode() {
    const order = ['sans', 'none', 'gemini', 'browser'];
    const idx = order.indexOf(settings.voiceProvider);
    settings.voiceProvider = order[(idx + 1) % order.length];
    stopAudio();
    saveSettingsToStorage();
    updateControlsUI();

    if (settings.voiceProvider === 'sans') {
      ensureAudioCtx();
      playSansBlip('happy');
      showToast('💀 Modo Sans activado (blips retro letra por letra)');
    } else if (settings.voiceProvider === 'none') {
      showToast('🔇 Modo Sin Voz activado');
    } else if (settings.voiceProvider === 'gemini') {
      showToast('✨ Voz IA de Gemini activada');
    } else {
      showToast('🌐 Voz gratuita del navegador activada');
    }
  }

  function openSettings() {
    geminiApiKeyInput.value = settings.geminiApiKey;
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

    voiceProviderSelect.value = settings.voiceProvider || 'sans';
    sansStyleSelect.value = settings.sansStyle || 'cute';
    geminiVoiceNameSelect.value = settings.geminiVoiceName || 'Leda';
    populateBrowserVoices();
    if (settings.browserVoiceUri) browserVoiceUriSelect.value = settings.browserVoiceUri;
    browserPitchRange.value = settings.browserPitch || 1.15;
    browserPitchValue.textContent = Number(browserPitchRange.value).toFixed(2);
    fishApiKeyInput.value = settings.fishApiKey;
    fishVoiceIdInput.value = settings.fishVoiceId;
    fishModelSelect.value = settings.fishModel;
    syncVoicePanels();

    textSpeedRange.value = settings.textSpeedMs || 20;
    textSpeedValue.textContent = describeSpeed(Number(textSpeedRange.value));
    debounceRange.value = settings.debounceMs;
    debounceValue.textContent = `${(settings.debounceMs / 1000).toFixed(1)}s`;
    proactiveRange.value = settings.proactiveSeconds;
    proactiveValue.textContent = `${settings.proactiveSeconds}s`;

    testGeminiStatus.textContent = '';
    testVoiceStatus.textContent = '';

    settingsModal.classList.add('open');
    settingsModal.setAttribute('aria-hidden', 'false');
  }

  function closeSettings() {
    settingsModal.classList.remove('open');
    settingsModal.setAttribute('aria-hidden', 'true');
  }

  function saveSettingsFromModal() {
    settings.geminiApiKey = geminiApiKeyInput.value.trim();
    settings.geminiModel = geminiModelSelect.value;
    settings.geminiCustomModel = geminiCustomModelInput.value.trim();
    settings.voiceProvider = voiceProviderSelect.value;
    settings.sansStyle = sansStyleSelect.value;
    settings.geminiVoiceName = geminiVoiceNameSelect.value;
    settings.browserVoiceUri = browserVoiceUriSelect.value;
    settings.browserPitch = Number(browserPitchRange.value) || 1.15;
    settings.fishApiKey = fishApiKeyInput.value.trim();
    settings.fishVoiceId = fishVoiceIdInput.value.trim();
    settings.fishModel = fishModelSelect.value;
    settings.textSpeedMs = Number(textSpeedRange.value) || 20;
    settings.debounceMs = Number(debounceRange.value) || 900;
    settings.proactiveSeconds = Number(proactiveRange.value) || 40;

    saveSettingsToStorage();
    updateControlsUI();
    closeSettings();
    showToast('Configuración guardada 🎀');

    if (settings.proactiveEnabled && settings.geminiApiKey && !proactiveTimer) {
      scheduleProactiveMessage(settings.proactiveSeconds);
    }
  }

  async function loadAvailableGeminiModels() {
    const apiKey = geminiApiKeyInput.value.trim();
    if (!apiKey) {
      testGeminiStatus.textContent = 'Pega tu Gemini API Key primero.';
      return;
    }
    testGeminiStatus.textContent = 'Cargando modelos...';
    try {
      const resp = await fetch('/api/models', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey }),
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
      customOpt.textContent = 'Otro (personalizado)...';
      geminiModelSelect.appendChild(customOpt);

      const bestMatch = models.find((m) => m.id === 'gemini-2.5-flash')?.id
        || models.find((m) => /flash/i.test(m.id))?.id
        || models[0].id;
      geminiModelSelect.value = bestMatch;
      customModelField.style.display = 'none';
      testGeminiStatus.textContent = `✅ ${models.length} modelos cargados (${bestMatch})`;
    } catch (err) {
      testGeminiStatus.textContent = `❌ ${err.message}`;
    }
  }

  async function testGeminiConnection() {
    const apiKey = geminiApiKeyInput.value.trim();
    const model = geminiModelSelect.value === 'custom'
      ? geminiCustomModelInput.value.trim()
      : geminiModelSelect.value;

    if (!apiKey) {
      testGeminiStatus.textContent = 'Pega tu Gemini API Key primero.';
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
          model,
          contents: [{ role: 'user', parts: [{ text: 'Responde solo con JSON: {"ok":true}' }] }],
          generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 32 },
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || `Error ${resp.status}`);
      const ms = Math.round(performance.now() - t0);
      testGeminiStatus.textContent = `✅ ¡Conectado! (${ms}ms)`;
    } catch (err) {
      testGeminiStatus.textContent = `❌ ${err.message}`;
    }
  }

  async function testSelectedVoice() {
    const provider = voiceProviderSelect.value;
    const sampleText = 'Ehh... ¡hola! Soy Mequot, por favor no me mates... aunque bueno, ya tengo una espada en el pecho.';

    if (provider === 'none') {
      testVoiceStatus.textContent = '🔇 Modo Sin Voz seleccionado (silencioso).';
      return;
    }
    if (provider === 'sans') {
      testVoiceStatus.textContent = '💀 Probando blips estilo Sans...';
      ensureAudioCtx();
      const chosenStyle = sansStyleSelect.value;
      for (let i = 0; i < 12; i++) {
        playSansBlip('happy', chosenStyle);
        await sleep(68);
      }
      testVoiceStatus.textContent = '✅ ¡Sonido tipo Sans funcionando!';
      return;
    }

    testVoiceStatus.textContent = 'Probando voz...';
    try {
      if (provider === 'browser') {
        await speakWithBrowser(sampleText, browserVoiceUriSelect.value, browserPitchRange.value);
        setSpeakingUI(false);
        testVoiceStatus.textContent = '✅ ¡Voz del navegador funcionando!';
        return;
      }
      if (provider === 'gemini') {
        const apiKey = geminiApiKeyInput.value.trim();
        if (!apiKey) {
          testVoiceStatus.textContent = 'Pega tu Gemini API Key arriba primero.';
          return;
        }
        const resp = await fetch('/api/tts-gemini', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ apiKey, voiceName: geminiVoiceNameSelect.value, text: sampleText, emotion: 'shy' }),
        });
        if (!resp.ok) {
          const err = await resp.json().catch(() => ({}));
          throw new Error(err.error || `Error ${resp.status}`);
        }
        await playBlobAudio(await resp.blob());
        setSpeakingUI(false);
        testVoiceStatus.textContent = '✅ ¡Voz IA de Gemini funcionando!';
        return;
      }

      const apiKey = fishApiKeyInput.value.trim();
      if (!apiKey) {
        testVoiceStatus.textContent = 'Escribe tu Fish Audio API Key (o elige otro modo).';
        return;
      }
      const resp = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey, voiceId: fishVoiceIdInput.value.trim(), model: fishModelSelect.value, text: sampleText }),
      });
      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}));
        throw new Error(err.error || `Error ${resp.status}`);
      }
      await playBlobAudio(await resp.blob());
      setSpeakingUI(false);
      testVoiceStatus.textContent = '✅ ¡Voz Fish Audio funcionando!';
    } catch (err) {
      setSpeakingUI(false);
      testVoiceStatus.textContent = `❌ ${err.message}`;
    }
  }

  // ================= EVENT LISTENERS =================
  sendBtn.addEventListener('click', handleUserSend);
  messageInput.addEventListener('input', () => {
    autoResizeTextarea();
    if (debounceTimer && messageInput.value.trim().length > 0) scheduleDebouncedReply();
  });
  messageInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleUserSend();
    }
  });

  micBtn.addEventListener('click', toggleMicrophone);
  stopAudioBtn.addEventListener('click', stopAudio);

  newChatBtn.addEventListener('click', () => {
    createNewChat();
  });

  modalNewChatBtn.addEventListener('click', () => {
    createNewChat();
  });

  openChatsBtn.addEventListener('click', openChatsModal);
  closeChatsBtn.addEventListener('click', closeChatsModal);
  chatsModal.addEventListener('click', (e) => {
    if (e.target === chatsModal) closeChatsModal();
  });

  deleteChatBtn.addEventListener('click', () => {
    if (!confirm('¿Eliminar este chat?')) return;
    deleteChatById(chatsState.activeId);
  });

  clearMemoriesBtn.addEventListener('click', () => {
    bond.memories = [];
    bond.storySummary = '';
    bond.summarizedUpTo = 0;
    saveBond();
    storySummaryInput.value = '';
    renderMemoriesUI();
    showToast('Recuerdos extendidos borrados');
  });

  cycleVoiceModeBtn.addEventListener('click', cycleQuickVoiceMode);
  eventBtn.addEventListener('click', triggerDieOfDeathEvent);

  toggleProactiveBtn.addEventListener('click', () => {
    settings.proactiveEnabled = !settings.proactiveEnabled;
    saveSettingsToStorage();
    updateControlsUI();
    if (settings.proactiveEnabled) {
      scheduleProactiveMessage(settings.proactiveSeconds);
      showToast('Mequot ahora puede escribirte sola cuando quiera 💭');
    } else {
      clearProactiveTimer();
      showToast('Mensajes espontáneos pausados');
    }
  });

  nudgeBtn.addEventListener('click', () => {
    if (isGenerating || isBursting) return;
    ensureAudioCtx();
    requestMequotTurn({ isProactive: true });
  });

  openDirectorBtn.addEventListener('click', openDirector);
  closeDirectorBtn.addEventListener('click', closeDirector);
  directorModal.addEventListener('click', (e) => {
    if (e.target === directorModal) closeDirector();
  });

  openSettingsBtn.addEventListener('click', openSettings);
  bannerConfigBtn.addEventListener('click', openSettings);
  closeSettingsBtn.addEventListener('click', closeSettings);
  cancelSettingsBtn.addEventListener('click', closeSettings);
  saveSettingsBtn.addEventListener('click', saveSettingsFromModal);
  loadModelsBtn.addEventListener('click', loadAvailableGeminiModels);
  testGeminiBtn.addEventListener('click', testGeminiConnection);
  testVoiceBtn.addEventListener('click', testSelectedVoice);

  settingsModal.addEventListener('click', (e) => {
    if (e.target === settingsModal) closeSettings();
  });

  geminiModelSelect.addEventListener('change', () => {
    customModelField.style.display = geminiModelSelect.value === 'custom' ? 'flex' : 'none';
  });

  voiceProviderSelect.addEventListener('change', syncVoicePanels);
  browserPitchRange.addEventListener('input', () => {
    browserPitchValue.textContent = Number(browserPitchRange.value).toFixed(2);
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

  // ================= AUTH / LOCK SCREEN =================
  let appInitialized = false;

  function applyCharacterHeaderUI() {
    const char = getActiveChar();
    charNameHeading.textContent = char.name;
    charBadge.textContent = char.badge;
    chatTitleEl.textContent = `Chat con ${char.name}`;
    document.title = `${char.name} AI — ${char.badge}`;
    messageInput.placeholder = `Escríbele a ${char.name}... (Enter envía, puedes mandar varios mensajes seguidos)`;

    charSwitcher.querySelectorAll('.char-tab').forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.char === char.id);
    });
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
    showToast(`Cambiado a ${char.name} (${char.badge})`);
  }

  charSwitcher.querySelectorAll('.char-tab').forEach((tab) => {
    tab.addEventListener('click', () => switchCharacter(tab.dataset.char));
  });

  function unlockAppUI() {
    lockScreen.classList.add('hidden');
    appShell.style.display = 'grid';

    if (!appInitialized) {
      appInitialized = true;
      const active = getActiveChat();
      if (Array.isArray(active.memories)) {
        syncBondFromActiveChat();
      } else {
        saveBond();
      }
      const char = getActiveChar();
      currentImageSrc = char.defaultPortrait;
      portraitImg.src = char.defaultPortrait;
      miniAvatar.src = char.defaultPortrait;
      applyCharacterHeaderUI();
      updateControlsUI();
      seedWelcomeMessage();
      if (settings.proactiveEnabled && settings.geminiApiKey) {
        scheduleProactiveMessage(settings.proactiveSeconds);
      }
    } else {
      applyCharacterHeaderUI();
    }
  }

  async function lockAppUI() {
    stopAudio();
    clearProactiveTimer();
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
      unlockAppUI();
    } catch {
      lockError.textContent = 'No se pudo conectar con el servidor.';
    }
  });

  lockNowBtn.addEventListener('click', lockAppUI);

  // ================= INIT =================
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

  (async function checkInitialAuth() {
    try {
      const resp = await fetch('/api/auth-status');
      const data = await resp.json();
      if (data.authenticated) {
        unlockAppUI();
      } else {
        pinInput.focus();
      }
    } catch {
      pinInput.focus();
    }
  })();
})();
