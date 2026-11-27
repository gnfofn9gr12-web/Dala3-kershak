import React, { useMemo, useState } from 'react';
import { MessageSquarePlus, Quote, Send, Star, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { submitReviewToFirestore } from '../lib/firestoreStore';
import {
  calculateReviewSummary,
  validateReviewInput,
  type ReviewValidationErrors,
} from '../utils/commerce';

const RATING_LABELS: Record<number, string> = {
  1: 'غير مرضي',
  2: 'مقبول',
  3: 'جيد',
  4: 'ممتاز',
  5: 'طعم لا يُقاوم!',
};

function StarRow({
  rating,
  sizeClass = 'w-4 h-4',
}: {
  rating: number;
  sizeClass?: string;
}) {
  const filledCount = Math.round(rating);
  return (
    <div
      className="inline-flex items-center gap-1"
      role="img"
      aria-label={`تقييم ${rating} من 5 نجوم`}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const isFilled = star <= filledCount;
        return (
          <Star
            key={star}
            className={`${sizeClass} ${
              isFilled
                ? 'fill-[#FFC928] text-[#FFC928] drop-shadow-[0_1px_2px_rgba(33,18,13,0.35)]'
                : 'fill-transparent text-[#32130D]/25'
            }`}
            aria-hidden="true"
          />
        );
      })}
    </div>
  );
}

