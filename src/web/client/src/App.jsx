import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronDown, Heart, Plus, Sparkles } from 'lucide-react';
import AuroraBackground from './components/AuroraBackground';
import PetalCanvas from './components/PetalCanvas';
import LoveEnvelopeIntro from './components/LoveEnvelopeIntro';
import BlurText from './components/BlurText';
import SecretNotesSection from './components/SecretNotesSection';
import CurvedGalleryStrip from './components/CurvedGalleryStrip';
import ScrollRevealSection from './components/ScrollRevealSection';
import FilterBar from './components/FilterBar';
import MasonryGrid from './components/MasonryGrid';
import LoveFinaleSection from './components/LoveFinaleSection';
import FloatingDock from './components/FloatingDock';
import LightboxModal from './components/LightboxModal';
import SlideshowModal from './components/SlideshowModal';
import UploadModal from './components/UploadModal';
import LoveConfigModal from './components/LoveConfigModal';
import QrShareModal from './components/QrShareModal';
import ReplyLetterModal from './components/ReplyLetterModal';
import { dreamyAmbience } from './utils/ambientAudio';
import { copyMemeToClipboard } from './utils/clipboard';

const STATIC_STORAGE_KEY = 'neko_static_overrides_v1';
const REPLY_STORAGE_KEY = 'neko_reply_letter_v2';
const LEGACY_REPLY_STORAGE_KEY = 'neko_reply_letter_v1';

function readStoredReply() {
  try {
    // Clear legacy test entry so default state starts empty as requested
    if (localStorage.getItem(LEGACY_REPLY_STORAGE_KEY)) {
      localStorage.removeItem(LEGACY_REPLY_STORAGE_KEY);
    }
    const raw = localStorage.getItem(REPLY_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.message === 'string' && parsed.message.trim()) {
      return {
        message: parsed.message.trim(),
        sender: typeof parsed.sender === 'string' && parsed.sender.trim() ? parsed.sender.trim() : 'Chị Thảo',
        updatedAt: parsed.updatedAt || null,
      };
    }
  } catch {
    // Ignore storage issues
  }
  return null;
}

function writeStoredReply(reply) {
  try {
    if (reply) {
      localStorage.setItem(REPLY_STORAGE_KEY, JSON.stringify(reply));
    } else {
      localStorage.removeItem(REPLY_STORAGE_KEY);
    }
  } catch {
    // Ignore storage issues
  }
}

function readStaticOverrides() {
  try {
    const raw = localStorage.getItem(STATIC_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        items: parsed.items || {},
        loveConfig: parsed.loveConfig || null,
      };
    }
  } catch {
    // Ignore storage issues
  }
  return { items: {}, loveConfig: null };
}

