import express from 'express';
import cors from 'cors';
import multer from 'multer';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3001;
const ROOT_DIR = path.resolve(__dirname, '..');
const CAT_MEME_DIR = path.resolve(process.env.CAT_MEME_DIR || path.join(ROOT_DIR, 'cat meme'));
const META_FILE = path.join(__dirname, 'album-meta.json');
const CLIENT_DIST_DIR = path.join(ROOT_DIR, 'client', 'dist');

const IMAGE_EXTENSIONS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.gif',
  '.webp',
  '.avif',
  '.bmp',
  '.svg',
]);

// Ensure the connected cat meme folder exists immediately
fs.mkdirSync(CAT_MEME_DIR, { recursive: true });

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

// --- Metadata persistence ---
const DEFAULT_LOVE_CONFIG = {
  recipientName: 'Chị Thảo',
  senderName: 'Từ -Ân-',
  envelopeTeaser: 'Có một góc nhỏ bí mật đầy sắc trời xanh biếc và những chiếc mèo đang chờ chị mở...',
  heroTitle: 'This Letter just for u\nWo xi huan de ren',
  heroEm: 'Wo xi huan de ren',
  heroSubtitle: 'Mỗi lần thấy mệt mỏi hay vu vơ buồn, cứ mở góc nhỏ này ra nhé — mọi biểu cảm mèo dễ thương và lời nhắn bí mật đều đang chờ chị.',
  letterBody: '',
  storyQuote: 'Giữa bầu trời và mặt biển xanh biếc dịu êm, chỉ mong mỗi ngày của chị Thảo đều nhẹ nhàng và nhiều tiếng cười như thế này.',
  secretCards: [
    {
      front: 'Điều thứ nhất muốn nhắc bạn...',
      back: 'Hôm nay dù bận rộn đến đâu cũng nhớ uống đủ nước, hít thở thật sâu và mỉm cười một cái nhé!',
    },
    {
      front: 'Vì sao ở đây lại toàn là mèo?',
      back: 'Tại vì mỗi biểu cảm ngơ ngác hay dễ thương của mấy bé mèo này đều làm mình nhớ tới bạn đó.',
    },
    {
      front: 'Một đặc quyền bí mật dành cho bạn',
      back: 'Được nhận một cái ôm thật chặt kèm ly nước yêu thích bất cứ lúc nào bạn muốn!',
    },
  ],
  finaleTitle: 'Cảm ơn vì đã xuất hiện thật dịu dàng',
  finaleMessage: 'Chúc người thương luôn bình yên và rạng rỡ như bầu trời xanh biếc.',
};

function mergeLoveConfig(saved = {}) {
  const cards = Array.isArray(saved.secretCards) && saved.secretCards.length === 3
    ? saved.secretCards.map((c, idx) => ({
        front: typeof c?.front === 'string' && c.front.trim() ? c.front.trim() : DEFAULT_LOVE_CONFIG.secretCards[idx].front,
        back: typeof c?.back === 'string' && c.back.trim() ? c.back.trim() : DEFAULT_LOVE_CONFIG.secretCards[idx].back,
      }))
    : DEFAULT_LOVE_CONFIG.secretCards;

  return {
    ...DEFAULT_LOVE_CONFIG,
    ...(typeof saved.recipientName === 'string' && saved.recipientName.trim() ? { recipientName: saved.recipientName.trim() } : {}),
    ...(typeof saved.senderName === 'string' && saved.senderName.trim() ? { senderName: saved.senderName.trim() } : {}),
    ...(typeof saved.envelopeTeaser === 'string' && saved.envelopeTeaser.trim() ? { envelopeTeaser: saved.envelopeTeaser.trim() } : {}),
    ...(typeof saved.heroTitle === 'string' && saved.heroTitle.trim() ? { heroTitle: saved.heroTitle.trim() } : {}),
    ...(typeof saved.heroEm === 'string' ? { heroEm: saved.heroEm.trim() } : {}),
    ...(typeof saved.heroSubtitle === 'string' && saved.heroSubtitle.trim() ? { heroSubtitle: saved.heroSubtitle.trim() } : {}),
    ...(typeof saved.letterBody === 'string' ? { letterBody: saved.letterBody.trim() } : {}),
    ...(typeof saved.storyQuote === 'string' && saved.storyQuote.trim() ? { storyQuote: saved.storyQuote.trim() } : {}),
    ...(typeof saved.finaleTitle === 'string' && saved.finaleTitle.trim() ? { finaleTitle: saved.finaleTitle.trim() } : {}),
    ...(typeof saved.finaleMessage === 'string' && saved.finaleMessage.trim() ? { finaleMessage: saved.finaleMessage.trim() } : {}),
    secretCards: cards,
  };
}

