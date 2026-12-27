import { useEffect, useRef } from 'react';
import { Heart } from 'lucide-react';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

// 3 sequential Apple-style bidirectional scroll-zoom frames:
// Scrolls from tiny (~1px) -> full frame on scroll down, shrinks smoothly back on scroll up.
export default function SecretNotesSection({ loveConfig }) {
  const trackRefs = useRef([]);
  const cardRefs = useRef([]);

  const letterBody = (loveConfig?.letterBody || '').trim();
  const senderName = loveConfig?.senderName || '';

  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const updateFrames = () => {
      const vh = window.innerHeight || 800;

      for (let i = 0; i < 3; i++) {
        const track = trackRefs.current[i];
        const card = cardRefs.current[i];
        if (!track || !card) continue;

        if (prefersReduced) {
          card.style.transform = 'scale(1)';
          card.style.opacity = '1';
          continue;
        }

        const rect = track.getBoundingClientRect();
        // Enter across 0.62vh so you clearly see tiny (~1px) -> surge -> crisp full size
        const enterProgress = clamp01((vh * 0.96 - rect.top) / (vh * 0.62));
        const eased = Math.pow(enterProgress, 1.65);

        // Dramatic reverse exit as the track leaves the upper screen
        const exitProgress = clamp01((vh * 0.42 - rect.bottom) / (vh * 0.36));
        const exitEased = Math.pow(exitProgress, 1.4);

        let scale = 0.01 + eased * 0.99;
        let opacity = clamp01(enterProgress * 1.45);
        let blurPx = (1 - enterProgress) * 16;
        let translateY = (1 - eased) * 58;
        let rotateX = (1 - eased) * 20;

        if (exitProgress > 0) {
          scale = Math.max(0.55, 1 - exitEased * 0.38);
          opacity = Math.max(0, 1 - exitEased * 1.15);
          blurPx = exitEased * 10;
          translateY = -exitEased * 36;
          rotateX = -exitEased * 12;
        }

        card.style.transform = `perspective(1150px) translate3d(0, ${translateY.toFixed(1)}px, 0) rotateX(${rotateX.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        card.style.opacity = opacity.toFixed(3);
        card.style.filter = blurPx > 0.2 ? `blur(${blurPx.toFixed(1)}px)` : 'none';
      }
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateFrames);
    };

    updateFrames();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const frames = [
    {
      id: 'zoom-frame-1',
      className: 'zoom-frame-track',
      content: (
        <div className="zoom-frame-card greeting-card">
          <h2 className="zoom-greeting-title">
            Hé nhô chị <em>Thảo ^^</em>
          </h2>
        </div>
      ),
    },
    {
      id: 'zoom-frame-2',
      className: 'zoom-frame-track',
      content: (
        <div className="zoom-frame-card greeting-card">
          <h2 className="zoom-greeting-title">
            Em có đôi lời mún gửi gắm <em>dới chị</em>
          </h2>
        </div>
      ),
    },
    {
      id: 'zoom-frame-3',
      className: 'zoom-frame-track zoom-frame-track-letter',
      content: (
        <div className="zoom-frame-card letter-card">
          <div className="letter-card-head">
            <span className="letter-salutation">Dear chị Thảo,</span>
            <Heart size={18} className="letter-heart-icon" fill="currentColor" />
          </div>

          {letterBody ? (
            <div className="letter-body-text">
              {letterBody.split(/\n+/).map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          ) : (
            <div className="letter-placeholder-lines" aria-label="Khoảng trống để viết thư 120–150 chữ">
              <p className="letter-placeholder-note">
                [Khoảng trống dành cho bức thư 120–150 chữ của bạn — bấm biểu tượng cây bút ở thanh Dock bên dưới hoặc sửa trường <code>letterBody</code> trong code để điền nội dung]
              </p>
              <div className="letter-line" />
              <div className="letter-line" />
              <div className="letter-line" />
              <div className="letter-line" />
              <div className="letter-line" />
              <div className="letter-line short" />
            </div>
          )}

          <div className="letter-sign">
            {senderName ? `— ${senderName}` : '— Ký tên'}
          </div>
        </div>
      ),
    },
  ];

  return (
    <section id="secret-notes" className="zoom-frames-section" aria-label="Lời nhắn dành cho chị Thảo">
      {frames.map((frame, idx) => (
        <div
          key={frame.id}
          id={frame.id}
          ref={(el) => { trackRefs.current[idx] = el; }}
          className={frame.className}
        >
          <div className="zoom-frame-sticky">
            <div
              ref={(el) => { cardRefs.current[idx] = el; }}
              className="zoom-frame-scale-wrap"
            >
              {frame.content}
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}
