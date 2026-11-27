import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import type { Offer } from '../types/restaurant';
import { getNextSlideIndex, orderOffersForCarousel } from '../utils/carousel';
import { formatPriceEGP } from '../utils/commerce';
import { BrandImage } from './BrandImage';

interface HomeOffersCarouselProps {
  offers: Offer[];
  onAddOffer: (offer: Offer) => void;
  onViewAllOffers: () => void;
  autoPlayIntervalMs?: number;
}

export function HomeOffersCarousel({
  offers,
  onAddOffer,
  onViewAllOffers,
  autoPlayIntervalMs = 4200,
}: HomeOffersCarouselProps) {
  const activeOffers = useMemo(() => orderOffersForCarousel(offers), [offers]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isManuallyPaused, setIsManuallyPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const safeIndex =
    activeOffers.length > 0 ? activeIndex % activeOffers.length : 0;
  const currentOffer = activeOffers[safeIndex];
  const hasMultiple = activeOffers.length > 1;
  const isAutoScrolling =
    hasMultiple &&
    !isHovered &&
    !isFocused &&
    !isManuallyPaused &&
    !prefersReducedMotion;

  const stepSlide = useCallback(
    (step: 1 | -1) => {
      if (activeOffers.length <= 1) return;
      setDirection(step);
      setActiveIndex((prev) => getNextSlideIndex(prev, activeOffers.length, step));
    },
    [activeOffers.length],
  );

  const goToSlide = useCallback(
    (targetIndex: number) => {
      if (targetIndex === safeIndex) return;
      setDirection(targetIndex > safeIndex ? 1 : -1);
      setActiveIndex(targetIndex);
    },
    [safeIndex],
  );

  useEffect(() => {
    if (!isAutoScrolling) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => getNextSlideIndex(prev, activeOffers.length, 1));
    }, autoPlayIntervalMs);
    return () => window.clearInterval(timer);
  }, [isAutoScrolling, activeOffers.length, autoPlayIntervalMs]);

  if (!currentOffer) return null;

  return (
    <div
      className="lg:col-span-4 rounded-3xl bg-gradient-to-br from-[#C91D16] to-[#98110B] text-white p-5 shadow-xl relative overflow-hidden flex flex-col justify-between border-2 border-[#FFC928]/60"
      aria-roledescription="carousel"
      aria-label="عروض دلع كرشك الخاصة"
      data-testid="home-offers-carousel"
      data-active-index={safeIndex}
      data-auto-scrolling={isAutoScrolling ? 'true' : 'false'}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsFocused(false);
        }
      }}
    >
      {/* Top Bar: Special Offer Tag + Carousel Controls */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <button
          type="button"
          onClick={onViewAllOffers}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#FFC928] hover:bg-white text-[#21120D] font-display font-black text-xs transition-colors cursor-pointer"
        >
          <span>عرض خاص</span>
          {hasMultiple && (
            <span className="tabular-nums opacity-80">
              {safeIndex + 1}/{activeOffers.length}
            </span>
          )}
        </button>

        {hasMultiple && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => stepSlide(-1)}
              aria-label="العرض السابق"
              className="w-7 h-7 rounded-full bg-[#21120D]/45 hover:bg-[#FFC928] hover:text-[#21120D] text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => stepSlide(1)}
              aria-label="العرض التالي"
              className="w-7 h-7 rounded-full bg-[#21120D]/45 hover:bg-[#FFC928] hover:text-[#21120D] text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setIsManuallyPaused((prev) => !prev)}
              aria-label={
                isManuallyPaused
                  ? 'تشغيل التمرير التلقائي للعروض'
                  : 'إيقاف التمرير التلقائي للعروض'
              }
              aria-pressed={isManuallyPaused}
              className="w-7 h-7 rounded-full bg-[#21120D]/45 hover:bg-[#FFC928] hover:text-[#21120D] text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              {isManuallyPaused ? (
                <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              ) : (
                <Pause className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        )}
      </div>

      {/* Animated Slide Content */}
      <div className="relative flex-1 min-h-[268px] flex flex-col justify-between overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={currentOffer.id}
            initial={{ opacity: 0, x: direction > 0 ? -28 : 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction > 0 ? 28 : -28 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex-1 flex flex-col justify-between"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-display font-black text-xl sm:text-2xl leading-snug line-clamp-2">
                  {currentOffer.title}
                </h3>
                <p className="text-xs text-[#FFF2D9]/85 mt-1 line-clamp-1">
                  {currentOffer.subtitle}
                </p>
              </div>
              <div className="shrink-0 w-15 h-15 rounded-full bg-[#FFC928] text-[#21120D] font-display font-black text-xs flex items-center justify-center text-center leading-tight p-1 shadow-lg rotate-[-8deg]">
                {currentOffer.discountBadge}
              </div>
            </div>

            <div className="my-3.5 rounded-2xl overflow-hidden border border-[#FFC928]/40 aspect-[16/9] bg-[#21120D]/40">
              <BrandImage
                src={currentOffer.image}
                alt={currentOffer.title}
                className="w-full h-full object-cover transition-transform duration-700 ease-out hover:scale-105"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <div>
                {currentOffer.originalPrice !== null && (
                  <span className="text-xs text-white/75 line-through block tabular-nums">
                    {formatPriceEGP(currentOffer.originalPrice)}
                  </span>
                )}
                <span className="font-display font-black text-xl text-[#FFC928] tabular-nums">
                  {formatPriceEGP(currentOffer.offerPrice)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onAddOffer(currentOffer)}
                className="px-4 py-2.5 rounded-xl bg-[#FFC928] hover:bg-white text-[#21120D] font-display font-black text-sm transition-colors cursor-pointer whitespace-nowrap shadow-md"
              >
                أضف العرض للسلة
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Indicator Dots + Auto-Scroll Progress Bar */}
      {hasMultiple && (
        <div className="mt-4 pt-3 border-t border-white/15 flex items-center justify-between gap-3">
          <div
            className="flex items-center gap-1.5"
            role="tablist"
            aria-label="اختيار العرض"
          >
            {activeOffers.map((offer, idx) => {
              const isCurrent = idx === safeIndex;
              return (
                <button
                  key={offer.id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  aria-label={`عرض ${idx + 1}: ${offer.title}`}
                  onClick={() => goToSlide(idx)}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    isCurrent
                      ? 'w-7 bg-[#FFC928]'
                      : 'w-2 bg-white/40 hover:bg-white/75'
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={onViewAllOffers}
            className="text-xs font-display font-bold text-[#FFF2D9] hover:text-[#FFC928] transition-colors cursor-pointer whitespace-nowrap"
          >
            كل العروض
          </button>
        </div>
      )}

      {/* Subtle Bottom Auto-Scroll Progress Indicator */}
      {hasMultiple && (
        <div
          className="absolute inset-x-0 bottom-0 h-1 bg-[#21120D]/30 overflow-hidden"
          aria-hidden="true"
        >
          {isAutoScrolling ? (
            <motion.div
              key={`progress-${safeIndex}`}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{
                duration: autoPlayIntervalMs / 1000,
                ease: 'linear',
              }}
              style={{ transformOrigin: 'right' }}
              className="h-full bg-[#FFC928]"
            />
          ) : (
            <div className="h-full w-full bg-[#FFC928]/40" />
          )}
        </div>
      )}
    </div>
  );
}