let metaWriteQueue = Promise.resolve();

async function readMeta() {
  try {
    const raw = await fsp.readFile(META_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return {
        items: parsed.items && typeof parsed.items === 'object' ? parsed.items : {},
        loveConfig: mergeLoveConfig(parsed.loveConfig),
        replyNote: parsed.replyNote && typeof parsed.replyNote.message === 'string' && parsed.replyNote.message.trim()
          ? parsed.replyNote
          : null,
      };
    }
  } catch {
    // File does not exist yet or is invalid
  }
  return { items: {}, loveConfig: mergeLoveConfig(), replyNote: null };
}

function writeMeta(data) {
  metaWriteQueue = metaWriteQueue.then(async () => {
    const tmp = `${META_FILE}.tmp`;
    await fsp.writeFile(tmp, JSON.stringify(data, null, 2), 'utf8');
    await fsp.rename(tmp, META_FILE);
  });
  return metaWriteQueue;
}

// --- Path safety helpers ---
function normalizeRelPath(rel) {
  return rel.split(path.sep).join('/');
}

function resolveInsideCatMeme(relFolder = '') {
  const cleaned = String(relFolder || '')
    .replaceAll('\\', '/')
    .replace(/^\/+/, '');
  const resolved = path.resolve(CAT_MEME_DIR, cleaned);
  if (resolved !== CAT_MEME_DIR && !resolved.startsWith(CAT_MEME_DIR + path.sep)) {
    throw new Error('Invalid folder path');
  }
  return resolved;
}

function formatDefaultTitle(filename) {
  const base = path.parse(filename).name;
  return base.replace(/[-_]+/g, ' ').trim() || filename;
}

function encodeMediaUrl(relPath) {
  const segments = relPath.split('/').map((s) => encodeURIComponent(s));
  return `/media/${segments.join('/')}`;
}

// --- Recursive folder scanner ---
async function scanCatMemeDirectory() {
  const meta = await readMeta();
  const images = [];
  const foldersSet = new Set();

  async function walk(currentDir) {
    let entries;
    try {
      entries = await fsp.readdir(currentDir, { withFileTypes: true });
    } catch {
      return;
    }

    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue;
      const fullPath = path.join(currentDir, entry.name);

      if (entry.isDirectory()) {
        const relDir = normalizeRelPath(path.relative(CAT_MEME_DIR, fullPath));
        if (relDir) foldersSet.add(relDir);
        await walk(fullPath);
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (!IMAGE_EXTENSIONS.has(ext)) continue;

        const stat = await fsp.stat(fullPath).catch(() => null);
        if (!stat) continue;

        const relPath = normalizeRelPath(path.relative(CAT_MEME_DIR, fullPath));
        const relFolder = normalizeRelPath(path.relative(CAT_MEME_DIR, currentDir));
        const saved = meta.items[relPath] || {};

        images.push({
          id: relPath,
          filename: entry.name,
          ext: ext.slice(1).toUpperCase(),
          folder: relFolder === '.' ? '' : relFolder,
          url: `${encodeMediaUrl(relPath)}?v=${Math.round(stat.mtimeMs)}`,
          size: stat.size,
          mtimeMs: stat.mtimeMs,
          title: typeof saved.title === 'string' && saved.title.trim() ? saved.title : formatDefaultTitle(entry.name),
          rawTitle: typeof saved.title === 'string' ? saved.title : '',
          caption: typeof saved.caption === 'string' ? saved.caption : '',
          favorite: Boolean(saved.favorite),
        });
      }
    }
  }

  await walk(CAT_MEME_DIR);

  images.sort((a, b) => b.mtimeMs - a.mtimeMs);
  const folders = Array.from(foldersSet).sort((a, b) => a.localeCompare(b, 'vi'));

  return {
    folderPath: CAT_MEME_DIR,
    totalImages: images.length,
    folders,
    images,
    loveConfig: meta.loveConfig,
    replyNote: meta.replyNote,
  };
}

