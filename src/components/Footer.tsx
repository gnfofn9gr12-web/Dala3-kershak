import {
  Heart,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl, sanitizeUrl } from '../utils/commerce';
import { PWAInstallButton } from './PWAInstallButton';
import { WaveDivider } from './WaveDivider';

export function Footer() {
  const { settings, navigate } = useStore();
  const safeMapsUrl = sanitizeUrl(settings.mapsUrl);
  const whatsappHref = settings.whatsappNumber
    ? buildWhatsAppUrl(
        settings.whatsappNumber,
        `مرحباً مطعم ${settings.brandName}، أرغب في الاستفسار والطلب.`,
      )
    : '';
  const safeFacebook = sanitizeUrl(settings.facebookUrl);
  const safeInstagram = sanitizeUrl(settings.instagramUrl);
  const safeTiktok = sanitizeUrl(settings.tiktokUrl);

  return (
    <footer className="mt-auto bg-[#21120D] text-[#FFF2D9]">
      <WaveDivider variant="footerWave" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
        {/* Top Signature Ribbon matching Reference Image 4 */}
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6 pb-7 border-b border-[#FFC928]/15">
          {/* Phone Callout Pill */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            {settings.whatsappNumber ? (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-[#FFC928] hover:bg-[#F4B914] text-[#21120D] shadow-lg transition-colors"
              >
                <span className="w-9 h-9 rounded-full bg-[#21120D] text-[#FFC928] flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="text-right leading-tight">
                  <div className="text-[11px] font-bold">للطلب والاستفسار (واتساب)</div>
                  <div className="font-display font-black text-base tracking-wide tabular-nums" dir="ltr">
                    {settings.whatsappNumber}
                  </div>
                </div>
              </a>
            ) : (
              <span className="text-xs text-[#FFF2D9]/75">
                رقم الطلب قابل للتعديل من لوحة التحكم
              </span>
            )}
            <PWAInstallButton variant="footer" />
          </div>

          {/* Center Golden Slogan */}
          <div className="flex items-center gap-3 text-center">
            <Heart className="w-5 h-5 text-[#FFC928] shrink-0" aria-hidden="true" />
            <p className="font-display font-black text-xl sm:text-2xl text-[#FFC928]">
              دلع كَرْشَك ... دايماً أحلى معانا
            </p>
            <Heart className="w-5 h-5 text-[#FFC928] shrink-0" aria-hidden="true" />
          </div>

          {/* Quick Actions & Socials */}
          <div className="flex items-center gap-2.5">
            {whatsappHref && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="تواصل عبر واتساب"
                className="w-10 h-10 rounded-full bg-[#FFC928] hover:bg-white text-[#21120D] flex items-center justify-center transition-colors"
              >
                <MessageCircle className="w-5 h-5" aria-hidden="true" />
              </a>
            )}
            {safeMapsUrl && (
              <a
                href={safeMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="موقع المطعم على خرائط جوجل"
                className="w-10 h-10 rounded-full bg-[#FFC928] hover:bg-white text-[#21120D] flex items-center justify-center transition-colors"
              >
                <MapPin className="w-5 h-5" aria-hidden="true" />
              </a>
            )}
            {safeFacebook && (
              <a
                href={safeFacebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="صفحة فيسبوك"
                className="px-3 h-10 rounded-full bg-[#FFC928] hover:bg-white text-[#21120D] font-display font-extrabold text-xs flex items-center justify-center transition-colors"
              >
                FB
              </a>
            )}
            {safeInstagram && (
              <a
                href={safeInstagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="حساب إنستجرام"
                className="px-3 h-10 rounded-full bg-[#FFC928] hover:bg-white text-[#21120D] font-display font-extrabold text-xs flex items-center justify-center transition-colors"
              >
                IG
              </a>
            )}
            {safeTiktok && (
              <a
                href={safeTiktok}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="حساب تيك توك"
                className="px-3 h-10 rounded-full bg-[#FFC928] hover:bg-white text-[#21120D] font-display font-extrabold text-xs flex items-center justify-center transition-colors"
              >
                TT
              </a>
            )}
          </div>
        </div>

        {/* Bottom Info & Links Row */}
        <div className="pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#FFF2D9]/80">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-4 gap-y-2">
            <span>
              {settings.address || 'العنوان: قابل للتعديل من لوحة التحكم'}
            </span>
            {settings.phoneNumber && (
              <>
                <span aria-hidden="true">·</span>
                <a
                  href={`tel:${settings.phoneNumber}`}
                  className="hover:text-[#FFC928] tabular-nums"
                  dir="ltr"
                >
                  {settings.phoneNumber}
                </a>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href="/menu"
              onClick={(e) => {
                e.preventDefault();
                navigate('/menu');
              }}
              className="hover:text-[#FFC928] transition-colors"
            >
              المنيو
            </a>
            <a
              href="/offers"
              onClick={(e) => {
                e.preventDefault();
                navigate('/offers');
              }}
              className="hover:text-[#FFC928] transition-colors"
            >
              العروض
            </a>
            <a
              href="/about"
              onClick={(e) => {
                e.preventDefault();
                navigate('/about');
              }}
              className="hover:text-[#FFC928] transition-colors"
            >
              من نحن
            </a>
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                navigate('/contact');
              }}
              className="hover:text-[#FFC928] transition-colors"
            >
              اتصل بنا
            </a>
            <a
              href="/admin"
              onClick={(e) => {
                e.preventDefault();
                navigate('/admin');
              }}
              className="inline-flex items-center gap-1 text-[#FFC928] hover:underline font-bold"
            >
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>لوحة الإدارة</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
