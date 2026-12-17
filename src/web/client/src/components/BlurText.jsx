import { useEffect, useRef, useState } from 'react';

// Word-by-word blur-to-sharp reveal inspired by React Bits BlurText / SplitText
export default function BlurText({
  text,
  emWord = '',
  delayMs = 75,
  className = '',
  as: Tag = 'h1',
  triggerOnScroll = false,
}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(!triggerOnScroll);

  useEffect(() => {
    if (!triggerOnScroll) {
      const id = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(id);
    }

    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [triggerOnScroll]);

  const words = text.split(' ');

  return (
    <Tag ref={ref} className={`blur-text ${visible ? 'is-visible' : ''} ${className}`}>
      {words.map((word, idx) => {
        const clean = word.replace(/[.,!?…]/g, '').toLowerCase();
        const isEm = emWord && emWord.toLowerCase().split(' ').includes(clean);
        return (
          <span key={`${word}-${idx}`}>
            <span
              className="blur-word"
              style={{ transitionDelay: `${idx * delayMs}ms` }}
            >
              {isEm ? <em>{word}</em> : word}
            </span>
            {idx < words.length - 1 ? ' ' : ''}
          </span>
        );
      })}
    </Tag>
  );
}
