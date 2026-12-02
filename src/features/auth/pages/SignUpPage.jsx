import { useEffect, useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Alert, Button, Link, MenuItem, Stack, TextField } from '@mui/material';
import { useLocale } from '@/shared/i18n';
import { AuthLayout } from '../components/AuthLayout';
import { clearError, registerUser, selectAuth } from '../store/authSlice';

export const SignUpPage = () => {
    const { t } = useLocale();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { loading, error, pendingRegistration } = useSelector(selectAuth);
    const [role, setRole] = useState('doctor');

    useEffect(() => {
        if (pendingRegistration) navigate('/signup/pending', { replace: true });
        return () => dispatch(clearError());
    }, [pendingRegistration, navigate, dispatch]);

    const createRequest = () => {
        const suffix = crypto.randomUUID().slice(0, 8);
        dispatch(registerUser({
            fullName: `Sample ${role} ${suffix}`,
            email: `demo-${suffix}@example.invalid`,
            password: crypto.randomUUID(),
            role
        }));
    };

    return (
        <AuthLayout title={t('Try a signup request', 'جرّب طلب التسجيل')}
            subtitle={t('Create a fictional, browser-only request to explore the approval flow.', 'أنشئ طلبًا وهميًا على هذا المتصفح فقط لتجربة آلية الموافقة.')}>
            <Alert severity="info">{t('All sample details are generated automatically. No personal information is needed.', 'تُولَّد كل المعلومات التجريبية تلقائيًا. لا حاجة إلى أي بيانات شخصية.')}</Alert>
            {error && <Alert severity="error">{t('The sample request could not be created. Try again.', 'تعذّر إنشاء الطلب التجريبي. حاول مرة أخرى.')}</Alert>}
            <Stack spacing={2}>
                <TextField select label={t('Sample role', 'الدور التجريبي')} value={role} onChange={e => setRole(e.target.value)}>
                    <MenuItem value="doctor">{t('Doctor', 'طبيب')}</MenuItem>
                    <MenuItem value="nurse">{t('Nurse', 'ممرض')}</MenuItem>
                    <MenuItem value="receptionist">{t('Receptionist', 'موظف استقبال')}</MenuItem>
                </TextField>
                <Button onClick={createRequest} variant="contained" size="large" loading={loading}>{t('Create sample request', 'إنشاء طلب تجريبي')}</Button>
                <Link component={RouterLink} to="/signin" fontWeight={700}>{t('Back to demo roles', 'العودة إلى الأدوار التجريبية')}</Link>
            </Stack>
        </AuthLayout>
    );
};
