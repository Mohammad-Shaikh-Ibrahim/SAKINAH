# Sakinah · سكينة

A bilingual, responsive demonstration of a clinic workspace. The public build
is for **fictional data only**. It is not secure record storage, an actual
identity system, or a clinical decision tool.

سكينة عرض تجريبي لمساحة عمل عيادة بالعربية والإنجليزية. استخدم بيانات افتراضية
فقط. لا تخزّن فيه معلومات مرضى حقيقية ولا تعتمد عليه لاتخاذ قرار سريري.

## Run | التشغيل

Use Node 24 (see `.nvmrc`).

```sh
npm ci
npm run dev
npm run check
```

Choose **Open the demo**, then a sample role. Do not enter real credentials or
upload real patient documents. Language selection is available on the landing,
demo entry, and workspace screens and is remembered in the browser.

اختر **افتح النسخة التجريبية** ثم دورًا تجريبيًا. لا تُدخل بيانات دخول أو
مستندات مرضى حقيقية. يمكنك تبديل اللغة من الواجهة ويُحفظ اختيارك في المتصفح.

## Structure | الهيكل

- `src/app/`: route tree, providers and shared workspace layout.
- `src/features/`: feature-owned UI, data hooks and demo repositories.
- `src/shared/`: branding, locale utilities, theme, reusable UI and helpers.
- `public/sakinah-mark.svg`: visual mark used in the interface and browser tab.
- `docs/BACKEND_PLAN.md`: English and Arabic backend plan with release gates.

## GitHub Pages | النشر

The production build targets the existing `/SAKINAH/` path. The build check
validates the static entries and the fallback for direct links. To publish once
approved, use an authorized checkout of this repository and the existing
`gh-pages` branch:

```sh
npm ci
npm run check
npm run deploy
```

After publishing, verify the home page, direct dashboard routes, refreshes,
language switching and the tab icon on the public URL. This is the demo
artifact; do not set a production API URL on GitHub Pages.

بعد الموافقة على النشر، تحقّق من الرابط العام والروابط المباشرة وتبديل اللغة
وأيقونة التبويب. تبقى نسخة GitHub Pages للعرض التجريبي فقط.

### Browser smoke tests | اختبارات المتصفح

Run `npm run build`, then `npx playwright install chromium` and
`npm run test:e2e`. The test server serves the production files under
`/SAKINAH/` with the same static-entry/fallback behavior as deployment.

شغّل البناء أولًا ثم ثبّت Chromium عبر Playwright وشغّل اختبارات المتصفح.
