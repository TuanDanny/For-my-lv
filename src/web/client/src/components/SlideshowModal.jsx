import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Music, Pause, Play, VolumeX, X } from 'lucide-react';

export default function SlideshowModal({
  items,
  startIndex = 0,
  onClose,
  audioPlaying,
  onToggleAudio,
}) {
  const [index, setIndex] = useState(startIndex);
  const [playing, setPlaying] = useState(true);
  const [intervalSec, setIntervalSec] = useState(4.5);
  const [touchStartX, setTouchStartX] = useState(null);

  const safeIndex = items.length ? index % items.length : 0;
  const current = items[safeIndex];

  useEffect(() => {
    if (!playing || items.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((i) => (i + 1) % items.length);
    }, intervalSec * 1000);
    return () => clearInterval(timer);
  }, [playing, intervalSec, items.length]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === ' ') {
        e.preventDefault();
        setPlaying((p) => !p);
      }
      if (e.key === 'ArrowRight') setIndex((i) => (i + 1) % items.length);
      if (e.key === 'ArrowLeft') setIndex((i) => (i - 1 + items.length) % items.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, items.length]);

  if (!current) return null;

  return (
    <div className="slideshow-backdrop" role="dialog" aria-modal="true" aria-label="Slideshow thư giãn">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="hero-eyebrow" style={{ margin: 0 }}>
          <span>Chế độ thư giãn • {safeIndex + 1} / {items.length}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button
            type="button"
            className={`pill-btn ${audioPlaying ? 'active' : ''}`}
            onClick={onToggleAudio}
          >
            {audioPlaying ? <Music size={15} /> : <VolumeX size={15} />}
            <span>{audioPlaying ? 'Đang phát nhạc sóng dịu' : 'Bật nhạc nhẹ'}</span>
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Thoát slideshow"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      <div
        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1.15rem', flex: 1 }}
        onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
        onTouchEnd={(e) => {
          if (touchStartX === null) return;
          const endX = e.changedTouches[0]?.clientX ?? touchStartX;
          const diff = endX - touchStartX;
          setTouchStartX(null);
          if (diff > 55) setIndex((i) => (i - 1 + items.length) % items.length);
          if (diff < -55) setIndex((i) => (i + 1) % items.length);
        }}
      >
        <img
          key={current.id}
          src={current.url}
          alt={current.title}
          className="slideshow-img"
        />

        <div style={{ textAlign: 'center', maxWidth: '620px' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', margin: 0 }}>
            {current.title}
          </h2>
          {current.caption && (
            <p style={{ margin: '0.35rem 0 0', color: 'var(--plum-muted)', fontStyle: 'italic' }}>
              {current.caption}
            </p>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
        <button
          type="button"
          className="icon-btn"
          onClick={() => setIndex((i) => (i - 1 + items.length) % items.length)}
          aria-label="Ảnh trước"
        >
          <ChevronLeft size={18} />
        </button>

        <button
          type="button"
          className="pill-btn primary"
          onClick={() => setPlaying((p) => !p)}
        >
          {playing ? <Pause size={15} /> : <Play size={15} />}
          <span>{playing ? 'Tạm dừng' : 'Tiếp tục'}</span>
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={() => setIndex((i) => (i + 1) % items.length)}
          aria-label="Ảnh tiếp"
        >
          <ChevronRight size={18} />
        </button>

        <select
          className="sort-select"
          value={intervalSec}
          onChange={(e) => setIntervalSec(Number(e.target.value))}
          aria-label="Tốc độ chuyển ảnh"
        >
          <option value={3}>Nhẹ nhàng (3s)</option>
          <option value={4.5}>Thơ mộng (4.5s)</option>
          <option value={7}>Chậm rãi (7s)</option>
        </select>
      </div>
    </div>
  );
}
