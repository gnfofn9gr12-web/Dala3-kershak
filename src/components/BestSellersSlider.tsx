import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Product } from '../types/restaurant';
import { computeCarouselScrollDelta } from '../utils/carousel';
import { ProductCard } from './ProductCard';

interface BestSellersSliderProps {
  products: Product[];
  onViewFullMenu: () => void;
}

export function BestSellersSlider({
  products,
  onViewFullMenu,
}: BestSellersSliderProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [visibleMap, setVisibleMap] = useState<Record<number, boolean>>(() => {
    const initial: Record<number, boolean> = {};
    for (let i = 0; i < Math.min(4, products.length); i += 1) {
      initial[i] = true;
    }
    return initial;
  });
  const [activeCardIndex, setActiveCardIndex] = useState(0);

  useEffect(() => {
    const root = trackRef.current;
    if (!root || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        setVisibleMap((prev) => {
          let changed = false;
          const next = { ...prev };
          for (const entry of entries) {
            const idx = Number((entry.target as HTMLElement).dataset.cardIndex);
            if (!Number.isNaN(idx)) {
              const isVisible = entry.intersectionRatio >= 0.45;
              if (next[idx] !== isVisible) {
                next[idx] = isVisible;
                changed = true;
              }
            }
          }
          return changed ? next : prev;
        });

        // Update active card indicator to the first strongly visible card
        const mostVisible = entries
          .filter((e) => e.intersectionRatio >= 0.55)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (mostVisible) {
          const idx = Number(
            (mostVisible.target as HTMLElement).dataset.cardIndex,
          );
          if (!Number.isNaN(idx)) {
            setActiveCardIndex(idx);
          }
        }
      },
      {
        root,
        threshold: [0.15, 0.45, 0.55, 0.85],
      },
    );

    itemRefs.current.forEach((node) => {
      if (node) observer.observe(node);
    });

    return () => observer.disconnect();
  }, [products]);

  const scrollStep = useCallback((direction: 'next' | 'prev') => {
    const track = trackRef.current;
    if (!track) return;
    const firstCard = itemRefs.current[0];
    const cardStride = firstCard
      ? firstCard.getBoundingClientRect().width + 20
      : 300;
    const isRtl =
      window.getComputedStyle(track).direction === 'rtl' ||
      document.documentElement.dir === 'rtl';
    const delta = computeCarouselScrollDelta({
      cardStride,
      direction,
      isRtl,
    });
    track.scrollBy({ left: delta, behavior: 'smooth' });
  }, []);

  const scrollToCard = useCallback((index: number) => {
    const node = itemRefs.current[index];
    if (!node) return;
    node.scrollIntoView({
      behavior: 'smooth',
      inline: 'start',
      block: 'nearest',
    });
    setActiveCardIndex(index);
  }, []);

  if (products.length === 0) return null;

  return (
    <section
      className="py-12 md:py-16"
      aria-labelledby="best-sellers-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-sm font-bold text-[#FFC928]">
              اختيارات زبائن دلع كرشك
            </p>
            <h2
              id="best-sellers-heading"
              className="font-display font-black text-3xl sm:text-4xl text-[#FFF2D9] mt-1"
            >
              الأكثر طلباً
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
            {products.length > 1 && (
              <div
                className="inline-flex items-center gap-2"
                role="group"
                aria-label="التمرير بين المنتجات الأكثر طلباً"
              >
                <button
                  type="button"
                  onClick={() => scrollStep('prev')}
                  aria-label="المنتجات السابقة"
                  className="w-10 h-10 rounded-xl bg-[#21120D]/90 border border-[#FFC928]/35 hover:bg-[#FFC928] hover:text-[#21120D] text-[#FFC928] flex items-center justify-center shadow-md transition-all active:scale-95 cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollStep('next')}
                  aria-label="المنتجات التالية"
                  className="w-10 h-10 rounded-xl bg-[#21120D]/90 border border-[#FFC928]/35 hover:bg-[#FFC928] hover:text-[#21120D] text-[#FFC928] flex items-center justify-center shadow-md transition-all active:scale-95 cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onViewFullMenu}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#32130D]/80 border border-[#FFC928]/25 hover:border-[#FFC928] text-sm font-display font-extrabold text-[#FFC928] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>عرض المنيو بالكامل</span>
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Smooth Scroll-Snap Product Cards Track */}
        <div
          ref={trackRef}
          data-testid="best-sellers-track"
          className="flex gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar py-3 -mx-1 px-1"
        >
          {products.map((product, idx) => {
            const isInFocus = visibleMap[idx] ?? idx < 4;
            return (
              <div
                key={product.id}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                data-card-index={idx}
                className={`snap-start shrink-0 w-[82%] sm:w-[46%] md:w-[36%] lg:w-[calc((100%-3.75rem)/4)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
                  isInFocus
                    ? 'opacity-100 scale-100 translate-y-0'
                    : 'opacity-70 scale-[0.95] translate-y-1.5'
                }`}
              >
                <ProductCard product={product} />
              </div>
            );
          })}
        </div>

        {/* Smooth Navigation Dots */}
        {products.length > 1 && (
          <div className="mt-4 flex items-center justify-center gap-2">
            {products.map((product, idx) => {
              const isCurrent = idx === activeCardIndex;
              return (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => scrollToCard(idx)}
                  aria-label={`الانتقال إلى ${product.name}`}
                  aria-current={isCurrent ? 'true' : undefined}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    isCurrent
                      ? 'w-8 bg-[#FFC928]'
                      : 'w-2.5 bg-[#FFF2D9]/30 hover:bg-[#FFC928]/70'
                  }`}
                />
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
