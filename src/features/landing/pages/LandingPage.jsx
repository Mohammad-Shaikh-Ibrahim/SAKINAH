import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Brand } from '@/shared/brand/Brand';
import { LanguageSwitch } from '@/shared/i18n/LanguageSwitch';
import { useLocale } from '@/shared/i18n';
import './landing.css';

const sections = [
    { id: 'patients', en: 'Patient workspace', ar: 'ملفات المرضى', text: 'Browse sample records, notes, and documents without using real patient data.', desc: 'تصفّح سجلات وملاحظات ومستندات نموذجية دون استخدام بيانات مرضى حقيقية.' },
    { id: 'schedule', en: 'Scheduling', ar: 'المواعيد', text: 'Walk through the calendar, availability, and waiting room in one place.', desc: 'جرّب التقويم وأوقات التوفّر وغرفة الانتظار من مكان واحد.' },
    { id: 'roles', en: 'Role-based views', ar: 'واجهات حسب الدور', text: 'See how the workspace changes across sample administration and care roles.', desc: 'شاهد كيف تتغيّر مساحة العمل بين أدوار الإدارة والرعاية التجريبية.' },
];

export function LandingPage() {
    const { t } = useLocale();
    return <div className="sk-landing">
        <Helmet><title>{t('Sakinah | Care workspace demo', 'سكينة | مساحة عمل للرعاية')}</title></Helmet>
        <a className="sk-skip" href="#main">{t('Skip to content', 'انتقل إلى المحتوى')}</a>
        <header className="sk-site-header">
            <div className="sk-wrap sk-header-inner">
                <Brand />
                <nav aria-label={t('Main navigation', 'التنقّل الرئيسي')}>
                    <a href="#workflows">{t('Workflows', 'مسارات العمل')}</a>
                    <a href="#about-demo">{t('About the demo', 'عن النسخة التجريبية')}</a>
                </nav>
                <LanguageSwitch />
            </div>
        </header>
        <main id="main" tabIndex={-1}>
            <section className="sk-wrap sk-hero" aria-labelledby="landing-title">
                <div className="sk-hero-copy">
                    <p className="sk-eyebrow"><span aria-hidden="true" />{t('BILINGUAL CLINIC WORKSPACE', 'مساحة عمل للعيادات بلغتين')}</p>
                    <h1 id="landing-title">{t('A calmer workspace', 'مساحة أهدأ')}<br /><em>{t('for care.', 'لتنظيم الرعاية.')}</em></h1>
                    <p className="sk-hero-text">{t('A simpler way to explore patient records, appointments, and the work of a care team. Built for Arabic and English, from the first screen.', 'طريقة أبسط لاستكشاف ملفات المرضى والمواعيد وعمل فريق الرعاية. بالعربية والإنجليزية من أول شاشة.')}</p>
                    <div className="sk-actions">
                        <Link className="sk-btn sk-primary" to="/signin">{t('Open the demo', 'افتح النسخة التجريبية')} <svg className="sk-action-arrow" aria-hidden="true" viewBox="0 0 16 16"><path d="M4 12 12 4M5 4h7v7" /></svg></Link>
                        <a className="sk-btn sk-outline" href="#workflows">{t('Explore workflows', 'استكشف مسارات العمل')}</a>
                    </div>
                    <p className="sk-demo-caption">{t('Sample data only. No account needed.', 'بيانات نموذجية فقط. لا حاجة لإنشاء حساب.')}</p>
                </div>
                <div className="sk-hero-visual" aria-hidden="true">
                    <svg className="sk-orbit" viewBox="0 0 450 390" fill="none" preserveAspectRatio="none"><ellipse cx="225" cy="204" rx="167" ry="151" /><ellipse cx="225" cy="204" rx="146" ry="130" /><path d="M47 204h356M225 46v316" /><circle cx="225" cy="53" r="4" /><circle cx="371" cy="204" r="4" /><circle cx="79" cy="204" r="4" /></svg>
                    <div className="sk-visual-card">
                        <div className="sk-visual-heading"><img alt="" src={import.meta.env.BASE_URL + 'sakinah-mark.svg'} width="40" height="40" /><div><strong>{t('Workspace preview', 'معاينة مساحة العمل')}</strong><small>{t('SAKINAH DEMO', 'نسخة سكينة التجريبية')}</small></div></div>
                        {sections.map((item, index) => <div className="sk-visual-row" key={item.id}><span className="sk-row-index">0{index + 1}</span><span>{t(item.en, item.ar)}</span><span className="sk-visual-dot" /></div>)}
                    </div>
                    <span className="sk-visual-tag">{t('AR / EN', 'عربي / English')}</span>
                </div>
            </section>
            <section id="workflows" className="sk-wrap sk-workflows" aria-labelledby="workflows-title">
                <div className="sk-section-intro"><p className="sk-eyebrow">{t('WHAT YOU CAN EXPLORE', 'ماذا يمكنك أن تستكشف؟')}</p><h2 id="workflows-title">{t('The work, in one place.', 'مسارات العمل في مكان واحد.')}</h2></div>
                <div className="sk-feature-grid">{sections.map((item, index) => <article className="sk-feature" key={item.id}><span className="sk-feature-icon" aria-hidden="true">0{index + 1}</span><h3>{t(item.en, item.ar)}</h3><p>{t(item.text, item.desc)}</p></article>)}</div>
            </section>
            <section id="about-demo" className="sk-wrap sk-limits" aria-labelledby="limits-title">
                <div><p className="sk-eyebrow">{t('A SAFE PLACE TO EXPLORE', 'مساحة لتجربة الواجهة')}</p><h2 id="limits-title">{t('A demo, not a clinical system.', 'نسخة تجريبية، وليست نظامًا سريريًا.')}</h2></div>
                <p>{t('This version runs in your browser. It has no server-backed accounts, no secure record storage, and no live notifications. Do not enter or upload real patient information or rely on the demo for clinical decisions.', 'تعمل هذه النسخة في متصفحك. لا توجد حسابات مرتبطة بخادم أو تخزين آمن للسجلات أو إشعارات حقيقية. لا تُدخل أو ترفع معلومات مرضى حقيقية، ولا تعتمد على النسخة لاتخاذ قرارات سريرية.')}</p>
            </section>
        </main>
        <footer className="sk-wrap sk-landing-footer"><Brand compact /><p>{t('Sakinah · Frontend demonstration', 'سكينة · عرض تجريبي للواجهة')}</p></footer>
    </div>;
}
