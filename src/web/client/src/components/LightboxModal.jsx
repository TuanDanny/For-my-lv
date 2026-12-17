import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Copy, Download, Heart, Save, X } from 'lucide-react';

function formatBytes(bytes) {
  if (!bytes) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function LightboxModal({
  item,
  onClose,
  onPrev,
  onNext,
  hasPrev,
  hasNext,
  onToggleFavorite,
  onCopy,
  onSaveMeta,
}) {
  const [title, setTitle] = useState(item?.title || '');
  const [caption, setCaption] = useState(item?.caption || '');
  const [saving, setSaving] = useState(false);
  const [touchStartX, setTouchStartX] = useState(null);

  useEffect(() => {
    setTitle(item?.title || '');
    setCaption(item?.caption || '');
  }, [item]);

  useEffect(() => {
    const onKey = (e) => {
      const tag = document.activeElement?.tagName;
      const isEditing = tag === 'INPUT' || tag === 'TEXTAREA';
      if (e.key === 'Escape') onClose();
      if (!isEditing && e.key === 'ArrowLeft' && hasPrev) onPrev();
      if (!isEditing && e.key === 'ArrowRight' && hasNext) onNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, onPrev, onNext, hasPrev, hasNext]);

  if (!item) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveMeta(item.id, { title, caption });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      onClick={onClose}
    >
      <div className="lightbox-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Đóng"
        >
          <X size={18} />
        </button>

        <div
          className="lightbox-stage"
          onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
          onTouchEnd={(e) => {
            if (touchStartX === null) return;
            const endX = e.changedTouches[0]?.clientX ?? touchStartX;
            const diff = endX - touchStartX;
            setTouchStartX(null);
            if (diff > 55 && hasPrev) onPrev();
            if (diff < -55 && hasNext) onNext();
          }}
        >
          {hasPrev && (
            <button
              type="button"
              className="nav-arrow prev"
              onClick={onPrev}
              aria-label="Ảnh trước"
            >
              <ChevronLeft size={20} />
            </button>
          )}

          <img src={item.url} alt={item.title} />

          {hasNext && (
            <button
              type="button"
              className="nav-arrow next"
              onClick={onNext}
              aria-label="Ảnh tiếp theo"
            >
              <ChevronRight size={20} />
            </button>
          )}
        </div>

        <aside className="lightbox-sidebar">
          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.75rem' }}>
              <span className="folder-tag">
                {item.folder ? `📁 ${item.folder}` : '📁 Thư mục chính'}
              </span>
              <span className="folder-tag">
                {item.ext} • {formatBytes(item.size)}
              </span>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div>
                <label className="field-label" htmlFor="meme-title-input">
                  Tiêu đề thơ mộng
                </label>
                <input
                  id="meme-title-input"
                  className="dream-input"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Đặt tên cho chiếc meme này..."
                />
              </div>

              <div>
                <label className="field-label" htmlFor="meme-caption-input">
                  Ghi chú / Tâm trạng
                </label>
                <textarea
                  id="meme-caption-input"
                  className="dream-textarea"
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Viết vài dòng nhẹ nhàng cho khoảnh khắc này..."
                />
              </div>

              <button
                type="submit"
                className="pill-btn primary"
                disabled={saving}
                style={{ justifyContent: 'center', padding: '0.62rem 1rem' }}
              >
                <Save size={15} />
                <span>{saving ? 'Đang lưu...' : 'Lưu tiêu đề & ghi chú'}</span>
              </button>
            </form>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', borderTop: '1px solid var(--rose-petal)', paddingTop: '1rem' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--plum-muted)', wordBreak: 'break-all' }}>
              File gốc: <strong>{item.filename}</strong>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              <button
                type="button"
                className={`pill-btn ${item.favorite ? 'active' : ''}`}
                onClick={() => onToggleFavorite(item)}
                style={{ flex: 1, justifyContent: 'center' }}
              >
                <Heart size={15} fill={item.favorite ? 'currentColor' : 'none'} />
                <span>{item.favorite ? 'Đã thích' : 'Thả tim'}</span>
              </button>

              <button
                type="button"
                className="pill-btn"
                onClick={() => onCopy(item)}
                style={{ flex: 1, justifyContent: 'center' }}
              >
                <Copy size={15} />
                <span>Copy ảnh</span>
              </button>

              <a
                href={item.url}
                download={item.filename}
                className="pill-btn"
                style={{ flex: 1, justifyContent: 'center', textDecoration: 'none' }}
              >
                <Download size={15} />
                <span>Tải về</span>
              </a>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
