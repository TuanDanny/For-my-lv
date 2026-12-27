import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const WEB_ROOT = path.resolve(__dirname, '..');
const CAT_MEME_DIR = path.resolve(process.env.CAT_MEME_DIR || path.join(WEB_ROOT, 'cat meme'));
const META_FILE = path.join(WEB_ROOT, 'server', 'album-meta.json');
const PUBLIC_DIR = path.join(WEB_ROOT, 'client', 'public');
const PUBLIC_MEDIA_DIR = path.join(PUBLIC_DIR, 'media');
const STATIC_MANIFEST = path.join(PUBLIC_DIR, 'album-static.json');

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

const DEFAULT_LOVE_CONFIG = {
  recipientName: 'Người thương',
  senderName: 'Từ người luôn nghĩ về bạn',
  envelopeTeaser: 'Có một góc nhỏ bí mật đầy biển xanh, lá dịu và những chiếc mèo đang chờ bạn mở...',
  heroTitle: 'Góc biển xanh & những chiếc Mèo Nhỏ',
  heroEm: 'Mèo Nhỏ',
  heroSubtitle:
    'Mỗi lần thấy mệt mỏi hay vu vơ buồn, cứ mở góc nhỏ này ra nhé — mọi biểu cảm mèo dễ thương và lời nhắn bí mật đều đang chờ bạn.',
  storyQuote:
    'Giữa bầu trời xanh biếc và những tán lá dịu êm, chỉ mong mỗi ngày của người thương đều nhẹ nhàng và nhiều tiếng cười như thế này.',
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
  finaleMessage:
    'Chúc người thương luôn bình yên như mặt biển xanh biếc và tươi tắn như nhành lá sớm mai.',
};

function normalizeRelPath(rel) {
  return rel.split(path.sep).join('/');
}

function formatDefaultTitle(filename) {
  const base = path.parse(filename).name;
  return base.replace(/[-_]+/g, ' ').trim() || filename;
}

function encodeMediaUrl(relPath) {
  const segments = relPath.split('/').map((s) => encodeURIComponent(s));
  return `/media/${segments.join('/')}`;
}

async function readMeta() {
  try {
    const raw = await fsp.readFile(META_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return {
        items: parsed.items && typeof parsed.items === 'object' ? parsed.items : {},
        loveConfig: {
          ...DEFAULT_LOVE_CONFIG,
          ...(parsed.loveConfig && typeof parsed.loveConfig === 'object' ? parsed.loveConfig : {}),
        },
      };
    }
  } catch {
    // Use defaults
  }
  return { items: {}, loveConfig: DEFAULT_LOVE_CONFIG };
}

async function prepareStaticAssets() {
  const meta = await readMeta();
  await fsp.rm(PUBLIC_MEDIA_DIR, { recursive: true, force: true });
  await fsp.mkdir(PUBLIC_MEDIA_DIR, { recursive: true });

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

        const destPath = path.join(PUBLIC_MEDIA_DIR, relPath);
        await fsp.mkdir(path.dirname(destPath), { recursive: true });
        await fsp.copyFile(fullPath, destPath);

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

  if (fs.existsSync(CAT_MEME_DIR)) {
    await walk(CAT_MEME_DIR);
  }

  images.sort((a, b) => b.mtimeMs - a.mtimeMs);
  const folders = Array.from(foldersSet).sort((a, b) => a.localeCompare(b, 'vi'));

  const manifest = {
    mode: 'static',
    folderPath: 'cat meme (Vercel Cloud)',
    totalImages: images.length,
    folders,
    images,
    loveConfig: meta.loveConfig,
  };

  await fsp.mkdir(PUBLIC_DIR, { recursive: true });
  await fsp.writeFile(STATIC_MANIFEST, JSON.stringify(manifest, null, 2), 'utf8');
  console.log(`Prepared static bundle: ${images.length} images copied to client/public/media`);
}

prepareStaticAssets();
