import { useEffect, useRef, useState } from 'react';
import { Copy, Download, Heart, Maximize2 } from 'lucide-react';

export default function MemeCard({
  item,
  index = 0,
  onOpen,
  onToggleFavorite,
  onCopy,
}) {
  const cardRef = useRef(null);
  const [inView, setInView] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handlePointerMove = (e) => {
    if (e.pointerType === 'touch') return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 11;
    const rx = (0.5 - py) * 11;
    setTilt({ rx, ry, gx: px * 100, gy: py * 100, active: true });
  };

  const resetTilt = () => {
    setTilt((prev) => (prev.active ? { rx: 0, ry: 0, gx: 50, gy: 50, active: false } : prev));
  };

  const hasCustomNote = Boolean(item.rawTitle || item.caption);

  return (
    <article
      ref={cardRef}
      className={`meme-card ${inView ? 'is-revealed' : ''}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      style={{
        transitionDelay: inView && !tilt.active ? `${Math.min(index % 4, 3) * 65}ms` : '0ms',
        transform: tilt.active
          ? `perspective(880px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(-6px) scale(1.015)`
          : undefined,
      }}
    >
      {tilt.active && (
        <div
          className="tilt-glare"
          aria-hidden="true"
          style={{
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.52), rgba(125,211,252,0.22) 45%, transparent 72%)`,
          }}
        />
      )}

      <div
        className="meme-media-wrap"
        onClick={() => onOpen(item)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpen(item);
          }
        }}
        aria-label={`Xem ${item.title}`}
      >
        <img
          src={item.url}
          alt={item.title}
          className="meme-img"
          loading="lazy"
        />

        {item.favorite && (
          <span className="card-fav-corner" aria-hidden="true">
            <Heart size={13} fill="currentColor" />
          </span>
        )}

        <div className="meme-hover-overlay">
          <div className="meme-top-badges">
            {item.folder ? (
              <span className="folder-tag">{item.folder}</span>
            ) : (
              <span />
            )}

            <button
              type="button"
              className={`fav-float-btn ${item.favorite ? 'is-fav' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite(item);
              }}
              title={item.favorite ? 'Bỏ yêu thích' : 'Thả tim'}
              aria-label="Thả tim ảnh"
            >
              <Heart size={15} fill={item.favorite ? 'currentColor' : 'none'} />
            </button>
          </div>

          <div className="meme-bottom-actions">
            <button
              type="button"
              className="mini-action-btn"
              onClick={(e) => {
                e.stopPropagation();
                onCopy(item);
              }}
              title="Copy ảnh"
              aria-label="Copy ảnh"
            >
              <Copy size={14} />
            </button>

            <a
              href={item.url}
              download={item.filename}
              className="mini-action-btn"
              onClick={(e) => e.stopPropagation()}
              title="Tải về"
              aria-label="Tải về"
            >
              <Download size={14} />
            </a>

            <button
              type="button"
              className="mini-action-btn"
              onClick={(e) => {
                e.stopPropagation();
                onOpen(item);
              }}
              title="Phóng to & ghi chú"
              aria-label="Mở chi tiết ảnh"
            >
              <Maximize2 size={14} />
            </button>
          </div>
        </div>
      </div>

      {hasCustomNote && (
        <div className="meme-body">
          <div className="meme-text-col">
            {item.rawTitle && <h2 className="meme-title">{item.rawTitle}</h2>}
            {item.caption && <p className="meme-caption">{item.caption}</p>}
          </div>
        </div>
      )}

      {/* Compact touch action bar for iPhone */}
      <div className="meme-touch-bar">
        <button
          type="button"
          className={`touch-chip-btn ${item.favorite ? 'is-fav' : ''}`}
          onClick={() => onToggleFavorite(item)}
          aria-label="Thả tim"
        >
          <Heart size={14} fill={item.favorite ? 'currentColor' : 'none'} />
        </button>
        <button
          type="button"
          className="touch-chip-btn"
          onClick={() => onCopy(item)}
          aria-label="Copy ảnh"
        >
          <Copy size={14} />
        </button>
        <a
          href={item.url}
          download={item.filename}
          className="touch-chip-btn"
          aria-label="Tải về"
        >
          <Download size={14} />
        </a>
      </div>
    </article>
  );
}
