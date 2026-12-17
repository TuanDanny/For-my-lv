import { useState } from 'react';
import { Mail, Sparkles } from 'lucide-react';

export default function LoveEnvelopeIntro({ loveConfig, onOpen }) {
  const [opening, setOpening] = useState(false);

  const handleReveal = () => {
    if (opening) return;
    setOpening(true);
    window.setTimeout(() => {
      onOpen();
    }, 680);
  };

  return (
    <div
      className={`envelope-overlay ${opening ? 'is-opening' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Thư bí mật"
    >
      <div className="envelope-card">
        <button
          type="button"
          className={`wax-envelope ${opening ? 'open' : ''}`}
          onClick={handleReveal}
          aria-label="Mở phong thư bí mật"
        >
          <div className="env-flap" />
          <div className="env-letter">
            <span className="env-letter-line">Gửi {loveConfig.recipientName} ♡</span>
          </div>
          <div className="env-front" />
          <span className="env-seal">
            <Mail size={20} />
          </span>
        </button>

        <h1 className="envelope-title">
          Một góc nhỏ <em>bí mật</em> dành cho bạn
        </h1>

        <div className="envelope-actions">
          <button
            type="button"
            className="pill-btn primary hero-cta-btn"
            onClick={handleReveal}
          >
            <Sparkles size={15} />
            <span>Mở thư</span>
          </button>

          <button
            type="button"
            className="envelope-skip"
            onClick={onOpen}
          >
            Bỏ qua →
          </button>
        </div>
      </div>
    </div>
  );
}
