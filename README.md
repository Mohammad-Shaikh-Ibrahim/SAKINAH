# SAKINAH · سكينة

[Open the clinic demo · افتح النسخة التجريبية](https://mohammad-shaikh-ibrahim.github.io/SAKINAH/) · [Documentation · دليل المشروع](docs/README.md)

Explore a clinic day from a sample staff role. Switch between English and Arabic, view the appointment calendar and waiting room, and explore patient records and prescription screens. This responsive frontend runs on fictional browser-local data. It has no backend or real authentication. Use fictional information only.

اختر دورًا تجريبيًا لتصفّح جدول المواعيد وغرفة الانتظار وسجلات المرضى وشاشات الوصفات. تدعم الواجهة العربية من اليمين إلى اليسار والإنجليزية. تعمل ببيانات افتراضية محليّة في المتصفح، دون خادم أو مصادقة حقيقية.

## Frontend stack · تقنيات الواجهة

| Purpose | Pinned dependency |
| --- | --- |
| UI and routing | React 19.3.1, React Router DOM 7.18.7, Material UI 9.6.0 |
| State and queries | Redux Toolkit 2.16.0, TanStack React Query 5.108.4 |
| Calendar | React Big Calendar 1.20.0, date-fns 4.4.0 |
| Build and browser tests | Vite 8.4.1, Playwright Test 1.65.2 |

See [package.json](package.json) and the [lockfile](package-lock.json) for the full dependency list.

## Backend (planned) · الخادم المخطّط

The plan uses Python with FastAPI and PostgreSQL. FastAPI generates the OpenAPI schema, and Swagger UI displays it interactively. Authentication verifies identity. Role-based authorization limits what each signed-in user may access or change.

الخطة تعتمد Python وFastAPI وPostgreSQL. يولّد FastAPI مواصفة OpenAPI وتعرضها Swagger UI تفاعليًا. تثبت المصادقة الهوية ويحدّد التفويض حسب الدور صلاحيات المستخدم. [Read the backend plan · خطة التنفيذ](docs/BACKEND_PLAN.md)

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
