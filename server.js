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

// Optional server-side API keys (from Render Environment Variables or .env)
function loadLocalEnv() {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq > 0) {
      const k = trimmed.slice(0, eq).trim();
      const v = trimmed.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
      if (!process.env[k]) process.env[k] = v;
    }
  }
}
loadLocalEnv();

function getServerApiKeys() {
  const keys = [];
  if (process.env.GEMINI_API_KEY_1) keys.push(process.env.GEMINI_API_KEY_1.trim());
  if (process.env.GEMINI_API_KEY_2) keys.push(process.env.GEMINI_API_KEY_2.trim());
  if (process.env.GEMINI_API_KEYS) {
    for (const k of process.env.GEMINI_API_KEYS.split(',')) {
      if (k.trim()) keys.push(k.trim());
    }
  }
  if (process.env.GEMINI_API_KEY) keys.push(process.env.GEMINI_API_KEY.trim());
  return [...new Set(keys.filter(Boolean))];
}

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
      out[pair.slice(0, idx).trim()] = decodeURIComponent(pair.slice(idx + 1).trim());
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
      throw new Error(`Tiempo de espera agotado (${Math.round(timeoutMs / 1000)}s).`);
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

function resolveCandidateKeys(body) {
  const list = [];
  if (body.apiKey && typeof body.apiKey === 'string' && body.apiKey.trim()) {
    list.push(body.apiKey.trim());
  }
  if (body.backupApiKey && typeof body.backupApiKey === 'string' && body.backupApiKey.trim()) {
    list.push(body.backupApiKey.trim());
  }
  for (const sk of getServerApiKeys()) {
    list.push(sk);
  }
  return [...new Set(list)];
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
    const keys = resolveCandidateKeys(body);
    if (!keys.length) {
      return sendJson(res, 400, { error: 'Falta la API Key de Google Gemini.' });
    }

    const upstream = await fetchWithTimeout(
      'https://generativelanguage.googleapis.com/v1beta/models?pageSize=100',
      { method: 'GET', headers: { 'x-goog-api-key': keys[0] } },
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
      .filter((m) =>
        m.id
        && !m.id.includes('embedding')
        && !m.id.includes('aqa')
        && !m.id.includes('tts')
        && !m.id.includes('image')
        && !/^gemini-(1\.|2\.0|2\.5)/i.test(m.id)
      );

    return sendJson(res, 200, { models });
  } catch (err) {
    return sendJson(res, 500, { error: err.message || 'Error listando modelos' });
  }
}

