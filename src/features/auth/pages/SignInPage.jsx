import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { Alert, Box, Button, Link, Stack, Typography } from '@mui/material';
import { useLocale } from '@/shared/i18n';
import { AuthLayout } from '../components/AuthLayout';
import { login, selectAuth, clearError } from '../store/authSlice';
import demoAccounts from '../../users/api/users.seed.json';

const profiles = [
    ['admin', 'Administrator', 'مدير النظام'],
    ['doctor', 'Doctor', 'طبيب'],
    ['nurse', 'Nurse', 'ممرض'],
    ['receptionist', 'Receptionist', 'موظف استقبال'],
];

export const SignInPage = () => {
    const { t } = useLocale();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { loading, error, isAuthenticated } = useSelector(selectAuth);
    const [selectedRole, setSelectedRole] = useState('admin');

    useEffect(() => {
        if (isAuthenticated) navigate('/dashboard', { replace: true });
        return () => dispatch(clearError());
    }, [isAuthenticated, navigate, dispatch]);

    const enterDemo = (role) => {
        const account = demoAccounts.users.find((candidate) => candidate.role === role);
        if (!account) return;
        setSelectedRole(role);
        dispatch(login({ email: account.email, password: account.password }));
    };

    return (
        <AuthLayout
            title={t('Open the Sakinah demo', 'افتح النسخة التجريبية من سكينة')}
            subtitle={t('Choose a sample role to explore the workspace. No account or password is required.', 'اختر دورًا تجريبيًا لاستكشاف مساحة العمل. لا حاجة إلى حساب أو كلمة مرور.')}
        >
            <Alert severity="warning">
                {t('Demo only. Use fictional information. Never enter real patient, staff, or clinic data.', 'نسخة تجريبية فقط. استخدم معلومات وهمية، ولا تدخل بيانات حقيقية للمرضى أو الموظفين أو العيادات.')}
            </Alert>
            {error && <Alert severity="error">{t('This demo profile could not be opened. Try another role.', 'تعذّر فتح هذا الدور التجريبي. جرّب دورًا آخر.')}</Alert>}
            <Stack spacing={1.25}>
                {profiles.map(([role, en, ar]) => (
                    <Button key={role} fullWidth variant={role === 'admin' ? 'contained' : 'outlined'}
                        size="large" disabled={loading} loading={loading && selectedRole === role}
                        onClick={() => enterDemo(role)}>
                        {t(en, ar)}
                    </Button>
                ))}
            </Stack>
            <Box>
                <Typography variant="body2" color="text.secondary">
                    {t('Want to try the local registration flow?', 'هل تريد تجربة التسجيل المحلي؟')}{' '}
                    <Link component={RouterLink} to="/signup" fontWeight={700}>{t('Create a sample request', 'أنشئ طلبًا تجريبيًا')}</Link>
                </Typography>
            </Box>
        </AuthLayout>
    );
};
