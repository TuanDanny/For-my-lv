import { useState } from 'react';
import { ArrowUp, Heart, Images, MailOpen, Music, Play, Plus, Sparkles, VolumeX } from 'lucide-react';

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
  onReplayEnvelope,
  hasImages,
  onScrollTo,
}) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const items = [
    {
      id: 'top',
      label: 'Đầu trang',
      icon: <ArrowUp size={17} />,
      onClick: () => onScrollTo('hero-top'),
    },
    {
      id: 'album',
      label: 'Album ảnh',
      icon: <Images size={17} />,
      onClick: () => onScrollTo('album-section'),
    },
    {
      id: 'favorites',
      label: `Yêu thích (${favoriteCount})`,
      icon: <Heart size={17} fill={onlyFavorites ? 'currentColor' : 'none'} />,
      active: onlyFavorites,
      badge: favoriteCount > 0 ? favoriteCount : null,
      onClick: onToggleFavorites,
    },
    {
      id: 'slideshow',
      label: 'Slideshow',
      icon: <Play size={17} />,
      disabled: !hasImages,
      onClick: onOpenSlideshow,
    },
    {
      id: 'envelope',
      label: 'Mở lại thư bí mật',
      icon: <MailOpen size={17} />,
      onClick: onReplayEnvelope,
    },
    {
      id: 'petals',
      label: petalsEnabled ? 'Tắt lá & bọt sáng' : 'Bật lá & bọt sáng',
      icon: <Sparkles size={17} />,
      active: petalsEnabled,
      onClick: onTogglePetals,
    },
    {
      id: 'audio',
      label: audioPlaying ? 'Tắt nhạc nhẹ' : 'Bật nhạc nhẹ',
      icon: audioPlaying ? <Music size={17} /> : <VolumeX size={17} />,
      active: audioPlaying,
      onClick: onToggleAudio,
    },
    {
      id: 'upload',
      label: 'Thêm ảnh',
      icon: <Plus size={17} />,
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