async function callGeminiWithKey(apiKey, safeModel, systemInstruction, contents, generationConfig) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(safeModel)}:generateContent`;

  // Modern Gemini 3.6+ / 3.8 / 4 models deprecate temperature/topP/topK and prefer thinkingLevel: "low"
  const cleanGenConfig = { ...(generationConfig || {}) };
  delete cleanGenConfig.temperature;
  delete cleanGenConfig.topP;
  delete cleanGenConfig.topK;
  if (!cleanGenConfig.responseMimeType) {
    cleanGenConfig.responseMimeType = 'application/json';
  }

  const supportsThinkingLevel = /gemini-(3\.|4-)/i.test(safeModel) && !cleanGenConfig.thinkingConfig;

  const buildPayload = (useLowThinking) => {
    const genConfig = useLowThinking
      ? { ...cleanGenConfig, thinkingConfig: { thinkingLevel: 'low' } }
      : cleanGenConfig;

    const payload = { contents: contents || [], generationConfig: genConfig };
    if (systemInstruction) {
      payload.systemInstruction = { parts: [{ text: systemInstruction }] };
    }
    return payload;
  };

  const doFetch = async (useLowThinking) => {
    const upstream = await fetchWithTimeout(
      url,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify(buildPayload(useLowThinking)),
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

  let result = await doFetch(supportsThinkingLevel);
  if (!result.upstream.ok && supportsThinkingLevel && result.upstream.status === 400) {
    result = await doFetch(false);
  }
  return result;
}

async function handleChatProxy(req, res) {
  try {
    const body = await readJsonBody(req);
    const { model, systemInstruction, contents, generationConfig } = body;
    const keys = resolveCandidateKeys(body);

    if (!keys.length) {
      return sendJson(res, 400, { error: 'Falta configurar una API Key de Google Gemini en Ajustes o en el servidor.' });
    }

    let safeModel = (model || 'gemini-3.5-flash-lite').trim().replace(/^models\//, '');
    if (/^gemini-(1\.|2\.0|2\.5)/i.test(safeModel)) {
      safeModel = 'gemini-3.5-flash-lite';
    }

    const candidateModels = [...new Set([safeModel, 'gemini-3.5-flash-lite', 'gemini-3.8-flash'])];
    let lastStatus = 500;
    let lastParsed = null;

    // Automatic failover across models and primary + backup API keys
    for (const activeModel of candidateModels) {
      let modelNotFound = false;
      for (let i = 0; i < keys.length; i++) {
        const { upstream, parsed } = await callGeminiWithKey(
          keys[i],
          activeModel,
          systemInstruction,
          contents,
          generationConfig
        );

        if (upstream.ok) {
          return sendJson(res, 200, { ...parsed, _keyIndexUsed: i + 1, _modelUsed: activeModel });
        }

        lastStatus = upstream.status;
        lastParsed = parsed;

        if (upstream.status === 404) {
          modelNotFound = true;
          break;
        }
      }
      if (!modelNotFound) break;
    }

    let msg = lastParsed?.error?.message || `Error de Gemini (${lastStatus})`;
    if (lastStatus === 404) {
      msg = `El modelo "${safeModel}" no está disponible. Abre Ajustes y usa "gemini-3.5-flash-lite" o "gemini-3.8-flash".`;
    } else if (lastStatus === 429) {
      msg = 'Se agotó el límite temporal (cuota) de las API Keys configuradas. Espera un momento o revisa la API de respaldo.';
    }
    return sendJson(res, lastStatus, { error: msg, details: lastParsed });
  } catch (err) {
    return sendJson(res, 500, { error: err.message || 'Error interno en /api/chat' });
  }
}

function serveStatic(req, res) {
  const urlPath = (req.url || '/').split('?')[0];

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
    return sendJson(res, 200, {
      authenticated: isAuthenticated(req),
      serverKeyCount: isAuthenticated(req) ? getServerApiKeys().length : 0,
    });
  }
  if (req.method === 'POST' && urlPath === '/api/login') {
    return handleLogin(req, res);
  }
  if (req.method === 'POST' && urlPath === '/api/logout') {
    return handleLogout(req, res);
  }

  if (urlPath.startsWith('/api/')) {
    if (!isAuthenticated(req)) {
      return sendJson(res, 401, { error: 'Acceso bloqueado. Ingresa el código.' });
    }
    if (req.method === 'GET' && urlPath === '/api/config-status') {
      return sendJson(res, 200, { serverKeyCount: getServerApiKeys().length });
    }
    if (req.method === 'POST' && urlPath === '/api/models') return handleListModels(req, res);
    if (req.method === 'POST' && urlPath === '/api/chat') return handleChatProxy(req, res);
  }

  if (req.method === 'GET') {
    return serveStatic(req, res);
  }

  res.writeHead(405);
  res.end('Method Not Allowed');
});

server.listen(PORT, '0.0.0.0', () => {
  const lanIps = getLanIps();
  const skCount = getServerApiKeys().length;
  console.log(`\n================================================`);
  console.log(`  🔒 Servidor Privado listo!`);
  console.log(`  🔑 APIs en servidor (.env / Render): ${skCount}`);
  console.log(`  💻 En esta PC:  http://127.0.0.1:${PORT}`);
  if (lanIps.length) {
    for (const ip of lanIps) {
      console.log(`  📱 En tu cel (${ip.name}): http://${ip.address}:${PORT}`);
    }
  }
  console.log(`================================================\n`);
});
