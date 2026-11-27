import test from 'node:test';
import assert from 'node:assert/strict';
import type { Offer } from '../types/restaurant';
import {
  computeCarouselScrollDelta,
  getNextSlideIndex,
  orderOffersForCarousel,
} from './carousel';

test('getNextSlideIndex wraps forward and backward across bounds', () => {
  assert.equal(getNextSlideIndex(0, 3, 1), 1);
  assert.equal(getNextSlideIndex(2, 3, 1), 0);
  assert.equal(getNextSlideIndex(0, 3, -1), 2);
  assert.equal(getNextSlideIndex(1, 1, 1), 0);
  assert.equal(getNextSlideIndex(0, 0, 1), 0);
});

test('orderOffersForCarousel filters inactive offers and puts featured offers first', () => {
  const sample: Offer[] = [
    {
      id: 'o1',
      title: 'Regular Active',
      subtitle: '',
      description: '',
      discountBadge: '',
      originalPrice: 100,
      offerPrice: 90,
      image: '/a.jpg',
      isActive: true,
      featured: false,
    },
    {
      id: 'o2',
      title: 'Inactive Featured',
      subtitle: '',
      description: '',
      discountBadge: '',
      originalPrice: 100,
      offerPrice: 80,
      image: '/b.jpg',
      isActive: false,
      featured: true,
    },
    {
      id: 'o3',
      title: 'Active Featured',
      subtitle: '',
      description: '',
      discountBadge: '',
      originalPrice: 200,
      offerPrice: 160,
      image: '/c.jpg',
      isActive: true,
      featured: true,
    },
  ];

  const ordered = orderOffersForCarousel(sample);
  assert.deepEqual(
    ordered.map((o) => o.id),
    ['o3', 'o1'],
  );
});

test('computeCarouselScrollDelta uses negative offset for next in RTL and positive in LTR', () => {
  assert.equal(
    computeCarouselScrollDelta({ cardStride: 320, direction: 'next', isRtl: true }),
    -320,
  );
  assert.equal(
    computeCarouselScrollDelta({ cardStride: 320, direction: 'prev', isRtl: true }),
    320,
  );
  assert.equal(
    computeCarouselScrollDelta({ cardStride: 320, direction: 'next', isRtl: false }),
    320,
  );
});