// --- Server-Sent Events for live folder sync ---
const sseClients = new Set();

function broadcastSync(reason = 'update') {
  const payload = `data: ${JSON.stringify({ type: 'sync', reason, ts: Date.now() })}\n\n`;
  for (const res of sseClients) {
    res.write(payload);
  }
}

let watchDebounceTimer = null;
function startFolderWatcher() {
  try {
    fs.watch(CAT_MEME_DIR, { recursive: true }, (_eventType, filename) => {
      if (filename && path.basename(String(filename)).startsWith('.')) return;
      clearTimeout(watchDebounceTimer);
      watchDebounceTimer = setTimeout(() => {
        broadcastSync('filesystem');
      }, 300);
    });
  } catch (err) {
    console.warn('Folder watch fallback active:', err.message);
  }
}
startFolderWatcher();

app.get('/api/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  res.write(`data: ${JSON.stringify({ type: 'connected', folderPath: CAT_MEME_DIR })}\n\n`);
  sseClients.add(res);

  const heartbeat = setInterval(() => {
    res.write(': heartbeat\n\n');
  }, 25000);

  req.on('close', () => {
    clearInterval(heartbeat);
    sseClients.delete(res);
  });
});

// --- API Routes ---
app.get('/api/album', async (_req, res) => {
  try {
    const data = await scanCatMemeDirectory();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Không thể đọc thư mục cat meme', detail: err.message });
  }
});

