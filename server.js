const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');

const PORT = process.env.PORT || 3847;
const PUBLIC_DIR = path.join(__dirname, 'public');
const ACCESS_PIN = process.env.ACCESS_PIN !== undefined ? process.env.ACCESS_PIN : '363636';
const AUTH_COOKIE = 'mequot_session';
const validTokens = new Set();

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function getLanIps() {
  const nets = os.networkInterfaces();
  const ips = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        ips.push({ name, address: net.address });
      }
    }
  }
  return ips;
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const out = {};
  for (const pair of header.split(';')) {
    const idx = pair.indexOf('=');
    if (idx > -1) {
      const key = pair.slice(0, idx).trim();
      const val = pair.slice(idx + 1).trim();
      out[key] = decodeURIComponent(val);
    }
  }
  return out;
}

function isAuthenticated(req) {
  if (!ACCESS_PIN || ACCESS_PIN.toLowerCase() === 'none') return true;
  const cookies = parseCookies(req);
  const token = cookies[AUTH_COOKIE];
  return Boolean(token && validTokens.has(token));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 5 * 1024 * 1024) {
        reject(new Error('Payload too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, data, extraHeaders = {}) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    ...extraHeaders,
  });
  res.end(body);
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 25000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error(`Tiempo de espera agotado (${Math.round(timeoutMs / 1000)}s). Prueba con un modelo más rápido como gemini-2.5-flash.`);
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

function pcmToWav(pcmBuffer, sampleRate = 24000, numChannels = 1, bitsPerSample = 16) {
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = pcmBuffer.length;
  const header = Buffer.alloc(44);

  header.write('RIFF', 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(dataSize, 40);

  return Buffer.concat([header, pcmBuffer]);
}

async function handleLogin(req, res) {
  try {
    const body = await readJsonBody(req);
    const pin = String(body.pin || '').trim();
    if (pin !== ACCESS_PIN) {
      return sendJson(res, 401, { ok: false, error: 'Código incorrecto.' });
    }
    const token = crypto.randomBytes(24).toString('hex');
    validTokens.add(token);
    return sendJson(
      res,
      200,
      { ok: true },
      { 'Set-Cookie': `${AUTH_COOKIE}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=604800` }
    );
  } catch (err) {
    return sendJson(res, 400, { ok: false, error: err.message });
  }
}

function handleLogout(req, res) {
  const cookies = parseCookies(req);
  if (cookies[AUTH_COOKIE]) validTokens.delete(cookies[AUTH_COOKIE]);
  return sendJson(
    res,
    200,
    { ok: true },
    { 'Set-Cookie': `${AUTH_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0` }
  );
}

async function handleListModels(req, res) {
  try {
    const body = await readJsonBody(req);
    const { apiKey } = body;
    if (!apiKey || typeof apiKey !== 'string') {
      return sendJson(res, 400, { error: 'Falta la API Key de Google Gemini.' });
    }

    const upstream = await fetchWithTimeout(
      'https://generativelanguage.googleapis.com/v1beta/models?pageSize=100',
      { method: 'GET', headers: { 'x-goog-api-key': apiKey.trim() } },
      15000
    );

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      return sendJson(res, upstream.status, {
        error: data?.error?.message || `Error al listar modelos (${upstream.status})`,
      });
    }

    const models = (data.models || [])
      .filter((m) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
      .map((m) => ({
        id: (m.name || '').replace(/^models\//, ''),
        displayName: m.displayName || m.name,
      }))
      .filter((m) => m.id && !m.id.includes('embedding') && !m.id.includes('aqa') && !m.id.includes('tts'));

    return sendJson(res, 200, { models });
  } catch (err) {
    return sendJson(res, 500, { error: err.message || 'Error listando modelos' });
  }
}

async function handleChatProxy(req, res) {
  try {
    const body = await readJsonBody(req);
    const { apiKey, model, systemInstruction, contents, generationConfig } = body;

    if (!apiKey || typeof apiKey !== 'string') {
      return sendJson(res, 400, { error: 'Falta la API Key de Google Gemini.' });
    }

    const safeModel = (model || 'gemini-2.5-flash').trim().replace(/^models\//, '');
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(safeModel)}:generateContent`;

    const baseGenConfig = {
      temperature: 0.95,
      topP: 0.95,
      responseMimeType: 'application/json',
      ...(generationConfig || {}),
    };

    const shouldTryZeroThinking =
      /gemini-2\.5-flash/i.test(safeModel) && !baseGenConfig.thinkingConfig;

    const buildPayload = (withZeroThinking) => {
      const genConfig = withZeroThinking
        ? { ...baseGenConfig, thinkingConfig: { thinkingBudget: 0 } }
        : baseGenConfig;

      const payload = {
        contents: contents || [],
        generationConfig: genConfig,
      };
      if (systemInstruction) {
        payload.systemInstruction = { parts: [{ text: systemInstruction }] };
      }
      return payload;
    };

    const callGemini = async (withZeroThinking) => {
      const upstream = await fetchWithTimeout(
        url,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey.trim(),
          },
          body: JSON.stringify(buildPayload(withZeroThinking)),
        },
        25000
      );
      const text = await upstream.text();
      let parsed;
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = { raw: text };
      }
      return { upstream, parsed };
    };

    let { upstream, parsed } = await callGemini(shouldTryZeroThinking);

    if (!upstream.ok && shouldTryZeroThinking && upstream.status === 400) {
      ({ upstream, parsed } = await callGemini(false));
    }

    if (!upstream.ok) {
      let msg = parsed?.error?.message || `Error de Gemini (${upstream.status})`;
      if (upstream.status === 404) {
        msg = `El modelo "${safeModel}" no existe en tu API de Gemini. Abre Configuración y usa "gemini-2.5-flash" o pulsa "Cargar modelos".`;
      }
      return sendJson(res, upstream.status, { error: msg, details: parsed });
    }

    return sendJson(res, 200, parsed);
  } catch (err) {
    return sendJson(res, 500, { error: err.message || 'Error interno en /api/chat' });
  }
}

async function handleGeminiTtsProxy(req, res) {
  try {
    const body = await readJsonBody(req);
    const { apiKey, voiceName, text, emotion } = body;

    if (!apiKey || typeof apiKey !== 'string') {
      return sendJson(res, 400, { error: 'Falta tu API Key de Google Gemini.' });
    }
    if (!text || !text.trim()) {
      return sendJson(res, 400, { error: 'No hay texto para sintetizar.' });
    }

    const emotionHintMap = {
      neutral: 'Habla de forma natural, dulce y juvenil en español:',
      happy: 'Habla con alegría, entusiasmo y tono tierno en español:',
      nervous: 'Habla con un poco de nerviosismo y tono adorable en español:',
      scared: 'Habla asustada, acelerada y temblorosa en español:',
      sad: 'Habla suave, melancólica y tierna en español:',
      shy: 'Habla tímida, dulce y ligeramente apenada en español:',
      surprised: 'Habla sorprendida y expresiva en español:',
      annoyed: 'Habla un poquito molesta y refunfuñona en español:',
    };

    const cue = emotionHintMap[emotion] || emotionHintMap.neutral;
    const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent';

    const payload = {
      contents: [{ role: 'user', parts: [{ text: `${cue} "${text.trim()}"` }] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: (voiceName || 'Leda').trim() },
          },
        },
      },
    };

    const upstream = await fetchWithTimeout(
      url,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey.trim() },
        body: JSON.stringify(payload),
      },
      20000
    );

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      return sendJson(res, upstream.status, { error: data?.error?.message || `Error de Gemini TTS (${upstream.status})` });
    }

    const part = data?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
    if (!part) return sendJson(res, 502, { error: 'Gemini TTS no devolvió audio.' });

    const mimeType = part.inlineData.mimeType || 'audio/L16;codec=pcm;rate=24000';
    const rawBuf = Buffer.from(part.inlineData.data, 'base64');

    let outBuf = rawBuf;
    let outMime = mimeType;

    if (/pcm|L16/i.test(mimeType)) {
      const rateMatch = mimeType.match(/rate=(\d+)/i);
      const rate = rateMatch ? parseInt(rateMatch[1], 10) : 24000;
      outBuf = pcmToWav(rawBuf, rate, 1, 16);
      outMime = 'audio/wav';
    }

    res.writeHead(200, {
      'Content-Type': outMime,
      'Content-Length': outBuf.length,
      'Cache-Control': 'no-store',
    });
    res.end(outBuf);
  } catch (err) {
    return sendJson(res, 500, { error: err.message || 'Error interno en /api/tts-gemini' });
  }
}

async function handleFishTtsProxy(req, res) {
  try {
    const body = await readJsonBody(req);
    const { apiKey, voiceId, model, text } = body;

    if (!apiKey || typeof apiKey !== 'string') {
      return sendJson(res, 400, { error: 'Falta la API Key de Fish Audio.' });
    }
    if (!text || !text.trim()) {
      return sendJson(res, 400, { error: 'No hay texto para sintetizar.' });
    }

    const fishPayload = { text: text.trim(), format: 'mp3' };
    if (voiceId && voiceId.trim()) fishPayload.reference_id = voiceId.trim();

    const upstream = await fetchWithTimeout(
      'https://api.fish.audio/v1/tts',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey.trim()}`,
          'Content-Type': 'application/json',
          model: (model || 's3-pro').trim(),
        },
        body: JSON.stringify(fishPayload),
      },
      20000
    );

    if (!upstream.ok) {
      const errText = await upstream.text();
      let errMsg = `Error de Fish Audio (${upstream.status})`;
      try {
        const parsed = JSON.parse(errText);
        errMsg = parsed?.message || parsed?.detail || parsed?.error || errMsg;
      } catch {
        if (errText) errMsg = `${errMsg}: ${errText.slice(0, 200)}`;
      }
      return sendJson(res, upstream.status, { error: errMsg });
    }

    const audioBuffer = Buffer.from(await upstream.arrayBuffer());
    res.writeHead(200, {
      'Content-Type': 'audio/mpeg',
      'Content-Length': audioBuffer.length,
      'Cache-Control': 'no-store',
    });
    res.end(audioBuffer);
  } catch (err) {
    return sendJson(res, 500, { error: err.message || 'Error interno en /api/tts' });
  }
}

