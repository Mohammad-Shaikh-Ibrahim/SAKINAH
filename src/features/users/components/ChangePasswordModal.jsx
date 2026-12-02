import { useLocale } from '@/shared/i18n';
import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { useForm, useWatch, Controller } from 'react-hook-form';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Alert,
    Box,
    Typography,
    LinearProgress,
    CircularProgress,
} from '@mui/material';
import { useChangePassword } from '../hooks/useUsers';

// Password strength calculation
const calculatePasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 8) strength += 25;
    if (/[a-z]/.test(password)) strength += 25;
    if (/[A-Z]/.test(password)) strength += 25;
    if (/[0-9]/.test(password)) strength += 15;
    if (/[^a-zA-Z0-9]/.test(password)) strength += 10;
    return Math.min(strength, 100);
};

const getStrengthLabel = (strength, t) => {
    if (strength < 40) return { label: t('Weak', 'ضعيفة'), color: 'error' };
    if (strength < 70) return { label: t('Medium', 'متوسطة'), color: 'warning' };
    return { label: t('Strong', 'قوية'), color: 'success' };
};

const ChangePasswordModal = ({ open, onClose, onSuccess }) => {
    const { t } = useLocale();
    const [showSuccess, setShowSuccess] = useState(false);
    const changePassword = useChangePassword();

    const {
        control,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm({
        defaultValues: {
            currentPassword: '',
            newPassword: '',
            confirmPassword: '',
        },
    });

    const newPassword = useWatch({ control, name: 'newPassword' });
    const passwordStrength = calculatePasswordStrength(newPassword || '');
    const strengthInfo = getStrengthLabel(passwordStrength, t);

    const onSubmit = async (data) => {
        try {
            await changePassword.mutateAsync({
                currentPassword: data.currentPassword,
                newPassword: data.newPassword,
            });
            setShowSuccess(true);
            setTimeout(() => {
                reset();
                setShowSuccess(false);
                onSuccess?.();
                onClose();
            }, 2000);
        } catch (error) {
            console.error('Password change error:', error);
        }
    };

    const handleClose = () => {
        reset();
        setShowSuccess(false);
        onClose();
    };

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
            <form onSubmit={handleSubmit(onSubmit)}>
                <DialogTitle>{t("Change Password", "تغيير كلمة المرور")}</DialogTitle>

                <DialogContent dividers>
                    {showSuccess && (
                        <Alert severity="success" sx={{ mb: 2 }}>
                            {t("Password changed successfully!", "تم تغيير كلمة المرور.")}
                        </Alert>
                    )}

                    {changePassword.error && (
                        <Alert severity="error" sx={{ mb: 2 }}>
                            {changePassword.error.message || t("Failed to change password", "تعذّر تغيير كلمة المرور")}
                        </Alert>
                    )}

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <Controller
                            name="currentPassword"
                            control={control}
                            rules={{
                                required: t("Current password is required", "كلمة المرور الحالية مطلوبة"),
                            }}
                            render={({ field }) => (
                                <TextField
                                    {...field}
                                    label={t("Current Password", "كلمة المرور الحالية")}
                                    type="password"
                                    fullWidth
                                    error={!!errors.currentPassword}
                                    helperText={errors.currentPassword?.message}
                                    autoComplete="current-password"
                                />
                            )}
                        />

                        <Controller
                            name="newPassword"
                            control={control}
                            rules={{
                                required: t("New password is required", "كلمة المرور الجديدة مطلوبة"),
                                minLength: {
                                    value: 8,
                                    message: t("Password must be at least 8 characters", "يجب ألّا تقل كلمة المرور عن ٨ أحرف"),
                                },
                                validate: {
                                    hasUppercase: (value) =>
                                        /[A-Z]/.test(value) ||
                                        t("Password must contain an uppercase letter", "يجب أن تتضمن كلمة المرور حرفًا لاتينيًا كبيرًا"),
                                    hasLowercase: (value) =>
                                        /[a-z]/.test(value) ||
                                        t("Password must contain a lowercase letter", "يجب أن تتضمن كلمة المرور حرفًا لاتينيًا صغيرًا"),
                                    hasNumber: (value) =>
                                        /[0-9]/.test(value) ||
                                        t("Password must contain a number", "يجب أن تتضمن كلمة المرور رقمًا"),
                                    notSameAsCurrent: (value, formValues) =>
                                        value !== formValues.currentPassword ||
                                        t("New password must be different from current", "يجب أن تختلف كلمة المرور الجديدة عن الحالية"),
                                },
                            }}
                            render={({ field }) => (
                                <TextField
                                    {...field}
                                    label={t("New Password", "كلمة المرور الجديدة")}
                                    type="password"
                                    fullWidth
                                    error={!!errors.newPassword}
                                    helperText={errors.newPassword?.message}
                                    autoComplete="new-password"
                                />
                            )}
                        />

                        {/* Password Strength Indicator */}
                        {newPassword && (
                            <Box>
                                <Box
                                    sx={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        mb: 0.5,
                                    }}
                                >
                                    <Typography variant="caption" color="text.secondary">
                                        {t("Password Strength", "قوة كلمة المرور")}
                                    </Typography>
                                    <Typography
                                        variant="caption"
                                        color={`${strengthInfo.color}.main`}
                                    >
                                        {strengthInfo.label}
                                    </Typography>
                                </Box>
                                <LinearProgress
                                    variant="determinate"
                                    value={passwordStrength}
                                    color={strengthInfo.color}
                                    sx={{ height: 6, borderRadius: 3 }}
                                />
                            </Box>
                        )}

                        <Controller
                            name="confirmPassword"
                            control={control}
                            rules={{
                                required: t("Please confirm your password", "يرجى تأكيد كلمة المرور"),
                                validate: (value) =>
                                    value === newPassword || t("Passwords must match", "يجب أن تتطابق كلمتا المرور"),
                            }}
                            render={({ field }) => (
                                <TextField
                                    {...field}
                                    label={t("Confirm New Password", "تأكيد كلمة المرور الجديدة")}
                                    type="password"
                                    fullWidth
                                    error={!!errors.confirmPassword}
                                    helperText={errors.confirmPassword?.message}
                                    autoComplete="new-password"
                                />
                            )}
                        />
                    </Box>
                </DialogContent>

                <DialogActions>
                    <Button onClick={handleClose} disabled={changePassword.isPending}>
                        {t("Cancel", "إلغاء")}
                    </Button>
                    <Button
                        type="submit"
                        variant="contained"
                        disabled={changePassword.isPending}
                        startIcon={
                            changePassword.isPending ? (
                                <CircularProgress size={20} />
                            ) : null
                        }
                    >
                        {t("Change Password", "تغيير كلمة المرور")}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};

ChangePasswordModal.propTypes = {
    open: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
    onSuccess: PropTypes.func,
};

export default ChangePasswordModal;
