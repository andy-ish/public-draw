import { useLayoutEffect, useRef, useState } from "react";

// Discard the incomplete interval so every index has the same probability.
export function randomIndex(length: number) {
  const range = 2 ** 32;
  const limit = range - (range % length);
  const sample = new Uint32Array(1);
  do {
    crypto.getRandomValues(sample);
  } while (sample[0] >= limit);
  return sample[0] % length;
}

type Offset = { x: number; y: number; angle: number; layer: number };
type Placement = Origin & { layer: number };

function arrange(offsets: Offset[], width: number, height: number) {
  const count = offsets.length;
  let rows = 1;
  let size = 0;
  // Leave space for rotated corners at the outside, but overlap within the spread.
  for (let columns = 1; columns <= count; columns++) {
    const lines = Math.ceil(count / columns);
    const candidate = Math.min(
      width / (1.68 + (columns - 1) * 1.06),
      height / (1.86 + (lines - 1)),
    );
    if (candidate > size) {
      size = candidate;
      rows = lines;
    }
  }

  // When a card is only a few pixels wide, allow an extra pixel for hit testing.
  const cardWidth = Math.min(280, size < 24 ? size * 0.9 : size);
  const stepY = (height - 1.86 * cardWidth) / Math.max(1, rows - 1);
  const cards: Placement[] = [];
  for (let row = 0; row < rows; row++) {
    const start = Math.round((row * count) / rows);
    const end = Math.round(((row + 1) * count) / rows);
    const columns = end - start;
    const stepX = (width - 1.68 * cardWidth) / Math.max(1, columns - 1);
    for (let col = 0; col < columns; col++) {
      cards.push({
        x: width / 2 + (col - (columns - 1) / 2) * stepX,
        y: height / 2 + (row - (rows - 1) / 2) * stepY,
        angle: offsets[cards.length].angle,
        layer: offsets[cards.length].layer,
        width: cardWidth,
      });
    }
  }

  // A 5:7 card's corners lie 0.86 widths from its center. Protect each
  // center as a click target, even when the cards above it overlap its edges.
  const clearance = Math.max(cardWidth * 0.92, cardWidth * 0.86 + 1.8);
  function jitter(center: number, shift: number, span: number, margin: number) {
    return Math.min(span - margin, Math.max(margin, center + shift * cardWidth));
  }

  cards.forEach((card, i) => {
    const x = jitter(card.x, offsets[i].x, width, 0.84 * cardWidth);
    const y = jitter(card.y, offsets[i].y, height, 0.9 * cardWidth);
    const crowded = cards.some((other) =>
      other !== card && (other.x - x) ** 2 + (other.y - y) ** 2 < clearance ** 2
    );
    if (!crowded) {
      card.x = x;
      card.y = y;
    }
  });
  return cards;
}

export function Spade() {
  return (
    <svg viewBox="0 0 64 68" fill="currentColor" aria-hidden="true">
      <path d="M32 1C24 14 2 23 2 39c0 14 16 21 28 10-1 7-4 12-10 16h24c-6-4-9-9-10-16 12 11 28 4 28-10C62 23 40 14 32 1Z" />
    </svg>
  );
}

export function CardBack() {
  return (
    <span className="back" aria-hidden="true">
      <span className="frame">
        <Spade />
      </span>
    </span>
  );
}

export type Origin = {
  x: number;
  y: number;
  angle: number;
  width: number;
};

type DeckProps = {
  count: number;
  taken: Set<number>;
  onPick: (index: number, origin: Origin) => void;
};

export function Deck({ count, taken, onPick }: DeckProps) {
  const area = useRef<HTMLDivElement>(null);
  const [cards, setCards] = useState<Placement[]>([]);

  useLayoutEffect(() => {
    // The spread has no draw numbers. Reuse the same offsets on resize.
    const offsets = Array.from({ length: count }, () => ({
      x: (Math.random() - 0.5) * 0.7,
      y: (Math.random() - 0.5) * 0.6,
      angle: (Math.random() - 0.5) * 72,
      layer: Math.floor(Math.random() * count),
    }));
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (!width || !height) return;
      setCards(arrange(offsets, width, height));
    });
    observer.observe(area.current!);
    return () => observer.disconnect();
  }, [count]);

  return (
    <section ref={area} className="deck" aria-label="牌桌">
      {cards.map(({ x, y, width, angle, layer }, index) => {
        if (taken.has(index)) return null;
        return (
          <button
            className="slot"
            aria-label={`抽取第 ${index + 1} 张牌`}
            key={index}
            style={{
              width,
              left: x,
              top: y,
              zIndex: layer,
              transform: `translate(-50%, -50%) rotate(${angle}deg)`,
            }}
            onClick={(event) => {
              // Include any in-progress hover lift in the first animation frame.
              const rect = event.currentTarget.firstElementChild!.getBoundingClientRect();
              onPick(index, {
                x: rect.left + rect.width / 2,
                y: rect.top + rect.height / 2,
                width,
                angle,
              });
            }}
          >
            <CardBack />
          </button>
        );
      })}
    </section>
  );
}
