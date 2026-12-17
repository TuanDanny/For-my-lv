import { useState } from 'react';
import { Gift, Heart, Sparkles } from 'lucide-react';

export default function LoveFinaleSection({ loveConfig }) {
  const [unlocked, setUnlocked] = useState(false);

  return (
    <section className="finale-section" aria-label="Quà bí mật cuối trang">
      {!unlocked ? (
        <div className="finale-locked-box">
          <div className="finale-pulse-ring">
            <Gift size={24} />
          </div>
          <h2 className="finale-heading">Còn một món quà bí mật cuối cùng</h2>
          <button
            type="button"
            className="pill-btn primary hero-cta-btn"
            onClick={() => setUnlocked(true)}
            style={{ marginTop: '0.85rem' }}
          >
            <Sparkles size={16} />
            <span>Mở quà</span>
          </button>
        </div>
      ) : (
        <div className="finale-revealed-box">
          <div className="finale-confetti" aria-hidden="true">
            {Array.from({ length: 14 }).map((_, idx) => (
              <span
                key={idx}
                className="confetti-dot"
                style={{
                  left: `${8 + (idx * 6.5) % 84}%`,
                  animationDelay: `${(idx % 5) * 90}ms`,
                }}
              />
            ))}
          </div>

          <div className="story-eyebrow">
            <Heart size={13} fill="currentColor" />
            <span>{loveConfig.recipientName.toUpperCase()}</span>
          </div>
          <h2 className="finale-revealed-title">{loveConfig.finaleTitle}</h2>
          <p className="finale-revealed-msg">{loveConfig.finaleMessage}</p>
          <div className="finale-signature">— {loveConfig.senderName} —</div>
        </div>
      )}
    </section>
  );
}