function serveStatic(req, res) {
  const urlPath = (req.url || '/').split('?')[0];

  // Protect character images behind auth so nobody sees them without PIN
  if (urlPath.startsWith('/assets/') && !isAuthenticated(req)) {
    res.writeHead(401, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Unauthorized');
    return;
  }

  let filePath = path.join(PUBLIC_DIR, urlPath === '/' ? 'index.html' : urlPath);
  filePath = path.normalize(filePath);

  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const mime = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': mime, 'Cache-Control': 'no-store' });
    fs.createReadStream(filePath).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (req.method === 'GET' && urlPath === '/api/health') {
    return sendJson(res, 200, { ok: true });
  }
  if (req.method === 'GET' && urlPath === '/api/auth-status') {
    return sendJson(res, 200, { authenticated: isAuthenticated(req) });
  }
  if (req.method === 'POST' && urlPath === '/api/login') {
    return handleLogin(req, res);
  }
  if (req.method === 'POST' && urlPath === '/api/logout') {
    return handleLogout(req, res);
  }

  // Protected API routes
  if (urlPath.startsWith('/api/')) {
    if (!isAuthenticated(req)) {
      return sendJson(res, 401, { error: 'Acceso bloqueado. Ingresa el código.' });
    }
    if (req.method === 'POST' && urlPath === '/api/models') return handleListModels(req, res);
    if (req.method === 'POST' && urlPath === '/api/chat') return handleChatProxy(req, res);
    if (req.method === 'POST' && urlPath === '/api/tts-gemini') return handleGeminiTtsProxy(req, res);
    if (req.method === 'POST' && urlPath === '/api/tts') return handleFishTtsProxy(req, res);
  }

  if (req.method === 'GET') {
    return serveStatic(req, res);
  }

  res.writeHead(405);
  res.end('Method Not Allowed');
});

server.listen(PORT, '0.0.0.0', () => {
  const lanIps = getLanIps();
  console.log(`\n================================================`);
  console.log(`  🔒 Servidor Privado listo!`);
  console.log(`  💻 En esta PC:  http://127.0.0.1:${PORT}`);
  if (lanIps.length) {
    for (const ip of lanIps) {
      console.log(`  📱 En tu cel (${ip.name}): http://${ip.address}:${PORT}`);
    }
  }
  console.log(`================================================\n`);
});
