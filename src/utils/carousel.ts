import type { Offer } from '../types/restaurant';

export function getNextSlideIndex(
  currentIndex: number,
  totalSlides: number,
  step = 1,
): number {
  if (totalSlides <= 0) return 0;
  const normalizedCurrent =
    ((Math.floor(currentIndex) % totalSlides) + totalSlides) % totalSlides;
  return (
    (((normalizedCurrent + Math.floor(step)) % totalSlides) + totalSlides) %
    totalSlides
  );
}

export function orderOffersForCarousel(offers: Offer[]): Offer[] {
  const active = offers.filter((offer) => offer.isActive);
  const featured = active.filter((offer) => offer.featured);
  const rest = active.filter((offer) => !offer.featured);
  return [...featured, ...rest];
}

export interface ScrollStepParams {
  cardStride: number;
  direction: 'next' | 'prev';
  isRtl: boolean;
}

/**
 * Computes the horizontal scrollBy offset for a carousel track.
 * In RTL containers, advancing to the "next" item moves left (negative delta).
 */
export function computeCarouselScrollDelta({
  cardStride,
  direction,
  isRtl,
}: ScrollStepParams): number {
  const safeStride = Number.isFinite(cardStride) && cardStride > 0 ? cardStride : 300;
  const sign = direction === 'next' ? 1 : -1;
  return isRtl ? -safeStride * sign : safeStride * sign;
}
