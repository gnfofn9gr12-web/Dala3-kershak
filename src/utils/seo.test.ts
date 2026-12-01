import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSocialMetaBlock,
  escapeHtmlAttr,
  injectSocialMetaIntoHtml,
  resolvePublicOrigin,
  SOCIAL_META_END,
  SOCIAL_META_START,
} from './seo';

test('resolvePublicOrigin prefers valid APP_URL then forwarded headers then host', () => {
  assert.equal(
    resolvePublicOrigin({
      appUrl: 'https://dalaa.example.com/menu',
      forwardedProto: 'http',
      host: 'localhost:3000',
    }),
    'https://dalaa.example.com',
  );
  assert.equal(
    resolvePublicOrigin({
      forwardedProto: 'https',
      forwardedHost: 'share.dalaakershak.eg',
    }),
    'https://share.dalaakershak.eg',
  );
  assert.equal(
    resolvePublicOrigin({ host: 'localhost:3000' }),
    'http://localhost:3000',
  );
});

test('buildSocialMetaBlock emits absolute og:image, WhatsApp-safe tags, and escapes special characters', () => {
  const block = buildSocialMetaBlock({
    origin: 'https://dalaa.example.com',
    pathname: '/about',
    settings: {
      brandName: 'دلع كرشك',
      slogan: 'أكل شعبي "بطعم" مختلف',
      phoneNumber: '01101066811',
      address: 'الخارجة - الوادي الجديد',
    },
    about: {
      homeSummary: 'أشهى الكبدة والحواوشي <script>alert(1)</script>',
    },
  });

  assert.match(block, /property="og:image" content="https:\/\/dalaa\.example\.com\/og-logo\.jpg"/);
  assert.match(block, /property="og:image:width" content="1200"/);
  assert.match(block, /property="og:image:height" content="630"/);
  assert.match(block, /property="og:locale" content="ar_EG"/);
  assert.match(block, /name="twitter:image" content="https:\/\/dalaa\.example\.com\/og-logo\.jpg"/);
  assert.ok(!block.includes('<script>alert(1)</script>'));
  assert.equal(escapeHtmlAttr('<"test">'), '&lt;&quot;test&quot;&gt;');
});

test('injectSocialMetaIntoHtml replaces marker block cleanly', () => {
  const template = `<head>\n${SOCIAL_META_START}\n<title>old</title>\n${SOCIAL_META_END}\n</head>`;
  const injected = injectSocialMetaIntoHtml(template, `${SOCIAL_META_START}\n<title>new</title>\n${SOCIAL_META_END}`);
  assert.ok(injected.includes('<title>new</title>'));
  assert.ok(!injected.includes('<title>old</title>'));
});