function getInitials(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return 'ع';
  const parts = trimmed.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`;
  }
  return trimmed.slice(0, 2);
}

export function CustomerReviews() {
  const { reviews, products, showToast } = useStore();
  const [formOpen, setFormOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [area, setArea] = useState('');
  const [orderedItem, setOrderedItem] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [comment, setComment] = useState('');
  const [errors, setErrors] = useState<ReviewValidationErrors>({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const summary = useMemo(() => calculateReviewSummary(reviews), [reviews]);

  const dishOptions = useMemo(() => {
    const names = new Set<string>();
    products.forEach((p) => {
      if (p.isAvailable) names.add(p.name);
    });
    return Array.from(names);
  }, [products]);

  const activeStarValue = hoverRating ?? rating;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');

    const validationErrors = validateReviewInput({
      customerName,
      rating,
      comment,
    });
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      await submitReviewToFirestore({
        customerName: customerName.trim(),
        area: area.trim(),
        orderedItem: orderedItem.trim(),
        rating,
        comment: comment.trim(),
      });

      setCustomerName('');
      setArea('');
      setOrderedItem('');
      setRating(5);
      setComment('');
      setErrors({});
      setFormOpen(false);
      showToast('شكراً لك! تم حفظ ونشر تقييمك بنجاح.', 'green');
    } catch {
      setServerError('تعذر حفظ التقييم حالياً، يرجى التأكد من البيانات والمحاولة مرة أخرى.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-labelledby="customer-reviews-heading"
      className="pb-14 md:pb-16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header + Golden Star Aggregate Score */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="space-y-2">
            <p className="text-sm font-bold text-[#FFC928]">
              إن أعجبناك فأحكي عنا.. وإن لم نعجبك فأحكي لنا
            </p>
            <h2
              id="customer-reviews-heading"
              className="font-display font-black text-3xl sm:text-4xl text-[#FFF2D9]"
            >
              آراء وتقييمات عملاء دلع كرشك
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-3.5 px-5 py-3 rounded-2xl bg-[#21120D]/90 border border-[#FFC928]/35 shadow-lg">
              <div className="text-right">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-display font-black text-2xl text-[#FFC928] tabular-nums">
                    {summary.averageRating.toFixed(1)}
                  </span>
                  <span className="text-xs font-bold text-[#FFF2D9]/70 tabular-nums">
                    / 5
                  </span>
                </div>
                <p className="text-xs text-[#FFF2D9]/80 tabular-nums">
                  من {summary.totalCount} تقييم موثق
                </p>
              </div>
              <div className="h-9 w-px bg-[#FFC928]/25" aria-hidden="true" />
              <div className="flex items-center gap-1" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-5 h-5 ${
                      star <= Math.round(summary.averageRating)
                        ? 'fill-[#FFC928] text-[#FFC928]'
                        : 'fill-transparent text-[#FFF2D9]/25'
                    }`}
                  />
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setFormOpen((prev) => !prev);
                setErrors({});
                setServerError('');
              }}
              aria-expanded={formOpen}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-[#FFC928] hover:bg-[#F5BA14] active:scale-[0.98] text-[#21120D] font-display font-black text-sm shadow-lg transition-all cursor-pointer whitespace-nowrap"
            >
              {formOpen ? (
                <>
                  <X className="w-4 h-4" aria-hidden="true" />
                  <span>إغلاق النموذج</span>
                </>
              ) : (
                <>
                  <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
                  <span>أضف تقييمك</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Collapsible Add Review Form */}
        {formOpen && (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="mb-8 rounded-3xl bg-[#21120D]/95 border-2 border-[#FFC928]/45 p-6 sm:p-8 shadow-2xl space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#FFC928]/20 pb-4">
              <div>
                <h3 className="font-display font-black text-xl text-[#FFC928]">
                  شاركنا تجربتك مع دلع كرشك
                </h3>
                <p className="text-sm text-[#FFF2D9]/80 mt-0.5">
                  رأيك يهمنا ويساعدنا نقدم لك دائماً أفضل طعم وخدمة.
                </p>
              </div>
              <div className="flex flex-col sm:items-end gap-1">
                <div
                  className="inline-flex items-center gap-1.5"
                  role="group"
                  aria-label="اختر عدد النجوم"
                  onMouseLeave={() => setHoverRating(null)}
                >
                  {[1, 2, 3, 4, 5].map((value) => {
                    const isActive = value <= activeStarValue;
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => {
                          setRating(value);
                          setErrors((prev) => ({ ...prev, rating: undefined }));
                        }}
                        onMouseEnter={() => setHoverRating(value)}
                        aria-label={`تقييم ${value} من 5 نجوم`}
                        aria-pressed={rating === value}
                        className="p-1 rounded-lg hover:scale-110 transition-transform cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#FFC928]"
                      >
                        <Star
                          className={`w-7 h-7 transition-colors ${
                            isActive
                              ? 'fill-[#FFC928] text-[#FFC928]'
                              : 'fill-transparent text-[#FFF2D9]/35'
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
                <span className="text-xs font-bold text-[#FFC928]">
                  {RATING_LABELS[activeStarValue]} ({activeStarValue} / 5)
                </span>
              </div>
            </div>

            {errors.rating && (
              <p role="alert" className="text-sm font-bold text-[#FF8A80]">
                {errors.rating}
              </p>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="review-name"
                  className="block text-sm font-bold text-[#FFF2D9] mb-1.5"
                >
                  اسمك <span className="text-[#FFC928]">*</span>
                </label>
                <input
                  id="review-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    if (errors.customerName) {
                      setErrors((prev) => ({ ...prev, customerName: undefined }));
                    }
                  }}
                  placeholder="مثال: أحمد محمود"
                  maxLength={80}
                  className="w-full rounded-xl bg-[#32130D] border border-[#FFC928]/30 focus:border-[#FFC928] px-4 py-2.5 text-sm text-[#FFF2D9] placeholder:text-[#FFF2D9]/45 focus:outline-none"
                />
                {errors.customerName && (
                  <p role="alert" className="mt-1.5 text-xs font-bold text-[#FF8A80]">
                    {errors.customerName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="review-area"
                  className="block text-sm font-bold text-[#FFF2D9] mb-1.5"
                >
                  المنطقة (اختياري)
                </label>
                <input
                  id="review-area"
                  type="text"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="مثال: الخارجة - حي البساتين"
                  maxLength={80}
                  className="w-full rounded-xl bg-[#32130D] border border-[#FFC928]/30 focus:border-[#FFC928] px-4 py-2.5 text-sm text-[#FFF2D9] placeholder:text-[#FFF2D9]/45 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="review-dish"
                  className="block text-sm font-bold text-[#FFF2D9] mb-1.5"
                >
                  الوجبة التي جربتها (اختياري)
                </label>
                <select
                  id="review-dish"
                  value={orderedItem}
                  onChange={(e) => setOrderedItem(e.target.value)}
                  className="w-full rounded-xl bg-[#32130D] border border-[#FFC928]/30 focus:border-[#FFC928] px-4 py-2.5 text-sm text-[#FFF2D9] focus:outline-none"
                >
                  <option value="">اختر الوجبة من المنيو</option>
                  {dishOptions.map((dishName) => (
                    <option key={dishName} value={dishName}>
                      {dishName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="review-comment"
                className="block text-sm font-bold text-[#FFF2D9] mb-1.5"
              >
                رأيك في الأكل والخدمة <span className="text-[#FFC928]">*</span>
              </label>
              <textarea
                id="review-comment"
                rows={3}
                value={comment}
                onChange={(e) => {
                  setComment(e.target.value);
                  if (errors.comment) {
                    setErrors((prev) => ({ ...prev, comment: undefined }));
                  }
                }}
                placeholder="احكيلنا عن الطعم، التغليف، وسرعة التوصيل..."
                maxLength={400}
                className="w-full rounded-xl bg-[#32130D] border border-[#FFC928]/30 focus:border-[#FFC928] px-4 py-2.5 text-sm text-[#FFF2D9] placeholder:text-[#FFF2D9]/45 focus:outline-none resize-none"
              />
              {errors.comment && (
                <p role="alert" className="mt-1.5 text-xs font-bold text-[#FF8A80]">
                  {errors.comment}
                </p>
              )}
            </div>

            {serverError && (
              <p
                role="alert"
                className="rounded-xl bg-[#C91D16]/25 border border-[#C91D16] px-4 py-2.5 text-sm font-bold text-[#FFD5D2]"
              >
                {serverError}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-[#FFF2D9] font-display font-bold text-sm transition-colors cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#C91D16] hover:bg-[#DF241C] disabled:opacity-60 text-white font-display font-black text-sm shadow-lg transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>{submitting ? 'جاري النشر...' : 'نشر التقييم'}</span>
              </button>
            </div>
          </form>
        )}

        {/* Reviews Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reviews.slice(0, 6).map((review) => (
            <article
              key={review.id}
              className="rounded-3xl bg-[#FFF2D9] text-[#21120D] p-6 shadow-xl border-2 border-[#FFC928]/45 flex flex-col justify-between gap-5 transition-transform duration-200 hover:-translate-y-1"
            >
              <div className="space-y-3.5">
                <div className="flex items-center justify-between gap-3">
                  <StarRow rating={review.rating} sizeClass="w-5 h-5" />
                  <Quote
                    className="w-7 h-7 text-[#C91D16]/25 shrink-0"
                    aria-hidden="true"
                  />
                </div>

                <p className="text-sm sm:text-base text-[#21120D]/90 leading-relaxed font-medium">
                  &ldquo;{review.comment}&rdquo;
                </p>
              </div>

              <div className="pt-4 border-t border-[#32130D]/15 flex items-center gap-3">
                <div
                  className="w-11 h-11 rounded-2xl bg-[#32130D] text-[#FFC928] font-display font-black text-sm flex items-center justify-center shrink-0 shadow-sm"
                  aria-hidden="true"
                >
                  {getInitials(review.customerName)}
                </div>
                <div className="min-w-0">
                  <h3 className="font-display font-extrabold text-base text-[#21120D] truncate">
                    {review.customerName}
                  </h3>
                  <p className="text-xs font-medium text-[#32130D]/75 truncate">
                    {review.orderedItem}
                    {review.area ? ` · ${review.area}` : ''}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
