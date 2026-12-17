import { useEffect, useState } from 'react';
import MemeCard from './MemeCard';

function getColumnCount(width) {
  if (width >= 1220) return 4;
  if (width >= 880) return 3;
  if (width >= 350) return 2;
  return 1;
}

export default function MasonryGrid({ items, onOpen, onToggleFavorite, onCopy }) {
  const [cols, setCols] = useState(() =>
    typeof window !== 'undefined' ? getColumnCount(window.innerWidth) : 4
  );

  useEffect(() => {
    const onResize = () => setCols(getColumnCount(window.innerWidth));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const columns = Array.from({ length: cols }, () => []);
  items.forEach((item, index) => {
    columns[index % cols].push({ item, index });
  });

  return (
    <div className="masonry-grid">
      {columns.map((colEntries, colIndex) => (
        <div key={colIndex} className="masonry-col">
          {colEntries.map(({ item, index }) => (
            <MemeCard
              key={item.id}
              item={item}
              index={index}
              onOpen={onOpen}
              onToggleFavorite={onToggleFavorite}
              onCopy={onCopy}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
