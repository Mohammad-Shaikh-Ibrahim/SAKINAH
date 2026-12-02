import { useDispatch } from 'react-redux';
import { Link as RouterLink } from 'react-router-dom';
import { Alert, Button } from '@mui/material';
import { useLocale } from '@/shared/i18n';
import { AuthLayout } from '../components/AuthLayout';
import { clearPendingRegistration } from '../store/authSlice';

export const SignUpPendingPage = () => {
    const { t } = useLocale();
    const dispatch = useDispatch();
    return (
        <AuthLayout title={t('Sample request created', 'تم إنشاء الطلب التجريبي')}
            subtitle={t('The fictional request is in the local demo approval queue.', 'أُضيف الطلب الوهمي إلى قائمة الموافقة التجريبية على هذا المتصفح.')}>
            <Alert severity="info">{t('To try the approval workflow, open the Administrator demo and go to User Management.', 'لتجربة الموافقة، افتح دور مدير النظام التجريبي ثم انتقل إلى إدارة المستخدمين.')}</Alert>
            <Button component={RouterLink} to="/signin" variant="contained" onClick={() => dispatch(clearPendingRegistration())}>
                {t('Back to demo roles', 'العودة إلى الأدوار التجريبية')}
            </Button>
        </AuthLayout>
    );
};
