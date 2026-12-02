import { useLocale } from './locale-context';

export function LanguageSwitch() {
    const { locale, setLocale, t } = useLocale();
    return <div className="sk-language" role="group" aria-label={t('Language', 'اللغة')}>
        <button type="button" lang="en" aria-pressed={locale === 'en'} onClick={() => setLocale('en')}>EN</button>
        <button type="button" lang="ar" aria-pressed={locale === 'ar'} onClick={() => setLocale('ar')}>عربي</button>
    </div>;
}
