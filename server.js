const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;

const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const PUBLIC_DIR = path.join(__dirname, 'public');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(PUBLIC_DIR, { recursive: true });

app.use(express.json({ limit: '15mb' }));

const ADMIN_1 = {
  id: 'admin_amirjan',
  phone: '+992077380900',
  firstName: 'Amirjan',
  lastName: '',
  displayName: 'Amirjan',
  role: 'superadmin',
  pass: 'Amirjan.030610'
};

const ADMIN_2 = {
  id: 'admin_khurshed',
  phone: '+992905752565',
  firstName: 'Хуршед',
  lastName: '',
  displayName: 'Хуршед',
  role: 'admin',
  pass: 'Khurshed.1989'
};

function hashPassword(pw) {
  return crypto.createHash('sha256').update(String(pw || '')).digest('hex');
}

function normalizePhone(raw) {
  const digits = String(raw || '').replace(/\D+/g, '');
  if (digits.length === 9) return '+992' + digits;
  if (digits.length === 12 && digits.startsWith('992')) return '+' + digits;
  if (digits.length === 10 && digits.startsWith('0')) return '+992' + digits.slice(1);
  return '+' + digits;
}

const DEFAULT_DB = {
  users: [],
  products: [
    { id: 'p_mb1', category: 'motherboards', title: 'ASUS Prime B550M-A', price: 1180, condition: 'new', stock: 3, description: 'Надёжная материнская плата AM4 с поддержкой DDR4, M.2 NVMe и PCIe 4.0.', description_tjk: 'Платаи модарии боэътимод бо дастгирии AM4, DDR4 ва M.2 NVMe.', image: '', createdAt: 1735000001000 },
    { id: 'p_cpu1', category: 'cpus', title: 'Intel Core i5-12400F', price: 1650, condition: 'new', stock: 4, description: '6 ядер / 12 потоков, до 4.4 ГГц. Отлично подходит для игр и работы.', description_tjk: '6 ҳаста / 12 ҷараён, то 4.4 ГГц. Барои бозиҳо ва кор беҳтарин.', image: '', createdAt: 1735000002000 },
    { id: 'p_psu1', category: 'psus', title: 'Corsair CV550 550W', price: 590, condition: 'new', stock: 5, description: 'Блок питания 80+ Bronze с тихим вентилятором и защитой от перегрузки.', description_tjk: 'Блоки таъминоти 550W 80+ Bronze бо вентилятори ором.', image: '', createdAt: 1735000003000 },
    { id: 'p_ssd1', category: 'ssd', title: 'Samsung 980 NVMe 500GB', price: 620, condition: 'new', stock: 6, description: 'Скоростной SSD M.2 NVMe до 3100 МБ/с для быстрой загрузки системы.', description_tjk: 'SSD-и тези M.2 NVMe то 3100 МБ/с барои кори фаврӣ.', image: '', createdAt: 1735000004000 },
    { id: 'p_hdd1', category: 'hdd', title: 'WD Blue 1TB HDD', price: 480, condition: 'new', stock: 4, description: 'Классический жёсткий диск 3.5" 7200 RPM для хранения фото, видео и файлов.', description_tjk: 'Диски сахти 1TB 7200 RPM барои нигоҳдории файлҳо.', image: '', createdAt: 1735000005000 },
    { id: 'p_ram1', category: 'ram', title: 'Kingston Fury DDR4 16GB', price: 440, condition: 'new', stock: 8, description: 'Оперативная память 3200 МГц с радиатором охлаждения.', description_tjk: 'Хотираи фаврии DDR4 16GB 3200 МГц бо хунуккунак.', image: '', createdAt: 1735000006000 },
    { id: 'p_lap1', category: 'laptops', title: 'Lenovo IdeaPad 3 Core i5', price: 5450, condition: 'new', stock: 2, description: 'Экран 15.6" Full HD, Core i5, 8GB RAM, 512GB SSD.', description_tjk: 'Ноутбуки 15.6" Full HD, Core i5, 8GB RAM, 512GB SSD.', image: '', createdAt: 1735000007000 },
    { id: 'p_crt1', category: 'cartridges', title: 'HP 85A (CE285A)', price: 145, condition: 'new', stock: 12, description: 'Качественный лазерный картридж для принтеров HP LaserJet Pro.', description_tjk: 'Картриҷи босифат барои принтерҳои HP LaserJet Pro.', image: '', createdAt: 1735000008000 },
    { id: 'p_acc1', category: 'accessories', title: 'Logitech G102 Gaming Mouse', price: 240, condition: 'new', stock: 7, description: 'Точная проводная мышь с RGB-подсветкой и удобной формой.', description_tjk: 'Мушаки дақиқи Logitech бо равшании RGB.', image: '', createdAt: 1735000009000 }
  ],
  orders: [],
  messages: [],
  notifications: [],
  settings: {
    storeTitle: 'PC & LAPTOP',
    storeSubtitle: 'СЕРВИС • ПРОДАЖА • АКСЕССУАРЫ',
    dushanbeCityCard: '+992077380900',
    snowDefault: true,
    customLogo: ''
  },
  aiConfig: {
    enabled: true,
    provider: 'auto',
    apiKey: process.env.GEMINI_API_KEY || '',
    openaiApiKey: process.env.OPENAI_API_KEY || '',
    model: 'gemini-2.5-flash',
    openaiModel: 'gpt-4o-mini',
    customModel: '',
    temperature: 0.25,
    systemPrompt: '',
    verified: false,
    lastCheckedAt: null,
    lastLatencyMs: null,
    lastError: '',
    lastTestReply: '',
    availableModels: []
  }
};

