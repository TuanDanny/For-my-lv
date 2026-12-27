import { Heart, Music, PenLine, Play, Plus, QrCode, Search, Sparkles, VolumeX, X } from 'lucide-react';

export default function Header({
  searchQuery,
  onSearchChange,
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
  hasImages,
}) {
  return (
    <header className="topbar-wrap">
      <div className="topbar">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 10V5l4 3h6l4-3v5a7 7 0 0 1-14 0Z" />
              <circle cx="9.5" cy="12" r="0.8" fill="currentColor" />
              <circle cx="14.5" cy="12" r="0.8" fill="currentColor" />
              <path d="M11 14.2c.6.6 1.4.6 2 0" />
            </svg>
          </div>
          <div className="brand-text">
            <span className="brand-name">Neko Biển</span>
          </div>
        </div>

        <div className="search-box">
          <Search size={15} />
          <input
            type="text"
            className="search-input"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm ảnh..."
            aria-label="Tìm kiếm ảnh"
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear"
              onClick={() => onSearchChange('')}
              aria-label="Xóa tìm kiếm"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="topbar-actions">
          <button
            type="button"
            className={`pill-btn ${onlyFavorites ? 'active' : ''}`}
            onClick={onToggleFavorites}
            title="Yêu thích"
          >
            <Heart size={15} fill={onlyFavorites ? 'currentColor' : 'none'} />
            <span>{favoriteCount}</span>
          </button>

          <button
            type="button"
            className="icon-btn mobile-hide-btn"
            onClick={onOpenSlideshow}
            disabled={!hasImages}
            title="Slideshow"
            aria-label="Phát Slideshow"
          >
            <Play size={15} />
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={onOpenQr}
            title="Mã QR & Thiệp khung ảnh"
            aria-label="Mã QR truy cập nhanh"
          >
            <QrCode size={15} />
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={onOpenLoveConfig}
            title="Sửa lời nhắn bí mật"
            aria-label="Sửa lời nhắn bí mật"
          >
            <PenLine size={15} />
          </button>

          <button
            type="button"
            className={`icon-btn mobile-hide-btn ${petalsEnabled ? 'active' : ''}`}
            onClick={onTogglePetals}
            title={petalsEnabled ? 'Tắt hiệu ứng trôi' : 'Bật hiệu ứng trôi'}
            aria-label="Bật tắt hiệu ứng trôi"
          >
            <Sparkles size={16} />
          </button>

          <button
            type="button"
            className={`icon-btn mobile-hide-btn ${audioPlaying ? 'active' : ''}`}
            onClick={onToggleAudio}
            title={audioPlaying ? 'Tắt nhạc nhẹ' : 'Bật nhạc nhẹ'}
            aria-label="Bật tắt âm thanh"
          >
            {audioPlaying ? <Music size={16} /> : <VolumeX size={16} />}
          </button>

          <button
            type="button"
            className="pill-btn primary"
            onClick={onOpenUpload}
            title="Thêm ảnh"
          >
            <Plus size={16} />
            <span className="btn-label-hide">Thêm</span>
          </button>
        </div>
      </div>
    </header>
  );
}
