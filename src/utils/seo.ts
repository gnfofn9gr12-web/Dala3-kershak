import type { AboutContent, RestaurantSettings } from '../types/restaurant';

export const SOCIAL_META_START = '<!-- SOCIAL_META_START -->';
export const SOCIAL_META_END = '<!-- SOCIAL_META_END -->';

export function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}

export interface OriginResolveInput {
  appUrl?: string;
  forwardedProto?: string;
  forwardedHost?: string;
  host?: string;
  protocol?: string;
}

export function resolvePublicOrigin({
  appUrl,
  forwardedProto,
  forwardedHost,
  host,
  protocol = 'http',
}: OriginResolveInput): string {
  const cleanAppUrl = (appUrl ?? '').trim().replace(/\/+$/, '');
  if (/^https?:\/\/[^/\s]+/i.test(cleanAppUrl)) {
    try {
      return new URL(cleanAppUrl).origin;
    } catch {
      // fall through to request headers
    }
  }

  const rawHost = (forwardedHost ?? host ?? '').split(',')[0]?.trim() ?? '';
  if (rawHost) {
    const rawProto = (forwardedProto ?? protocol ?? 'http')
      .split(',')[0]
      ?.trim()
      .toLowerCase();
    const safeProto = rawProto === 'https' ? 'https' : 'http';
    // Strip any unsafe characters from host header
    const safeHost = rawHost.replace(/[^a-zA-Z0-9.:\-]/g, '');
    if (safeHost) {
      return `${safeProto}://${safeHost}`;
    }
  }

  return 'http://localhost:3000';
}

export interface SocialMetaParams {
  origin: string;
  pathname: string;
  settings: Pick<
    RestaurantSettings,
    'brandName' | 'slogan' | 'phoneNumber' | 'address'
  >;
  about?: Pick<AboutContent, 'homeSummary'>;
}

export function buildSocialMetaBlock({
  origin,
  pathname,
  settings,
  about,
}: SocialMetaParams): string {
  const cleanPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const canonicalUrl = `${origin}${cleanPath === '/' ? '/' : cleanPath}`;
  const ogImageUrl = `${origin}/og-logo.jpg`;

  const brand = settings.brandName.trim() || 'دلع كرشك';
  const slogan = settings.slogan.trim() || 'أكل شعبي بطعم مختلف';
  const pageTitle = `مطعم وكافية ${brand} | ${slogan}`;
  const description =
    about?.homeSummary?.trim() ||
    `اطلب أشهى سندوتشات الكبدة الإسكندراني والمخ المقلي والكفتة البلدي والحواوشي والمأكولات الشعبية المصرية الأصيلة من مطعم وكافية ${brand}.`;

  const jsonLd = safeJsonLd({
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: `مطعم وكافية ${brand}`,
    description,
    url: canonicalUrl,
    image: ogImageUrl,
    logo: `${origin}/favicon.jpg`,
    servesCuisine: ['مصري', 'مأكولات شعبية', 'ركن سوري'],
    ...(settings.phoneNumber ? { telephone: settings.phoneNumber } : {}),
    ...(settings.address
      ? {
          address: {
            '@type': 'PostalAddress',
            streetAddress: settings.address,
            addressCountry: 'EG',
          },
        }
      : {}),
  });

  return [
    SOCIAL_META_START,
    `    <title>${escapeHtmlAttr(pageTitle)}</title>`,
    `    <meta name="description" content="${escapeHtmlAttr(description)}" />`,
    `    <link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />`,
    `    <meta property="og:type" content="website" />`,
    `    <meta property="og:locale" content="ar_EG" />`,
    `    <meta property="og:site_name" content="${escapeHtmlAttr(`مطعم وكافية ${brand}`)}" />`,
    `    <meta property="og:title" content="${escapeHtmlAttr(pageTitle)}" />`,
    `    <meta property="og:description" content="${escapeHtmlAttr(description)}" />`,
    `    <meta property="og:url" content="${escapeHtmlAttr(canonicalUrl)}" />`,
    `    <meta property="og:image" content="${escapeHtmlAttr(ogImageUrl)}" />`,
    `    <meta property="og:image:secure_url" content="${escapeHtmlAttr(ogImageUrl)}" />`,
    `    <meta property="og:image:type" content="image/jpeg" />`,
    `    <meta property="og:image:width" content="1200" />`,
    `    <meta property="og:image:height" content="630" />`,
    `    <meta property="og:image:alt" content="${escapeHtmlAttr(`شعار مطعم وكافية ${brand}`)}" />`,
    `    <meta name="twitter:card" content="summary_large_image" />`,
    `    <meta name="twitter:title" content="${escapeHtmlAttr(pageTitle)}" />`,
    `    <meta name="twitter:description" content="${escapeHtmlAttr(description)}" />`,
    `    <meta name="twitter:image" content="${escapeHtmlAttr(ogImageUrl)}" />`,
    `    <script type="application/ld+json">${jsonLd}</script>`,
    `    ${SOCIAL_META_END}`,
  ].join('\n');
}

export function injectSocialMetaIntoHtml(
  html: string,
  metaBlock: string,
): string {
  const startIdx = html.indexOf(SOCIAL_META_START);
  const endIdx = html.indexOf(SOCIAL_META_END);
  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    return (
      html.slice(0, startIdx) +
      metaBlock +
      html.slice(endIdx + SOCIAL_META_END.length)
    );
  }
  return html.replace('</head>', `${metaBlock}\n  </head>`);
}