function loadDb() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_DB, null, 2), 'utf8');
      return JSON.parse(JSON.stringify(DEFAULT_DB));
    }
    const raw = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    return {
      ...DEFAULT_DB,
      ...raw,
      settings: { ...DEFAULT_DB.settings, ...(raw.settings || {}) },
      aiConfig: { ...DEFAULT_DB.aiConfig, ...(raw.aiConfig || {}) }
    };
  } catch (_e) {
    return JSON.parse(JSON.stringify(DEFAULT_DB));
  }
}

let db = loadDb();
function saveDb() {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
}

function sanitizeUser(u) {
  if (!u) return null;
  const { pwHash, ...safe } = u;
  return safe;
}

function getAiConfigPublic() {
  const { apiKey, openaiApiKey, ...rest } = db.aiConfig;
  const key = apiKey || openaiApiKey || '';
  return {
    ...rest,
    hasKey: Boolean(key),
    keyMasked: key ? `${key.slice(0, 4)}...${key.slice(-4)}` : ''
  };
}

// SSE live updates for online sync across browsers/phones
const sseClients = new Set();
function broadcast(event, payload) {
  const msg = `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const res of sseClients) {
    try { res.write(msg); } catch (_e) {}
  }
}

app.get('/api/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();
  sseClients.add(res);
  req.on('close', () => sseClients.delete(res));
});

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.get('/api/bootstrap', (_req, res) => {
  res.json({
    products: db.products,
    orders: db.orders,
    messages: db.messages,
    notifications: db.notifications,
    settings: db.settings,
    aiConfig: getAiConfigPublic()
  });
});

// Auth: Register
app.post('/api/auth/register', (req, res) => {
  const firstName = String(req.body?.firstName || '').trim();
  const lastName = String(req.body?.lastName || '').trim();
  const phone = normalizePhone(req.body?.phone);
  const password = String(req.body?.password || '').trim();

  if (!firstName || !phone || password.length < 6) {
    return res.status(400).json({ error: 'invalid_input' });
  }
  if (phone === ADMIN_1.phone || phone === ADMIN_2.phone) {
    return res.status(409).json({ error: 'reserved_phone' });
  }
  if (db.users.some(u => u.phone === phone)) {
    return res.status(409).json({ error: 'phone_exists' });
  }

  const user = {
    id: 'u_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
    firstName,
    lastName,
    displayName: `${firstName} ${lastName}`.trim(),
    phone,
    pwHash: hashPassword(password),
    role: 'user',
    createdAt: Date.now()
  };
  db.users.push(user);
  saveDb();
  return res.json({ user: sanitizeUser(user) });
});

// Auth: Login
app.post('/api/auth/login', (req, res) => {
  const phone = normalizePhone(req.body?.phone);
  const password = String(req.body?.password || '').trim();

  if (phone === ADMIN_1.phone && password === ADMIN_1.pass) {
    return res.json({
      user: {
        id: ADMIN_1.id,
        firstName: ADMIN_1.firstName,
        lastName: '',
        displayName: ADMIN_1.displayName,
        phone: ADMIN_1.phone,
        role: 'superadmin'
      }
    });
  }
  if (phone === ADMIN_2.phone && password === ADMIN_2.pass) {
    return res.json({
      user: {
        id: ADMIN_2.id,
        firstName: ADMIN_2.firstName,
        lastName: '',
        displayName: ADMIN_2.displayName,
        phone: ADMIN_2.phone,
        role: 'admin'
      }
    });
  }

  const pwHash = hashPassword(password);
  const found = db.users.find(u => u.phone === phone && u.pwHash === pwHash);
  if (!found) return res.status(401).json({ error: 'bad_login' });
  return res.json({ user: sanitizeUser(found) });
});

// Products
app.post('/api/products', (req, res) => {
  const prod = req.body || {};
  if (!prod.id) prod.id = 'p_' + Date.now();
  prod.createdAt = prod.createdAt || Date.now();
  const idx = db.products.findIndex(p => p.id === prod.id);
  if (idx >= 0) db.products[idx] = prod;
  else db.products.unshift(prod);
  saveDb();
  broadcast('products', db.products);
  res.json({ ok: true, product: prod });
});

app.delete('/api/products/:id', (req, res) => {
  db.products = db.products.filter(p => p.id !== req.params.id);
  saveDb();
  broadcast('products', db.products);
  res.json({ ok: true });
});

// Orders
app.post('/api/orders', (req, res) => {
  const order = req.body || {};
  if (!order.id) order.id = 'ORD-' + (1000 + Math.floor(Math.random() * 9000));
  order.createdAt = order.createdAt || Date.now();
  const idx = db.orders.findIndex(o => o.id === order.id);
  if (idx >= 0) db.orders[idx] = order;
  else db.orders.unshift(order);
  saveDb();
  broadcast('orders', db.orders);
  res.json({ ok: true, order });
});

// Messages
app.post('/api/messages', (req, res) => {
  const msg = req.body || {};
  if (!msg.id) msg.id = 'm_' + Date.now();
  msg.createdAt = msg.createdAt || Date.now();
  db.messages.push(msg);
  if (db.messages.length > 2000) db.messages = db.messages.slice(-2000);
  saveDb();
  broadcast('messages', db.messages);
  res.json({ ok: true, message: msg });
});

// Notifications
app.post('/api/notifications', (req, res) => {
  const n = req.body || {};
  if (!n.id) n.id = 'n_' + Date.now();
  n.createdAt = n.createdAt || Date.now();
  db.notifications.unshift(n);
  if (db.notifications.length > 500) db.notifications = db.notifications.slice(-500);
  saveDb();
  broadcast('notifications', db.notifications);
  res.json({ ok: true, notification: n });
});

app.post('/api/notifications/read', (req, res) => {
  const userId = req.body?.userId;
  db.notifications.forEach(n => {
    if (!n.userId || n.userId === userId) n.read = true;
  });
  saveDb();
  broadcast('notifications', db.notifications);
  res.json({ ok: true });
});

// Settings
app.post('/api/settings', (req, res) => {
  db.settings = { ...db.settings, ...(req.body || {}) };
  saveDb();
  broadcast('settings', db.settings);
  res.json({ ok: true, settings: db.settings });
});

// AI Config (keep existing key if client sends empty string)
app.post('/api/ai-config', (req, res) => {
  const body = req.body || {};
  const next = { ...db.aiConfig, ...body };
  if (!body.apiKey) next.apiKey = db.aiConfig.apiKey || '';
  if (!body.openaiApiKey) next.openaiApiKey = db.aiConfig.openaiApiKey || '';
  db.aiConfig = next;
  saveDb();
  broadcast('aiConfig', getAiConfigPublic());
  res.json({ ok: true, aiConfig: getAiConfigPublic() });
});

// Server-side AI proxy (so API key stays safe on server and works for all users)
app.post('/api/ai/chat', async (req, res) => {
  const { prompt, systemPrompt, imageDataUrl, isProductVision } = req.body || {};
  const apiKey = (db.aiConfig.apiKey || db.aiConfig.openaiApiKey || process.env.GEMINI_API_KEY || '').trim();
  const provider = (db.aiConfig.provider === 'openai' || apiKey.startsWith('sk-')) ? 'openai' : 'gemini';
  const modelId = (db.aiConfig.customModel || db.aiConfig.model || (provider === 'openai' ? 'gpt-4o-mini' : 'gemini-2.5-flash')).trim();
  const temperature = Number(db.aiConfig.temperature ?? 0.25);

  if (!db.aiConfig.enabled || !apiKey) {
    return res.status(200).json({ text: '', source: 'offline', model: 'offline' });
  }

  try {
    if (provider === 'openai') {
      const content = [{ type: 'text', text: prompt || '' }];
      if (imageDataUrl) content.push({ type: 'image_url', image_url: { url: imageDataUrl } });
      const r = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: modelId,
          messages: [
            ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
            { role: 'user', content }
          ],
          temperature,
          ...(isProductVision ? { response_format: { type: 'json_object' } } : {})
        })
      });
      const j = await r.json();
      if (!r.ok) return res.status(r.status).json({ error: j?.error?.message || 'OpenAI error' });
      return res.json({ text: j?.choices?.[0]?.message?.content || '', source: 'openai', model: modelId });
    } else {
      const parts = [{ text: prompt || '' }];
      if (imageDataUrl && imageDataUrl.includes(',')) {
        const mime = imageDataUrl.split(';')[0].split(':')[1] || 'image/jpeg';
        const data = imageDataUrl.split(',')[1];
        parts.push({ inlineData: { mimeType: mime, data } });
      }
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelId)}:generateContent?key=${encodeURIComponent(apiKey)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts }],
          ...(systemPrompt ? { systemInstruction: { parts: [{ text: systemPrompt }] } } : {}),
          generationConfig: {
            temperature,
            ...(isProductVision ? { responseMimeType: 'application/json' } : {})
          }
        })
      });
      const j = await r.json();
      if (!r.ok) return res.status(r.status).json({ error: j?.error?.message || 'Gemini error' });
      const txt = j?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      return res.json({ text: txt, source: 'gemini', model: modelId });
    }
  } catch (err) {
    return res.status(502).json({ error: err?.message || 'AI proxy error' });
  }
});

app.use(express.static(PUBLIC_DIR));
app.get('*', (_req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`PC & LAPTOP running on http://localhost:${PORT}`);
});
