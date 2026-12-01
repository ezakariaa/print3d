import { Children, isValidElement, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

interface ProductCarouselProps {
  /** Accessible name of the carousel, e.g. "Modèles à personnaliser". */
  label: string;
  children: ReactNode;
}

/**
 * One horizontal row of cards that scrolls with the arrows, a swipe or the trackpad.
 * Each card snaps into place; the arrows hide when everything already fits.
 */
export function ProductCarousel({ label, children }: ProductCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const items = Children.toArray(children);

  const update = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    // The rounding margin avoids a stuck arrow when the browser scrolls to a fractional pixel.
    setCanPrev(track.scrollLeft > 2);
    setCanNext(track.scrollLeft + track.clientWidth < track.scrollWidth - 2);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;
    update();
    track.addEventListener('scroll', update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(track);
    return () => {
      track.removeEventListener('scroll', update);
      observer.disconnect();
    };
  }, [update, items.length]);

  const scrollByPage = (direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollBy({ left: direction * track.clientWidth * 0.9, behavior: reduce ? 'auto' : 'smooth' });
  };

  const hasArrows = canPrev || canNext;

  return (
    <div className={`product-carousel${hasArrows ? ' has-arrows' : ''}`} role="region" aria-roledescription="carrousel" aria-label={label}>
      <button
        type="button"
        className="product-carousel-arrow is-prev"
        aria-label="Modèles précédents"
        disabled={!canPrev}
        hidden={!hasArrows}
        onClick={() => scrollByPage(-1)}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m15 6-6 6 6 6" />
        </svg>
      </button>
      <div className="product-carousel-track" ref={trackRef}>
        {items.map((child, index) => (
          <div className="product-carousel-item" key={isValidElement(child) && child.key != null ? child.key : index}>{child}</div>
        ))}
      </div>
      <button
        type="button"
        className="product-carousel-arrow is-next"
        aria-label="Modèles suivants"
        disabled={!canNext}
        hidden={!hasArrows}
        onClick={() => scrollByPage(1)}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m9 6 6 6-6 6" />
        </svg>
      </button>
    </div>
  );
}
