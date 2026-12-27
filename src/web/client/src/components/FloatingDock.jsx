import { useState } from 'react';
import { ArrowUp, Heart, Images, MailOpen, Music, PenLine, Play, Plus, QrCode, Sparkles, VolumeX } from 'lucide-react';

// Glassmorphic floating Dock inspired by React Bits Dock
export default function FloatingDock({
  onlyFavorites,
  onToggleFavorites,
  favoriteCount,
  petalsEnabled,
  onTogglePetals,
  audioPlaying,
  onToggleAudio,
  onOpenSlideshow,
  onOpenUpload,
  onOpenLoveConfig,
  onOpenQr,
  onReplayEnvelope,
  hasImages,
  onScrollTo,
}) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const items = [
    {
      id: 'top',
      label: 'Đầu trang',
      icon: <ArrowUp size={16} />,
      onClick: () => onScrollTo('hero-top'),
    },
    {
      id: 'album',
      label: 'Album ảnh',
      icon: <Images size={16} />,
      onClick: () => onScrollTo('album-section'),
    },
    {
      id: 'favorites',
      label: `Yêu thích (${favoriteCount})`,
      icon: <Heart size={16} fill={onlyFavorites ? 'currentColor' : 'none'} />,
      active: onlyFavorites,
      badge: favoriteCount > 0 ? favoriteCount : null,
      onClick: onToggleFavorites,
    },
    {
      id: 'slideshow',
      label: 'Slideshow',
      icon: <Play size={16} />,
      disabled: !hasImages,
      onClick: onOpenSlideshow,
    },
    {
      id: 'envelope',
      label: 'Mở lại thư bí mật',
      icon: <MailOpen size={16} />,
      onClick: onReplayEnvelope,
    },
    {
      id: 'qr',
      label: 'Mã QR',
      icon: <QrCode size={16} />,
      onClick: onOpenQr,
    },
    {
      id: 'edit-note',
      label: 'Sửa bức thư',
      icon: <PenLine size={16} />,
      onClick: onOpenLoveConfig,
    },
    {
      id: 'petals',
      label: petalsEnabled ? 'Tắt hiệu ứng trôi' : 'Bật hiệu ứng trôi',
      icon: <Sparkles size={16} />,
      active: petalsEnabled,
      onClick: onTogglePetals,
    },
    {
      id: 'audio',
      label: audioPlaying ? 'Tắt nhạc nhẹ' : 'Bật nhạc nhẹ',
      icon: audioPlaying ? <Music size={16} /> : <VolumeX size={16} />,
      active: audioPlaying,
      onClick: onToggleAudio,
    },
    {
      id: 'upload',
      label: 'Thêm ảnh',
      icon: <Plus size={16} />,
      primary: true,
      onClick: onOpenUpload,
    },
  ];

  const getScale = (idx) => {
    if (hoveredIdx === null) return 1;
    const dist = Math.abs(hoveredIdx - idx);
    if (dist === 0) return 1.24;
    if (dist === 1) return 1.1;
    return 1;
  };

  return (
    <nav className="floating-dock-wrap" aria-label="Thanh điều hướng nhanh">
      <div
        className="floating-dock"
        onMouseLeave={() => setHoveredIdx(null)}
      >
        {items.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            className={`dock-item ${item.active ? 'active' : ''} ${item.primary ? 'primary' : ''}`}
            style={{ transform: `scale(${getScale(idx)}) translateY(${hoveredIdx === idx ? -4 : 0}px)` }}
            onMouseEnter={() => setHoveredIdx(idx)}
            onClick={item.onClick}
            disabled={item.disabled}
            title={item.label}
            aria-label={item.label}
          >
            {item.icon}
            {item.badge !== null && item.badge !== undefined && (
              <span className="dock-badge">{item.badge}</span>
            )}
            <span className="dock-tooltip">{item.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