app.patch('/api/images/meta', async (req, res) => {
  try {
    const { id, title, caption, favorite } = req.body || {};
    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: 'Thiếu mã ảnh (id)' });
    }

    // Verify file exists inside CAT_MEME_DIR
    const targetFile = resolveInsideCatMeme(id);
    if (!fs.existsSync(targetFile)) {
      return res.status(404).json({ error: 'Không tìm thấy ảnh trong thư mục cat meme' });
    }

    const meta = await readMeta();
    const existing = meta.items[id] || {};
    const next = {
      ...existing,
      ...(typeof title === 'string' ? { title: title.trim() } : {}),
      ...(typeof caption === 'string' ? { caption: caption.trim() } : {}),
      ...(typeof favorite === 'boolean' ? { favorite } : {}),
      updatedAt: new Date().toISOString(),
    };
    meta.items[id] = next;
    await writeMeta(meta);
    broadcastSync('meta');
    res.json({ ok: true, id, meta: next });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/api/love-config', async (req, res) => {
  try {
    const meta = await readMeta();
    const nextConfig = mergeLoveConfig({
      ...meta.loveConfig,
      ...(req.body && typeof req.body === 'object' ? req.body : {}),
    });
    meta.loveConfig = nextConfig;
    await writeMeta(meta);
    broadcastSync('love-config');
    res.json({ ok: true, loveConfig: nextConfig });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/api/reply-note', async (req, res) => {
  try {
    const message = String(req.body?.message || '').trim().slice(0, 1200);
    if (!message) {
      return res.status(400).json({ error: 'Nội dung thư trống' });
    }
    const sender = String(req.body?.sender || '').trim().slice(0, 40) || 'Chị Thảo';
    const meta = await readMeta();
    const replyNote = {
      message,
      sender,
      updatedAt: new Date().toISOString(),
    };
    meta.replyNote = replyNote;
    await writeMeta(meta);
    broadcastSync('reply-note');
    res.json({ ok: true, replyNote });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/reply-note', async (_req, res) => {
  try {
    const meta = await readMeta();
    meta.replyNote = null;
    await writeMeta(meta);
    broadcastSync('reply-note');
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/folders', async (req, res) => {
  try {
    const rawName = String(req.body?.name || '').trim();
    if (!rawName || /[<>:"|?*]/.test(rawName)) {
      return res.status(400).json({ error: 'Tên thư mục không hợp lệ' });
    }
    const targetDir = resolveInsideCatMeme(rawName);
    await fsp.mkdir(targetDir, { recursive: true });
    broadcastSync('folder-created');
    res.json({ ok: true, folder: normalizeRelPath(path.relative(CAT_MEME_DIR, targetDir)) });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// --- Multer upload directly into CAT_MEME_DIR ---
const storage = multer.diskStorage({
  destination(req, _file, cb) {
    try {
      const targetFolder = req.query.folder || req.body?.folder || '';
      const destDir = resolveInsideCatMeme(targetFolder);
      fs.mkdirSync(destDir, { recursive: true });
      cb(null, destDir);
    } catch (err) {
      cb(err);
    }
  },
  filename(req, file, cb) {
    // Fix UTF-8 filename encoding from multipart headers
    const decoded = Buffer.from(file.originalname, 'latin1').toString('utf8');
    const parsed = path.parse(decoded);
    const safeBase = (parsed.name || 'cat-meme').replace(/[<>:"/\\|?*]/g, '-').trim() || 'cat-meme';
    const ext = parsed.ext.toLowerCase();

    let candidate = `${safeBase}${ext}`;
    const targetFolder = req.query.folder || req.body?.folder || '';
    const destDir = resolveInsideCatMeme(targetFolder);
    let counter = 1;
    while (fs.existsSync(path.join(destDir, candidate))) {
      candidate = `${safeBase}-${counter}${ext}`;
      counter += 1;
    }
    cb(null, candidate);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024, files: 20 },
  fileFilter(_req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!IMAGE_EXTENSIONS.has(ext)) {
      return cb(new Error(`Định dạng không hỗ trợ: ${ext}`));
    }
    cb(null, true);
  },
});

app.post('/api/upload', (req, res) => {
  upload.array('files', 20)(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'Tải ảnh thất bại' });
    }
    const uploaded = (req.files || []).map((f) =>
      normalizeRelPath(path.relative(CAT_MEME_DIR, f.path))
    );
    broadcastSync('upload');
    res.json({ ok: true, count: uploaded.length, files: uploaded });
  });
});

// --- Serve cat meme media files ---
app.use(
  '/media',
  express.static(CAT_MEME_DIR, {
    maxAge: '1h',
    setHeaders(res) {
      res.setHeader('Access-Control-Allow-Origin', '*');
    },
  })
);

// --- Healthcheck endpoint for 24/7 uptime monitors ---
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, status: 'awake', uptimeSec: Math.round(process.uptime()) });
});

// Override static runtime mode when served by local Express backend
app.get('/runtime-mode.js', (_req, res) => {
  res.type('application/javascript').send("window.__NEKO_RUNTIME__ = 'local';\n");
});

// --- Serve built React frontend if available ---
if (fs.existsSync(CLIENT_DIST_DIR)) {
  app.use(express.static(CLIENT_DIST_DIR));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/') || req.path.startsWith('/media/')) {
      return next();
    }
    res.sendFile(path.join(CLIENT_DIST_DIR, 'index.html'));
  });
}

function getLanUrls(port) {
  const urls = [];
  const nets = os.networkInterfaces();
  for (const entries of Object.values(nets)) {
    for (const net of entries || []) {
      if (net.family === 'IPv4' && !net.internal) {
        urls.push(`http://${net.address}:${port}`);
      }
    }
  }
  return urls;
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Neko Album server listening on http://localhost:${PORT}`);
  const lanUrls = getLanUrls(PORT);
  if (lanUrls.length) {
    console.log(`LAN / iPhone access (same Wi-Fi): ${lanUrls.join(', ')}`);
  }
  console.log(`Connected cat meme folder: ${CAT_MEME_DIR}`);
});
