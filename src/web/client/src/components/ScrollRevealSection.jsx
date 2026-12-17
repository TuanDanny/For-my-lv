import { useEffect, useRef, useState } from 'react';

const FALLBACK_QUOTE =
  'Giữa bầu trời xanh biếc và những tán lá dịu êm, chỉ mong mỗi ngày của người thương đều nhẹ nhàng và nhiều tiếng cười như thế này.';

// 3D scroll-linked quote reveal + floating 3D parallax photo cards
export default function ScrollRevealSection({ items, quote, onOpenItem }) {
  const sectionRef = useRef(null);
  const [progress, setProgress] = useState(0);

  const words = (quote || FALLBACK_QUOTE).split(' ');

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const raw = (vh * 0.9 - rect.top) / (rect.height + vh * 0.4);
      setProgress(Math.max(0, Math.min(1, raw)));
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const floatItems = items.slice(0, 4);
  const delta = progress - 0.5;

  return (
    <section ref={sectionRef} className="story-chapter" aria-label="Khoảnh khắc 3D khi cuộn">
      <div className="story-inner">
        <div className="story-float-stack left">
          {floatItems[0] && (
            <button
              type="button"
              className="story-float-card"
              style={{
                transform: `perspective(950px) translate3d(0, ${-delta * 75}px, ${25 - Math.abs(delta) * 20}px) rotateX(${delta * 18}deg) rotateY(${16 - progress * 14}deg) rotateZ(${-7 + progress * 6}deg)`,
              }}
              onClick={() => onOpenItem(floatItems[0])}
              aria-label={`Xem ${floatItems[0].title}`}
            >
              <img src={floatItems[0].url} alt={floatItems[0].title} />
            </button>
          )}
          {floatItems[2] && (
            <button
              type="button"
              className="story-float-card secondary"
              style={{
                transform: `perspective(950px) translate3d(18px, ${delta * 55}px, 10px) rotateX(${-delta * 14}deg) rotateY(${12 - progress * 10}deg) rotateZ(${5 - progress * 6}deg)`,
              }}
              onClick={() => onOpenItem(floatItems[2])}
              aria-label={`Xem ${floatItems[2].title}`}
            >
              <img src={floatItems[2].url} alt={floatItems[2].title} />
            </button>
          )}
        </div>

        <div className="story-copy-wrap">
          <p className="scroll-reveal-quote">
            {words.map((word, idx) => {
              const threshold = idx / words.length;
              const wordAlpha = Math.max(0.16, Math.min(1, (progress * 1.4 - threshold * 0.72) * 3.4));
              return (
                <span
                  key={`${word}-${idx}`}
                  className="reveal-word"
                  style={{ opacity: wordAlpha }}
                >
                  {word}{' '}
                </span>
              );
            })}
          </p>
        </div>

        <div className="story-float-stack right">
          {floatItems[1] && (
            <button
              type="button"
              className="story-float-card"
              style={{
                transform: `perspective(950px) translate3d(0, ${delta * 72}px, ${25 - Math.abs(delta) * 20}px) rotateX(${-delta * 18}deg) rotateY(${-16 + progress * 14}deg) rotateZ(${7 - progress * 6}deg)`,
              }}
              onClick={() => onOpenItem(floatItems[1])}
              aria-label={`Xem ${floatItems[1].title}`}
            >
              <img src={floatItems[1].url} alt={floatItems[1].title} />
            </button>
          )}
          {floatItems[3] && (
            <button
              type="button"
              className="story-float-card secondary"
              style={{
                transform: `perspective(950px) translate3d(-18px, ${-delta * 52}px, 10px) rotateX(${delta * 14}deg) rotateY(${-12 + progress * 10}deg) rotateZ(${-5 + progress * 6}deg)`,
              }}
              onClick={() => onOpenItem(floatItems[3])}
              aria-label={`Xem ${floatItems[3].title}`}
            >
              <img src={floatItems[3].url} alt={floatItems[3].title} />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
