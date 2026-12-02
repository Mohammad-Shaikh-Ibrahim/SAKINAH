# Sakinah backend implementation plan | خطة الباك إند لسكينة

**Status:** Proposal only. The GitHub Pages build is a public frontend demo using fictional data, not a clinic deployment. Do not import data from the browser demo or enable real records, messaging, or prescribing until the production gates below pass.

## English

### 1. Recommended architecture

Use Python with FastAPI and PostgreSQL. FastAPI generates the OpenAPI schema; Swagger UI renders its interactive documentation. Authentication verifies identity, and role-based authorization checks each action within its clinic and record scope. Choose the identity provider, migration tooling and database adapter during implementation. Keep GitHub Pages as a demo build with no production API URL. Serve the real app on an approved first-party origin with a same-origin API gateway, HTTPS-only cookies where appropriate, CSRF defenses for cookie sessions, a strict origin allowlist, and environment-level separation. Keep configuration and secrets outside the repo and browser.

Suggested service boundaries: identity and tenancy; patient records and access grants; scheduling; clinical-record metadata; private documents; audit and reporting; background work. Keep a single deployable service at first; isolate background jobs only when measured volume warrants it. Repository interfaces in the frontend will supply the demo backend or the HTTP adapter. Select the repository explicitly at build time and fail closed on missing production configuration.

### 2. Deliver in vertical slices

| Phase | Implement | Acceptance gate |
| --- | --- | --- |
| Foundation | Clinics, memberships, roles and scoped grants, sessions, request IDs, versioned database migrations, invitation-only enrollment, healthcheck, deployment pipeline | Two organizations and multiple roles in integration tests; cross-clinic reads, list results, updates and downloads are denied. Secrets are not in client artifacts. |
| Patients | Paginated/searchable patients, assignment/access grants, encounter metadata, separate access for notes, vitals and lab results, audit events | Users see only authorized fields and records. Collection and detail endpoints enforce the same policy. Duplicate submissions are safe and validation errors are localized by error code. |
| Scheduling | Appointments, clinician availability, time off, waiting-room state transitions, idempotent writes | Prevent time-slot collisions under concurrent requests; store instants in UTC with an explicit clinic IANA time zone; handle daylight-saving ambiguity and invalid transitions. |
| Documents and communication | Private object storage, scoped short-lived downloads, scan uploaded files, review retention; queue delivery for any approved notifications | No public bucket or patient details in link/notification text; only authorized users can upload, view or remove files; validate size/type and scanning states. No live external delivery during testing. |
| Deferred modules | Prescriptions/refills, risk indicators, finance, analytics and export | Product and qualified clinical owners must define and validate scope and data sources before clinical decision support or real prescriptions. Never promote seeded rules or mock references to production. Verify report access and aggregation. |

### 3. Contract, data and authorization

- Version APIs under `/api/v1`. First contracts: `GET /me`, `GET /patients`, `GET /patients/{id}`, `POST /patients`, `PATCH /patients/{id}`, `GET /appointments`, `POST /appointments`, and an explicit appointment transition endpoint. Add a cursor, consistent sorting, safe error codes, and no raw trace or sensitive data in response errors. Use idempotency keys for record creation and version checks for concurrent editing.
- Core entities: clinic, user identity, membership, scoped grant, patient, encounter, appointment, availability interval, document metadata and audit event. Add foreign keys and tenant-scoped uniqueness. Authorize every read/write at the service boundary (including per-object and field permissions) and test it. Consider PostgreSQL row-level security as defense in depth with a restricted application role, not as a substitute for API checks.
- Audit high-risk operations: access, creation, change, deletion, download, and grant updates. Log actor, scope, action, result, timestamp and correlation ID, not clinical payloads, secrets, or patient details in observability. Apply least privilege, rate limits, transport/storage encryption, monitored backups, restore exercises, incident response and accountable retention/deletion policies.

### 4. Before production

Confirm jurisdiction, data residency, retention, review responsibilities and vendor terms with the relevant owners. Choose approved hosting; do not claim legal or regulatory compliance from this plan. Run contract, authorization, concurrent-write, error-recovery, backup/restore and bilingual/RTL tests with synthetic data only. Complete privacy and security review, a controlled rollout, rollback rehearsal and monitoring before onboarding any clinic.

Official references: [FastAPI features](https://fastapi.tiangolo.com/features/) · [OWASP API object authorization](https://api-security.owasp.org/editions/2023/en/0xa1-broken-object-level-authorization/) · [PostgreSQL row security](https://www.postgresql.org/docs/current/ddl-rowsecurity.html).

## العربية

**الحالة: خطة وليست تنفيذًا.** نسخة GitHub Pages تجريبية وعامّة، وتتضمن بيانات افتراضية فقط. لا ننقل بيانات المتصفح إلى النظام الحقيقي، ولا نفعّل سجلات المرضى أو الإرسال أو إصدار الوصفات قبل اجتياز شروط الإنتاج.

1. **البنية:** خدمة واحدة منظّمة إلى وحدات باستخدام Python وFastAPI وPostgreSQL. يولّد FastAPI مواصفة OpenAPI وتعرضها Swagger UI تفاعليًا. تثبت المصادقة الهوية ويحدّد التفويض حسب الدور صلاحيات الوصول ضمن العيادة والسجل. يُختار مزوّد الهوية وأدوات ترحيل البيانات عند التنفيذ. نُبقي نسخة العرض منفصلة عن بيئة الإنتاج، ونشغّل النظام الحقيقي على نطاق معتمد ومؤمّن. لا نضع الأسرار أو مفاتيح الإنتاج في المستودع أو المتصفح.
2. **الأساس أولًا:** نموذج العيادات والعضويات والصلاحيات، دخول بالدعوات، وعزل صارم بين العيادات. نختبر منع القراءة والتعديل والتنزيل عبر عيادتين وأدوار مختلفة.
3. **السجلات ثم المواعيد:** البحث والتصفّح وصلاحيات الوصول على مستوى السجل والحقل، مع فصل الملاحظات والقياسات والمختبر. ثم التقويم وأوقات التوفّر وغرفة الانتظار، مع منع الحجز المزدوج والتعامل مع المنطقة الزمنية للعيادة.
4. **المستندات والإرسال:** ملفات خاصة بروابط مؤقتة بعد التحقق من الصلاحية، وفحص محتوى الملفات والحدّ من نوعها وحجمها. معالجة أي إشعارات معتمدة عبر طابور، من دون إرسال حي أثناء الاختبارات.
5. **الميزات المؤجّلة:** الوصفات والتجديد ومؤشرات المخاطر والتقارير المالية تتطلب مواصفات ومصادر بيانات معتمدة. لا تُستخدم قواعد العرض لاتخاذ قرارات سريرية.
6. **قبل الإطلاق الحقيقي:** اختبارات صلاحيات وعقود وكتابة متزامنة وتعافٍ باللغتين، ومراجعة الخصوصية ومتطلبات الاستضافة والإقامة والاحتفاظ بالبيانات وفق الجهة المعنية. نسجّل العمليات الحسّاسة دون تضمين محتوى السجلات في سجلات المراقبة. نجرب استعادة النسخ الاحتياطية والرجوع عن الإطلاق قبل إدخال أي بيانات حقيقية.
