import { Link } from 'react-router-dom';
import { useLocale } from '../i18n';

export function Brand({ compact = false }) {
    const { t } = useLocale();
    return <Link to="/" className="sk-brand" aria-label={t('Sakinah home', 'سكينة، الرئيسية')}>
        <img width="36" height="36" src={import.meta.env.BASE_URL + 'sakinah-mark.svg'} alt="" />
        <span>{t('Sakinah', 'سكينة')}{!compact && <small>{t('CARE WORKSPACE', 'مساحة عمل للرعاية')}</small>}</span>
    </Link>;
}
