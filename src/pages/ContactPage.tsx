import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Wallet,
} from 'lucide-react';
import { BrandImage } from '../components/BrandImage';
import { useStore } from '../context/StoreContext';
import { BRAND_ASSETS } from '../data/seedData';
import { submitContactMessageToFirestore } from '../lib/firestoreStore';
import { buildWhatsAppUrl, sanitizeUrl } from '../utils/commerce';

export function ContactPage() {
  const { settings, showToast } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const safeMapsUrl = sanitizeUrl(settings.mapsUrl);
  const waHref = settings.whatsappNumber
    ? buildWhatsAppUrl(
        settings.whatsappNumber,
        `مرحباً مطعم ${settings.brandName}، لدي استفسار بخصوص الطلبات.`,
      )
    : '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2 || message.trim().length < 5) {
      setError('يرجى كتابة الاسم ورسالتك بشكل واضح (5 أحرف على الأقل).');
      return;
    }

    setSubmitting(true);
    try {
      await submitContactMessageToFirestore({
        name: name.trim(),
        phone: phone.trim(),
        message: message.trim(),
      });
      setSent(true);
      setName('');
      setPhone('');
      setMessage('');
      showToast('تم إرسال رسالتك لإدارة دلع كرشك بنجاح', 'green');
    } catch {
      setError('تعذر إرسال الرسالة حالياً، يرجى المحاولة مرة أخرى.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="wood-bg py-10 md:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center space-y-3">
          <h1 className="font-display font-black text-4xl sm:text-5xl hero-gold-title">
            اتصل بنا
          </h1>
          <p className="text-sm sm:text-base text-[#FFF2D9]/85 max-w-2xl mx-auto">
            إن أعجبناك فأحكي عنا... وإن لم نعجبك فأحكي لنا. تواصل معنا مباشرة للطلبات أو الاقتراحات أو الاستفسار عن التوصيل.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Contact Details Cards */}
          <div className="lg:col-span-6 space-y-4">
            <div className="rounded-3xl bg-[#32130D] border-2 border-[#FFC928]/35 p-6 space-y-5 shadow-xl">
              <h2 className="font-display font-black text-2xl text-[#FFC928]">
                بيانات التواصل والموقع
              </h2>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#21120D] text-[#FFC928] flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="text-xs text-[#FFC928] font-bold">العنوان</div>
                    <p className="font-bold text-[#FFF2D9] mt-0.5 leading-relaxed">
                      {settings.address || 'قابل للتعديل من إعدادات لوحة التحكم'}
                    </p>
                    {safeMapsUrl && (
                      <a
                        href={safeMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 mt-2 text-xs font-extrabold text-[#FFC928] hover:underline"
                      >
                        <span>افتح الموقع على خرائط جوجل</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#1D8A4E] text-white flex items-center justify-center shrink-0">
                    <MessageCircle className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="text-xs text-[#FFC928] font-bold">واتساب الطلبات</div>
                    {settings.whatsappNumber ? (
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-display font-black text-lg text-white hover:text-[#FFC928] tabular-nums block mt-0.5"
                        dir="ltr"
                      >
                        {settings.whatsappNumber}
                      </a>
                    ) : (
                      <span className="text-xs text-[#FFF2D9]/70">
                        يُضبط من لوحة التحكم
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#C91D16] text-white flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="text-xs text-[#FFC928] font-bold">هاتف المطعم</div>
                    {settings.phoneNumber ? (
                      <a
                        href={`tel:${settings.phoneNumber}`}
                        className="font-display font-black text-lg text-white hover:text-[#FFC928] tabular-nums block mt-0.5"
                        dir="ltr"
                      >
                        {settings.phoneNumber}
                      </a>
                    ) : (
                      <span className="text-xs text-[#FFF2D9]/70">
                        يُضبط من لوحة التحكم
                      </span>
                    )}
                  </div>
                </div>

                {settings.walletNumber && (
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-[#21120D] text-[#FFC928] flex items-center justify-center shrink-0">
                      <Wallet className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div>
                      <div className="text-xs text-[#FFC928] font-bold">
                        كاش / انستاباي
                      </div>
                      <span
                        className="font-display font-black text-lg text-[#FFF2D9] tabular-nums block mt-0.5"
                        dir="ltr"
                      >
                        {settings.walletNumber}
                      </span>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#21120D] text-[#FFC928] flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="text-xs text-[#FFC928] font-bold">مواعيد العمل</div>
                    <p className="text-[#FFF2D9]/90 mt-0.5">
                      {settings.workingHours || 'تُحدد مواعيد العمل من لوحة التحكم'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-3xl overflow-hidden border-2 border-[#FFC928]/35 shadow-xl bg-[#21120D]">
              <BrandImage
                src={BRAND_ASSETS.shopSignboard}
                alt="لافتة ومعلومات فرع دلع كرشك"
                className="w-full h-auto object-cover"
              />
            </div>
          </div>

          {/* Contact / Feedback Form */}
          <div className="lg:col-span-6 rounded-3xl bg-[#FFF2D9] text-[#21120D] p-6 sm:p-8 shadow-2xl border-2 border-[#FFC928]/50">
            <h2 className="font-display font-black text-2xl text-[#C91D16] mb-2">
              ابعتلنا رسالتك أو رأيك
            </h2>
            <p className="text-sm text-[#32130D]/80 mb-6">
              نسعد دائماً بسماع اقتراحاتكم وملاحظاتكم لتطوير الخدمة وجودة الأكل.
            </p>

            {sent ? (
              <div className="rounded-2xl bg-white p-6 text-center space-y-3 border border-[#1D8A4E]/30">
                <CheckCircle2 className="w-12 h-12 text-[#1D8A4E] mx-auto" aria-hidden="true" />
                <h3 className="font-display font-black text-xl text-[#21120D]">
                  شكراً لتواصلك معنا!
                </h3>
                <p className="text-sm text-[#32130D]/80">
                  تم استلام رسالتك بنجاح وسيتواصل معك فريق دلع كرشك في أقرب وقت.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="px-5 py-2.5 rounded-xl bg-[#FFC928] text-[#21120D] font-display font-extrabold text-sm cursor-pointer"
                >
                  إرسال رسالة أخرى
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div
                    role="alert"
                    className="p-3 rounded-xl bg-[#C91D16]/12 border border-[#C91D16] text-[#9D130E] text-xs font-bold"
                  >
                    {error}
                  </div>
                )}

                <div className="space-y-1.5">
                  <label htmlFor="contact-name" className="block font-display font-bold text-sm">
                    الاسم <span className="text-[#C91D16]">*</span>
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="اكتب اسمك"
                    className="w-full rounded-xl bg-white px-4 py-3 text-sm border-2 border-[#32130D]/15 focus:border-[#C91D16] focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-phone" className="block font-display font-bold text-sm">
                    رقم الهاتف (اختياري)
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="010xxxxxxxx"
                    className="w-full rounded-xl bg-white px-4 py-3 text-sm text-right border-2 border-[#32130D]/15 focus:border-[#C91D16] focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-message" className="block font-display font-bold text-sm">
                    رسالتك <span className="text-[#C91D16]">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="اكتب استفسارك أو ملاحظتك هنا..."
                    className="w-full rounded-xl bg-white px-4 py-3 text-sm border-2 border-[#32130D]/15 focus:border-[#C91D16] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 px-6 rounded-xl bg-[#C91D16] hover:bg-[#A11510] disabled:opacity-60 text-white font-display font-black text-base flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>{submitting ? 'جاري الإرسال...' : 'إرسال الرسالة'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
