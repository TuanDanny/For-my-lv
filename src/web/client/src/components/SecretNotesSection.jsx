import { useState } from 'react';
import { Lock, Unlock } from 'lucide-react';

export default function SecretNotesSection({ cards = [] }) {
  const [flipped, setFlipped] = useState({});

  if (!cards.length) return null;

  const toggleCard = (idx) => {
    setFlipped((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <section id="secret-notes" className="secrets-section" aria-label="Thẻ bí mật">
      <div className="secrets-grid">
        {cards.map((card, idx) => {
          const isFlipped = Boolean(flipped[idx]);
          return (
            <button
              key={idx}
              type="button"
              className={`secret-flip-card ${isFlipped ? 'is-flipped' : ''}`}
              onClick={() => toggleCard(idx)}
              aria-pressed={isFlipped}
            >
              <div className="secret-flip-inner">
                <div className="secret-face secret-front">
                  <div className="secret-icon-ring">
                    <Lock size={18} />
                  </div>
                  <h3 className="secret-front-title">{card.front}</h3>
                </div>

                <div className="secret-face secret-back">
                  <div className="secret-icon-ring unlocked">
                    <Unlock size={16} />
                  </div>
                  <p className="secret-back-text">{card.back}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
