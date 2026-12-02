import { roleDescription, roleName } from '../model/displayLabels';
import { useLocale } from '@/shared/i18n';
import React, { useEffect } from 'react';
import PropTypes from 'prop-types';
import { useForm, useWatch, Controller } from 'react-hook-form';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    FormHelperText,
    Grid,
    Box,
    Typography,
    Alert,
    Switch,
    FormControlLabel,
    Divider,
    CircularProgress,
} from '@mui/material';
import { ROLE_OPTIONS, getRoleDefinition } from '../model/roles';
import { useCreateUser, useUpdateUser } from '../hooks/useUsers';

const UserFormModal = ({ open, onClose, user = null, onSuccess }) => {
    const { t } = useLocale();
    const isEditing = !!user;
    const createUser = useCreateUser();
    const updateUser = useUpdateUser();

    const {
        control,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm({
        defaultValues: {
            fullName: '',
            email: '',
            password: '',
            role: 'doctor',
            title: '',
            specialization: '',
            licenseNumber: '',
            phone: '',
            isActive: true,
        },
    });

    const selectedRole = useWatch({ control, name: 'role' });
    const roleDefinition = getRoleDefinition(selectedRole);

    // Populate form when editing
    useEffect(() => {
        if (user) {
            reset({
                fullName: user.fullName || '',
                email: user.email || '',
                password: '', // Don't show password
                role: user.role || 'doctor',
                title: user.profile?.title || '',
                specialization: user.profile?.specialization || '',
                licenseNumber: user.profile?.licenseNumber || '',
                phone: user.profile?.phone || '',
                isActive: user.isActive ?? true,
            });
        } else {
            reset({
                fullName: '',
                email: '',
                password: '',
                role: 'doctor',
                title: '',
                specialization: '',
                licenseNumber: '',
                phone: '',
                isActive: true,
            });
        }
    }, [user, reset]);

    const onSubmit = async (data) => {
        try {
            const userData = {
                fullName: data.fullName,
                email: data.email,
                role: data.role,
                title: data.title,
                specialization: data.specialization,
                licenseNumber: data.licenseNumber,
                phone: data.phone,
                isActive: data.isActive,
                profile: {
                    title: data.title,
                    specialization: data.specialization,
                    licenseNumber: data.licenseNumber,
                    phone: data.phone,
                },
            };

            if (!isEditing) {
                userData.password = data.password;
            }

            if (isEditing) {
                await updateUser.mutateAsync({ id: user.id, data: userData });
            } else {
                await createUser.mutateAsync(userData);
            }

            onSuccess?.();
            onClose();
        } catch (error) {
            console.error('User save error:', error);
        }
    };

    const error = createUser.error || updateUser.error;
    const isLoading = createUser.isPending || updateUser.isPending;

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <form onSubmit={handleSubmit(onSubmit)}>
                <DialogTitle>
                    {isEditing ? t("Edit User", "تعديل مستخدم") : t("Create New User", "إنشاء مستخدم جديد")}
                </DialogTitle>

                <DialogContent dividers>
                    {error && (
                        <Alert severity="error" sx={{ mb: 2 }}>
                            {t('Unable to save this sample user.', 'تعذّر حفظ المستخدم التجريبي.')}
                        </Alert>
                    )}

                    <Alert severity="info" sx={{ mb: 2 }}>{t('Use fictional details and a sample password only.', 'استخدم بيانات وهمية وكلمة مرور تجريبية فقط.')}</Alert>
                    <Grid container spacing={2}>
                        {/* Basic Info */}
                        <Grid size={12}>
                            <Controller
                                name="fullName"
                                control={control}
                                rules={{
                                    required: t("Full name is required", "الاسم الكامل مطلوب"),
                                    minLength: {
                                        value: 3,
                                        message: t("Name must be at least 3 characters", "يجب ألّا يقل الاسم عن ٣ أحرف"),
                                    },
                                    maxLength: {
                                        value: 100,
                                        message: t("Name cannot exceed 100 characters", "يجب ألّا يتجاوز الاسم ١٠٠ حرف"),
                                    },
                                }}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        label={t("Full Name", "الاسم الكامل")}
                                        fullWidth
                                        error={!!errors.fullName}
                                        helperText={errors.fullName?.message}
                                    />
                                )}
                            />
                        </Grid>

                        <Grid size={12}>
                            <Controller
                                name="email"
                                control={control}
                                rules={{
                                    required: t("Email is required", "البريد الإلكتروني مطلوب"),
                                    pattern: {
                                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                        message: t("Invalid email format", "تنسيق البريد الإلكتروني غير صالح"),
                                    },
                                }}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        label={t("Email", "البريد الإلكتروني")}
                                        type="email"
                                        fullWidth
                                        error={!!errors.email}
                                        helperText={errors.email?.message}
                                    />
                                )}
                            />
                        </Grid>

                        {!isEditing && (
                            <Grid size={12}>
                                <Controller
                                    name="password"
                                    control={control}
                                    rules={{
                                        required: t("Password is required", "كلمة المرور مطلوبة"),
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
                                        },
                                    }}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            label={t("Password", "كلمة المرور")}
                                            type="password"
                                            fullWidth
                                            error={!!errors.password}
                                            helperText={errors.password?.message}
                                        />
                                    )}
                                />
                            </Grid>
                        )}

                        <Grid size={12}>
                            <Controller
                                name="role"
                                control={control}
                                rules={{ required: t("Role is required", "الدور مطلوب") }}
                                render={({ field }) => (
                                    <FormControl fullWidth error={!!errors.role}>
                                        <InputLabel>{t("Role", "الدور")}</InputLabel>
                                        <Select {...field} label={t("Role", "الدور")}>
                                            {ROLE_OPTIONS.map((option) => (
                                                <MenuItem
                                                    key={option.value}
                                                    value={option.value}
                                                >
                                                    {roleName(option.value, t)}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                        {errors.role && (
                                            <FormHelperText>
                                                {errors.role.message}
                                            </FormHelperText>
                                        )}
                                    </FormControl>
                                )}
                            />
                        </Grid>

                        {/* Role Description */}
                        {roleDefinition && (
                            <Grid size={12}>
                                <Box
                                    sx={{
                                        p: 2,
                                        bgcolor: 'grey.50',
                                        borderRadius: 1,
                                    }}
                                >
                                    <Typography
                                        variant="caption"
                                        color="text.secondary"
                                    >
                                        {t("Role Description", "وصف الدور")}
                                    </Typography>
                                    <Typography variant="body2">
                                        {roleDescription(selectedRole, roleDefinition.description, t)}
                                    </Typography>
                                </Box>
                            </Grid>
                        )}

                        <Grid size={12}>
                            <Divider sx={{ my: 1 }}>
                                <Typography variant="caption" color="text.secondary">
                                    {t("Profile Information", "معلومات الملف الشخصي")}
                                </Typography>
                            </Divider>
                        </Grid>

                        {/* Profile Info */}
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <Controller
                                name="title"
                                control={control}
                                rules={{
                                    maxLength: {
                                        value: 20,
                                        message: t("Title cannot exceed 20 characters", "يجب ألّا يتجاوز المسمى ٢٠ حرفًا"),
                                    },
                                }}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        label={t("Title (e.g., MD, RN)", "المسمى المهني (مثل MD أو RN)")}
                                        fullWidth
                                        error={!!errors.title}
                                        helperText={errors.title?.message}
                                    />
                                )}
                            />
                        </Grid>

                        <Grid size={{ xs: 12, sm: 6 }}>
                            <Controller
                                name="specialization"
                                control={control}
                                rules={{
                                    maxLength: {
                                        value: 100,
                                        message:
                                            t("Specialization cannot exceed 100 characters", "يجب ألّا يتجاوز التخصص ١٠٠ حرف"),
                                    },
                                }}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        label={t("Specialization", "التخصص")}
                                        fullWidth
                                        error={!!errors.specialization}
                                        helperText={errors.specialization?.message}
                                    />
                                )}
                            />
                        </Grid>

                        <Grid size={{ xs: 12, sm: 6 }}>
                            <Controller
                                name="licenseNumber"
                                control={control}
                                rules={{
                                    maxLength: {
                                        value: 50,
                                        message:
                                            t("License number cannot exceed 50 characters", "يجب ألّا يتجاوز رقم الترخيص ٥٠ حرفًا"),
                                    },
                                }}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        label={t("License Number", "رقم الترخيص")}
                                        fullWidth
                                        error={!!errors.licenseNumber}
                                        helperText={errors.licenseNumber?.message}
                                    />
                                )}
                            />
                        </Grid>

                        <Grid size={{ xs: 12, sm: 6 }}>
                            <Controller
                                name="phone"
                                control={control}
                                rules={{
                                    pattern: {
                                        value: /^[\d\s\-+()]*$/,
                                        message: t("Invalid phone number format", "تنسيق رقم الهاتف غير صالح"),
                                    },
                                    maxLength: {
                                        value: 20,
                                        message: t("Phone number too long", "رقم الهاتف أطول من المسموح"),
                                    },
                                }}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        label={t("Phone", "الهاتف")}
                                        fullWidth
                                        error={!!errors.phone}
                                        helperText={errors.phone?.message}
                                    />
                                )}
                            />
                        </Grid>

                        {isEditing && (
                            <Grid size={12}>
                                <Controller
                                    name="isActive"
                                    control={control}
                                    render={({ field }) => (
                                        <FormControlLabel
                                            control={
                                                <Switch
                                                    checked={field.value}
                                                    onChange={(e) =>
                                                        field.onChange(e.target.checked)
                                                    }
                                                />
                                            }
                                            label={t("Active Account", "حساب نشط")}
                                        />
                                    )}
                                />
                            </Grid>
                        )}
                    </Grid>
                </DialogContent>

                <DialogActions>
                    <Button onClick={onClose} disabled={isLoading}>
                        {t("Cancel", "إلغاء")}
                    </Button>
                    <Button
                        type="submit"
                        variant="contained"
                        disabled={isLoading}
                        startIcon={
                            isLoading ? <CircularProgress size={20} /> : null
                        }
                    >
                        {isEditing ? t("Save Changes", "حفظ التغييرات") : t("Create User", "إنشاء مستخدم")}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};

UserFormModal.propTypes = {
    open: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
    user: PropTypes.object,
    onSuccess: PropTypes.func,
};

export default UserFormModal;
