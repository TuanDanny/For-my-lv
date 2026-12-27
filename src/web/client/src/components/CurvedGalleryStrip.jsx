import { useEffect, useMemo, useRef, useState } from 'react';
import { Heart } from 'lucide-react';

// Continuous 3D perspective curved photo stream (React Bits CircularGallery inspired)
export default function CurvedGalleryStrip({ items, onOpenItem }) {
  const trackRef = useRef(null);
  const offsetRef = useRef(0);
  const pausedRef = useRef(false);
  const dragRef = useRef({ active: false, startX: 0, startOffset: 0, moved: false });
  const [cardWidths, setCardWidths] = useState({ card: 230, gap: 24 });

  const source = useMemo(() => (items.length > 0 ? items.slice(0, 14) : []), [items]);

  const loopItems = useMemo(() => {
    if (!source.length) return [];
    const minCards = 14;
    const repeats = Math.max(2, Math.ceil(minCards / source.length));
    const list = [];
    for (let r = 0; r < repeats; r++) {
      list.push(...source);
    }
    return list;
  }, [source]);

  useEffect(() => {
    const updateSizes = () => {
      if (window.innerWidth <= 640) {
        setCardWidths({ card: 168, gap: 16 });
      } else {
        setCardWidths({ card: 232, gap: 24 });
      }
    };
    updateSizes();
    window.addEventListener('resize', updateSizes);
    return () => window.removeEventListener('resize', updateSizes);
  }, []);

  useEffect(() => {
    if (!loopItems.length) return;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const stepSize = cardWidths.card + cardWidths.gap;
    const totalSpan = loopItems.length * stepSize;
    let animId = 0;

    const tick = () => {
      const el = trackRef.current;
      if (el) {
        if (!pausedRef.current && !dragRef.current.active && !prefersReduced) {
          offsetRef.current += 0.62;
        }
        offsetRef.current = ((offsetRef.current % totalSpan) + totalSpan) % totalSpan;

        const vw = el.parentElement?.clientWidth || window.innerWidth;
        const center = vw / 2;
        const children = el.children;

        for (let i = 0; i < children.length; i++) {
          const child = children[i];
          let x = (i * stepSize - offsetRef.current) % totalSpan;
          if (x < -stepSize) x += totalSpan;
          if (x > totalSpan - stepSize) x -= totalSpan;

          const cardCenter = x + cardWidths.card / 2;
          const distNorm = Math.max(-1.4, Math.min(1.4, (cardCenter - center) / Math.max(center, 220)));

          // 3D curved perspective arc: center lifts forward, edges curve smoothly into depth
          const arcY = Math.pow(distNorm, 2) * 32;
          const rotateY = distNorm * -20;
          const rotateZ = distNorm * 4.5;
          const translateZ = (1 - Math.min(1.2, Math.abs(distNorm))) * 55;
          const scale = 1 - Math.min(0.14, Math.abs(distNorm) * 0.08);

          child.style.transform = `perspective(1050px) translate3d(${x}px, ${arcY}px, ${translateZ}px) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg) scale(${scale})`;
          child.style.opacity = x > vw + 50 || x < -cardWidths.card - 50 ? '0' : '1';
          child.style.zIndex = String(Math.round((1.5 - Math.abs(distNorm)) * 20));
        }
      }
      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [loopItems.length, cardWidths]);

  if (!source.length) return null;

  const handlePointerDown = (e) => {
    dragRef.current = {
      active: true,
      startX: e.clientX ?? e.touches?.[0]?.clientX ?? 0,
      startOffset: offsetRef.current,
      moved: false,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return;
    const currentX = e.clientX ?? e.touches?.[0]?.clientX ?? dragRef.current.startX;
    const dx = currentX - dragRef.current.startX;
    if (Math.abs(dx) > 5) dragRef.current.moved = true;
    offsetRef.current = dragRef.current.startOffset - dx;
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  return (
    <section id="curved-gallery" className="curved-section" aria-label="Vài chiếc mèo dễ thương">
      <div className="section-divider-head">
        <span className="section-divider-line" aria-hidden="true" />
        <h2 className="section-divider-title">Vài chiếc mèo dễ thương</h2>
        <span className="section-divider-line" aria-hidden="true" />
      </div>

      <div
        className="curved-viewport"
        onMouseEnter={() => { pausedRef.current = true; }}
        onMouseLeave={() => {
          pausedRef.current = false;
          handlePointerUp();
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <div ref={trackRef} className="curved-track">
          {loopItems.map((item, idx) => (
            <button
              key={`${item.id}-${idx}`}
              type="button"
              className="curved-card"
              style={{ width: `${cardWidths.card}px` }}
              onClick={() => {
                if (!dragRef.current.moved) onOpenItem(item);
              }}
              aria-label={`Mở ${item.title}`}
            >
              <div className="curved-card-img-wrap">
                <img src={item.url} alt={item.title} draggable="false" />
                {item.favorite && (
                  <span className="curved-fav-badge" aria-hidden="true">
                    <Heart size={12} fill="currentColor" />
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