function writeStaticOverrides(data) {
  try {
    localStorage.setItem(STATIC_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage issues
  }
}

const DEFAULT_LOVE_CONFIG = {
  recipientName: 'Chị Thảo',
  senderName: 'Từ -Ân-',
  envelopeTeaser: 'Có một góc nhỏ bí mật đầy sắc trời xanh biếc và những chiếc mèo đang chờ chị mở...',
  heroTitle: 'This Letter just for u\nWo xi huan de ren',
  heroEm: 'Wo xi huan de ren',
  heroSubtitle:
    'Mỗi lần thấy mệt mỏi hay vu vơ buồn, cứ mở góc nhỏ này ra nhé — mọi biểu cảm mèo dễ thương và lời nhắn bí mật đều đang chờ chị.',
  letterBody: '',
  storyQuote:
    'Giữa bầu trời và mặt biển xanh biếc dịu êm, chỉ mong mỗi ngày của chị Thảo đều nhẹ nhàng và nhiều tiếng cười như thế này.',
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
    'Chúc người thương luôn bình yên và rạng rỡ như bầu trời xanh biếc.',
};

export default function App() {
  const [album, setAlbum] = useState({
    folderPath: 'cat meme',
    totalImages: 0,
    folders: [],
    images: [],
    loveConfig: DEFAULT_LOVE_CONFIG,
  });
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isStaticMode, setIsStaticMode] = useState(
    () => typeof window !== 'undefined' && window.__NEKO_RUNTIME__ === 'static'
  );

  const [envelopeOpen, setEnvelopeOpen] = useState(() => {
    try {
      return sessionStorage.getItem('neko_envelope_opened') === '1';
    } catch {
      return false;
    }
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFolder, setSelectedFolder] = useState('__ALL__');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [sortBy, setSortBy] = useState('newest');

  const [petalsEnabled, setPetalsEnabled] = useState(true);
  const [audioPlaying, setAudioPlaying] = useState(false);

  const [activeImageId, setActiveImageId] = useState(null);
  const [slideshowOpen, setSlideshowOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [loveModalOpen, setLoveModalOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [replyModalOpen, setReplyModalOpen] = useState(false);
  const [replyNote, setReplyNote] = useState(() => readStoredReply());
  const [toast, setToast] = useState('');

  const showToast = useCallback((msg) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const fetchAlbum = useCallback(async (quiet = false) => {
    if (!quiet) setIsRefreshing(true);
    try {
      const preferStatic = typeof window !== 'undefined' && window.__NEKO_RUNTIME__ === 'static';
      let data = null;
      let staticFallback = preferStatic;

      if (!preferStatic) {
        try {
          const res = await fetch('/api/album');
          const ctype = res.headers.get('content-type') || '';
          if (res.ok && ctype.includes('application/json')) {
            data = await res.json();
          } else {
            staticFallback = true;
          }
        } catch {
          staticFallback = true;
        }
      }

      if (staticFallback) {
        const staticRes = await fetch('/album-static.json');
        if (!staticRes.ok) throw new Error('Không thể tải dữ liệu album');
        data = await staticRes.json();
        const overrides = readStaticOverrides();
        data = {
          ...data,
          images: (data.images || []).map((img) => {
            const ov = overrides.items[img.id];
            if (!ov) return img;
            return {
              ...img,
              ...(typeof ov.favorite === 'boolean' ? { favorite: ov.favorite } : {}),
              ...(typeof ov.title === 'string' ? { rawTitle: ov.title, title: ov.title || img.title } : {}),
              ...(typeof ov.caption === 'string' ? { caption: ov.caption } : {}),
            };
          }),
          loveConfig: overrides.loveConfig || data.loveConfig || DEFAULT_LOVE_CONFIG,
        };
        setIsStaticMode(true);
      } else {
        setIsStaticMode(data?.mode === 'static');
      }

      setAlbum({
        ...data,
        loveConfig: data.loveConfig || DEFAULT_LOVE_CONFIG,
      });
      if (!staticFallback && data?.replyNote?.message) {
        setReplyNote(data.replyNote);
        writeStoredReply(data.replyNote);
      }
    } catch (err) {
      showToast(err.message || 'Lỗi kết nối thư mục cat meme');
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchAlbum(true);
  }, [fetchAlbum]);

  useEffect(() => {
    if (isStaticMode) {
      return () => {
        dreamyAmbience.stop();
      };
    }

    const evtSource = new EventSource('/api/events');
    evtSource.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === 'sync') {
          fetchAlbum(true);
        }
      } catch {
        // Ignore malformed ping
      }
    };
    return () => {
      evtSource.close();
      dreamyAmbience.stop();
    };
  }, [fetchAlbum, isStaticMode]);

  const loveConfig = album.loveConfig || DEFAULT_LOVE_CONFIG;

  const folderCounts = useMemo(() => {
    const counts = {};
    for (const img of album.images) {
      counts[img.folder] = (counts[img.folder] || 0) + 1;
    }
    return counts;
  }, [album.images]);

  const favoriteCount = useMemo(
    () => album.images.filter((i) => i.favorite).length,
    [album.images]
  );

  const filteredImages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = album.images.filter((img) => {
      if (onlyFavorites && !img.favorite) return false;
      if (selectedFolder !== '__ALL__' && img.folder !== selectedFolder) return false;
      if (q) {
        const hay = `${img.title} ${img.caption} ${img.filename} ${img.folder}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list = [...list].sort((a, b) => {
      if (sortBy === 'oldest') return a.mtimeMs - b.mtimeMs;
      if (sortBy === 'title') return a.title.localeCompare(b.title, 'vi');
      if (sortBy === 'favorites') {
        if (a.favorite !== b.favorite) return a.favorite ? -1 : 1;
      }
      return b.mtimeMs - a.mtimeMs;
    });

    return list;
  }, [album.images, onlyFavorites, selectedFolder, searchQuery, sortBy]);

  const activeIndex = useMemo(
    () => filteredImages.findIndex((i) => i.id === activeImageId),
    [filteredImages, activeImageId]
  );
  const activeItem = activeIndex >= 0 ? filteredImages[activeIndex] : null;

  const scrollToSection = useCallback((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleDismissEnvelope = () => {
    setEnvelopeOpen(true);
    try {
      sessionStorage.setItem('neko_envelope_opened', '1');
    } catch {
      // Ignore storage failures
    }
  };

  const handleReplayEnvelope = () => {
    setEnvelopeOpen(false);
    try {
      sessionStorage.removeItem('neko_envelope_opened');
    } catch {
      // Ignore
    }
  };

  const handleToggleFavorite = async (item) => {
    const nextFav = !item.favorite;
    setAlbum((prev) => ({
      ...prev,
      images: prev.images.map((img) =>
        img.id === item.id ? { ...img, favorite: nextFav } : img
      ),
    }));

    if (isStaticMode) {
      const ov = readStaticOverrides();
      ov.items[item.id] = { ...(ov.items[item.id] || {}), favorite: nextFav };
      writeStaticOverrides(ov);
      showToast(nextFav ? 'Đã thêm vào mục yêu thích ♡' : 'Đã bỏ yêu thích');
      return;
    }

    try {
      const res = await fetch('/api/images/meta', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id, favorite: nextFav }),
      });
      if (!res.ok) throw new Error();
      showToast(nextFav ? 'Đã thêm vào mục yêu thích ♡' : 'Đã bỏ yêu thích');
    } catch {
      fetchAlbum(true);
      showToast('Không thể cập nhật yêu thích');
    }
  };

  const handleSaveMeta = async (id, { title, caption }) => {
    if (isStaticMode) {
      const cleanTitle = (title || '').trim();
      const cleanCaption = (caption || '').trim();
      const ov = readStaticOverrides();
      ov.items[id] = { ...(ov.items[id] || {}), title: cleanTitle, caption: cleanCaption };
      writeStaticOverrides(ov);
      setAlbum((prev) => ({
        ...prev,
        images: prev.images.map((img) =>
          img.id === id
            ? { ...img, rawTitle: cleanTitle, title: cleanTitle || img.title, caption: cleanCaption }
            : img
        ),
      }));
      showToast('Đã lưu ghi chú trên trình duyệt ✨');
      return;
    }

    const res = await fetch('/api/images/meta', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, title, caption }),
    });
    if (!res.ok) {
      showToast('Không thể lưu ghi chú');
      return;
    }
    await fetchAlbum(true);
    showToast('Đã lưu tiêu đề & ghi chú ✨');
  };

  const handleSaveLoveConfig = async (nextConfig) => {
    if (isStaticMode) {
      const ov = readStaticOverrides();
      ov.loveConfig = nextConfig;
      writeStaticOverrides(ov);
      setAlbum((prev) => ({ ...prev, loveConfig: nextConfig }));
      showToast('Đã lưu lời nhắn trên trình duyệt ✨');
      return;
    }

    const res = await fetch('/api/love-config', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(nextConfig),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || 'Không thể lưu lời nhắn');
      return;
    }
    setAlbum((prev) => ({ ...prev, loveConfig: data.loveConfig }));
    showToast('Đã cập nhật lời nhắn bí mật ✨');
  };

  const handleSaveReply = async ({ message, sender }) => {
    const nextReply = {
      message: message.trim(),
      sender: sender.trim() || 'Chị Thảo',
      updatedAt: new Date().toISOString(),
    };

    if (isStaticMode) {
      writeStoredReply(nextReply);
      setReplyNote(nextReply);
      showToast('Đã đính kèm thư nhắn lại dưới lá thư ♡');
      return;
    }

    try {
      const res = await fetch('/api/reply-note', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nextReply),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Không thể lưu thư');
      const saved = data.replyNote || nextReply;
      writeStoredReply(saved);
      setReplyNote(saved);
      showToast('Đã đính kèm thư nhắn lại dưới lá thư ♡');
    } catch {
      writeStoredReply(nextReply);
      setReplyNote(nextReply);
      showToast('Đã đính kèm thư nhắn lại trên trình duyệt ♡');
    }
  };

  const handleClearReply = async () => {
    writeStoredReply(null);
    setReplyNote(null);

    if (isStaticMode) {
      showToast('Đã thu gọn thư đính kèm thành icon tròn');
      return;
    }

    try {
      await fetch('/api/reply-note', { method: 'DELETE' });
    } catch {
      // Already cleared locally
    }
    showToast('Đã thu gọn thư đính kèm thành icon tròn');
  };

  const handleCopy = async (item) => {
    const result = await copyMemeToClipboard(item.url);
    if (result === 'image') {
      showToast('Đã copy ảnh meme vào clipboard — dán gửi ngay nhé!');
    } else if (result === 'url') {
      showToast('Trình duyệt không hỗ trợ copy ảnh trực tiếp — đã copy link ảnh!');
    } else {
      showToast('Không thể copy ảnh');
    }
  };

  const handleCreateFolder = async (name) => {
    try {
      const res = await fetch('/api/folders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Tạo thư mục thất bại');
      await fetchAlbum(true);
      showToast(`Đã tạo thư mục "${data.folder}"`);
      return data.folder;
    } catch (err) {
      showToast(err.message);
      return null;
    }
  };

  const handleToggleAudio = () => {
    const next = dreamyAmbience.toggle();
    setAudioPlaying(next);
    showToast(next ? 'Đang phát nhạc sóng dịu & chuông gió ♪' : 'Đã tắt nhạc nhẹ');
  };

  return (
    <div id="hero-top" className="app-shell">
      <AuroraBackground />
      <PetalCanvas enabled={petalsEnabled} />

      {!envelopeOpen && (
        <LoveEnvelopeIntro
          onOpen={handleDismissEnvelope}
        />
      )}

      {/* Spacer preserves exact vertical height where top menu bar previously sat */}
      <div className="topbar-spacer" aria-hidden="true" />

      {/* Chapter 1: Full-Viewport Coastal Romantic Hero */}
      <section className="landing-hero">
        <BlurText
          text={loveConfig.heroTitle}
          emWord={loveConfig.heroEm}
          delayMs={85}
          className="hero-title"
          as="h1"
        />

        <div className="hero-cta-row">
          <button
            type="button"
            className="pill-btn primary hero-cta-btn"
            onClick={() => scrollToSection('secret-notes')}
          >
            <span>Kéo xuống nha^^</span>
          </button>
        </div>

        <button
          type="button"
          className="scroll-cue"
          onClick={() => scrollToSection('secret-notes')}
          aria-label="Kéo xuống"
        >
          <span className="scroll-cue-arrow" aria-hidden="true">
            <ChevronDown size={28} strokeWidth={1.8} />
          </span>
        </button>
      </section>

      {/* Chapter 2: 3 Sequential Scroll-Zoom Frames */}
      <SecretNotesSection
        loveConfig={loveConfig}
        replyNote={replyNote}
        onOpenReply={() => setReplyModalOpen(true)}
        onClearReply={handleClearReply}
        onScrollTo={scrollToSection}
      />

      {/* Chapter 3: Continuous 3D Curved Gallery Strip */}
      <CurvedGalleryStrip
        items={album.images}
        onOpenItem={(item) => setActiveImageId(item.id)}
      />

      {/* Chapter 4: 3D Scroll-linked Poetic Story */}
      <ScrollRevealSection
        items={album.images}
        quote={loveConfig.storyQuote}
        onOpenItem={(item) => setActiveImageId(item.id)}
      />

      {/* Chapter 5: 3D Scroll Masonry Album */}
      <section id="album-section" className="album-chapter" aria-label="Bộ sưu tập đầy đủ">
        <div className="album-chapter-head">
          <BlurText
            text="Khoảnh khắc"
            emWord="Khoảnh khắc"
            delayMs={75}
            triggerOnScroll
            className="album-chapter-title"
            as="h2"
          />
        </div>

        <FilterBar
          folders={album.folders}
          selectedFolder={selectedFolder}
          onSelectFolder={setSelectedFolder}
          folderCounts={folderCounts}
          totalCount={album.totalImages}
          sortBy={sortBy}
          onSortChange={setSortBy}
          onRefresh={() => fetchAlbum(false)}
          isRefreshing={isRefreshing}
        />

        <main className="gallery-wrap">
          {loading ? (
            <div className="empty-dream">
              <Sparkles size={28} style={{ color: 'var(--ocean-azure)' }} />
              <h3>Đang mở góc biển xanh...</h3>
              <p>Đang đọc các bức ảnh từ thư mục cat meme.</p>
            </div>
          ) : filteredImages.length === 0 ? (
            <div className="empty-dream">
              <Heart size={30} style={{ color: 'var(--leaf-sage)' }} />
              <h3>
                {album.totalImages === 0
                  ? 'Thư mục cat meme đang chờ ảnh đầu tiên'
                  : 'Không tìm thấy chiếc meme nào khớp'}
              </h3>
              <p>
                {album.totalImages === 0
                  ? `Bạn có thể chép ảnh trực tiếp vào "${album.folderPath}" hoặc bấm Thêm ảnh ngay tại đây.`
                  : 'Thử xóa từ khóa tìm kiếm hoặc chuyển sang bộ lọc Tất cả nhé.'}
              </p>
              <button
                type="button"
                className="pill-btn primary"
                onClick={() =>
                  album.totalImages === 0
                    ? setUploadOpen(true)
                    : (setSearchQuery(''), setOnlyFavorites(false), setSelectedFolder('__ALL__'))
                }
              >
                <Plus size={15} />
                <span>{album.totalImages === 0 ? 'Thêm ảnh đầu tiên' : 'Xem toàn bộ album'}</span>
              </button>
            </div>
          ) : (
            <MasonryGrid
              items={filteredImages}
              onOpen={(item) => setActiveImageId(item.id)}
              onToggleFavorite={handleToggleFavorite}
              onCopy={handleCopy}
            />
          )}
        </main>
      </section>

      {/* Chapter 6: Surprise Finale Gift */}
      <LoveFinaleSection loveConfig={loveConfig} />

      <FloatingDock
        onlyFavorites={onlyFavorites}
        onToggleFavorites={() => setOnlyFavorites((v) => !v)}
        favoriteCount={favoriteCount}
        petalsEnabled={petalsEnabled}
        onTogglePetals={() => setPetalsEnabled((v) => !v)}
        audioPlaying={audioPlaying}
        onToggleAudio={handleToggleAudio}
        onOpenSlideshow={() => setSlideshowOpen(true)}
        onOpenUpload={() => setUploadOpen(true)}
        onOpenLoveConfig={() => setLoveModalOpen(true)}
        onOpenQr={() => setQrModalOpen(true)}
        onReplayEnvelope={handleReplayEnvelope}
        hasImages={filteredImages.length > 0}
        onScrollTo={scrollToSection}
      />

      {activeItem && (
        <LightboxModal
          item={activeItem}
          onClose={() => setActiveImageId(null)}
          hasPrev={activeIndex > 0}
          hasNext={activeIndex < filteredImages.length - 1}
          onPrev={() => setActiveImageId(filteredImages[activeIndex - 1].id)}
          onNext={() => setActiveImageId(filteredImages[activeIndex + 1].id)}
          onToggleFavorite={handleToggleFavorite}
          onCopy={handleCopy}
          onSaveMeta={handleSaveMeta}
        />
      )}

      {slideshowOpen && filteredImages.length > 0 && (
        <SlideshowModal
          items={filteredImages}
          startIndex={activeIndex >= 0 ? activeIndex : 0}
          onClose={() => setSlideshowOpen(false)}
          audioPlaying={audioPlaying}
          onToggleAudio={handleToggleAudio}
        />
      )}

      {uploadOpen && (
        <UploadModal
          folders={album.folders}
          defaultFolder={selectedFolder}
          isStaticMode={isStaticMode}
          onClose={() => setUploadOpen(false)}
          onUploaded={(count) => {
            fetchAlbum(true);
            showToast(`Đã thêm ${count} ảnh mới vào cat meme ✨`);
          }}
          onCreateFolder={handleCreateFolder}
        />
      )}

      {loveModalOpen && (
        <LoveConfigModal
          loveConfig={loveConfig}
          onClose={() => setLoveModalOpen(false)}
          onSave={handleSaveLoveConfig}
        />
      )}

      {qrModalOpen && (
        <QrShareModal
          loveConfig={loveConfig}
          onClose={() => setQrModalOpen(false)}
        />
      )}

      {replyModalOpen && (
        <ReplyLetterModal
          initialReply={replyNote}
          onClose={() => setReplyModalOpen(false)}
          onSend={handleSaveReply}
          onClear={handleClearReply}
        />
      )}

      {toast && (
        <div className="toast-banner" role="status" aria-live="polite">
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
