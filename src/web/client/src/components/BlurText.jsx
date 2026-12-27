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

  const lines = String(text || '').split('\n');
  const emNormalized = emWord.trim().toLowerCase();
  const emWordsSet = new Set(emNormalized ? emNormalized.split(/\s+/) : []);
  let wordCounter = 0;

  return (
    <Tag ref={ref} className={`blur-text ${visible ? 'is-visible' : ''} ${className}`}>
      {lines.map((line, lineIdx) => {
        const lineTrimmed = line.trim();
        const isWholeLineEm = Boolean(emNormalized) && lineTrimmed.toLowerCase() === emNormalized;
        const words = lineTrimmed ? lineTrimmed.split(/\s+/) : [];

        return (
          <span key={`line-${lineIdx}`} className="blur-line">
            {words.map((word, idx) => {
              const currentIndex = wordCounter++;
              const clean = word.replace(/[.,!?…]/g, '').toLowerCase();
              const isEm = isWholeLineEm || (emWordsSet.size > 0 && emWordsSet.has(clean));
              return (
                <span key={`${word}-${lineIdx}-${idx}`}>
                  <span
                    className="blur-word"
                    style={{ transitionDelay: `${currentIndex * delayMs}ms` }}
                  >
                    {isEm ? <em>{word}</em> : word}
                  </span>
                  {idx < words.length - 1 ? ' ' : ''}
                </span>
              );
            })}
          </span>
        );
      })}
    </Tag>
  );
}
