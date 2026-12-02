import { accessName, formatAuditDate, roleName } from '../model/displayLabels';
import { useLocale } from '@/shared/i18n';
import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { useForm, Controller } from 'react-hook-form';
import {
    Box,
    Typography,
    Button,
    Paper,
    List,
    ListItem,
    ListItemAvatar,
    ListItemText,
    ListItemSecondaryAction,
    Avatar,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    FormHelperText,
    Chip,
    Stack,
    Alert,
    CircularProgress,
    Tooltip,
    ListSubheader,
} from '@mui/material';
import {
    PersonAdd as PersonAddIcon,
    Delete as DeleteIcon,
    Person as PersonIcon,
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import {
    usePatientAccessList,
    useGrantPatientAccess,
    useRevokePatientAccess,
} from '../hooks/usePatientAccess';
import { useSharableUsers } from '../hooks/useUsers';
import { usePermissions } from '../hooks/usePermissions';
import RoleBadge from './RoleBadge';
import { ConfirmModal } from '../../../shared/ui/ConfirmModal';

const accessLevelOptions = [
    {
        value: 'full',
        label: 'Full Access',
        description: 'Can view and edit all patient information',
    },
    {
        value: 'read-only',
        label: 'Read Only',
        description: 'Can only view patient information',
    },
    {
        value: 'limited',
        label: 'Limited',
        description: 'Custom permission set based on role',
    },
];

const PatientAccessManagement = ({ patientId, patientName }) => {
    const { t, locale } = useLocale();
    const { canGrantPatientAccess } = usePermissions();
    const [shareModalOpen, setShareModalOpen] = useState(false);
    const [revokeConfirm, setRevokeConfirm] = useState(null);

    // Queries
    const {
        data: accessList,
        isLoading,
        refetch,
    } = usePatientAccessList(patientId);
    const { data: sharableUsers } = useSharableUsers();

    // Mutations
    const grantAccess = useGrantPatientAccess();
    const revokeAccess = useRevokePatientAccess();

    const {
        control,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm({
        defaultValues: {
            userId: '',
            accessLevel: 'limited',
            expiresDate: null,
            reason: '',
        },
    });

    const handleOpenShareModal = () => {
        reset({
            userId: '',
            accessLevel: 'limited',
            expiresDate: null,
            reason: '',
        });
        setShareModalOpen(true);
    };

    const handleCloseShareModal = () => {
        setShareModalOpen(false);
    };

    const onSubmitShare = async (data) => {
        try {
            await grantAccess.mutateAsync({
                patientId,
                userId: data.userId,
                accessData: {
                    accessLevel: data.accessLevel,
                    expiresDate: data.expiresDate?.toISOString() || null,
                    reason: data.reason,
                    permissions:
                        data.accessLevel === 'full'
                            ? ['read', 'update', 'update-vitals']
                            : data.accessLevel === 'read-only'
                                ? ['read']
                                : ['read', 'update-vitals'],
                },
            });
            handleCloseShareModal();
            refetch();
        } catch (error) {
            console.error('Grant access error:', error);
        }
    };

    const handleRevoke = async () => {
        if (!revokeConfirm) return;
        try {
            await revokeAccess.mutateAsync(revokeConfirm.id);
            setRevokeConfirm(null);
            refetch();
        } catch (error) {
            console.error('Revoke access error:', error);
        }
    };

    // Group and sort users by role
    const availableUsersByRole = (sharableUsers || [])
        .filter((user) => !accessList?.some((access) => access.userId === user.id))
        .reduce((acc, user) => {
            if (!acc[user.role]) acc[user.role] = [];
            acc[user.role].push(user);
            return acc;
        }, {});

    // Sort roles in a specific order
    const roleOrder = ['doctor', 'nurse', 'receptionist', 'admin'];
    const sortedRoles = Object.keys(availableUsersByRole).sort(
        (a, b) => roleOrder.indexOf(a) - roleOrder.indexOf(b)
    );

    if (!canGrantPatientAccess) {
        return null;
    }

    return (
        <Paper sx={{ p: 2 }}>
                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        mb: 2,
                    }}
                >
                    <Typography variant="h6">{t("Patient Access", "الوصول إلى المريض")}</Typography>
                    <Button
                        variant="outlined"
                        startIcon={<PersonAddIcon />}
                        onClick={handleOpenShareModal}
                        size="small"
                    >
                        {t("Share Patient", "مشاركة سجل المريض")}
                    </Button>
                </Box>

                {isLoading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
                        <CircularProgress size={24} />
                    </Box>
                ) : accessList?.length === 0 ? (
                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ py: 2, textAlign: 'center' }}
                    >
                        {t("No staff members have access to this patient yet.", "لم يُمنح أي موظف حق الوصول إلى هذا المريض بعد.")}
                    </Typography>
                ) : (
                    <List dense>
                        {accessList?.map((access) => (
                            <ListItem key={access.id} divider>
                                <ListItemAvatar>
                                    <Avatar sx={{ bgcolor: 'primary.main' }}>
                                        <PersonIcon />
                                    </Avatar>
                                </ListItemAvatar>
                                <ListItemText
                                    primary={
                                        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }} >
                                            <Typography variant="body2">
                                                {access.userName}
                                            </Typography>
                                            <RoleBadge
                                                role={access.userRole}
                                                size="small"
                                                showIcon={false}
                                            />
                                        </Stack>
                                    }
                                    secondary={
                                        <Box component="span">
                                            <Chip
                                                label={accessName(access.accessLevel, t)}
                                                size="small"
                                                sx={{ mr: 1, textTransform: 'capitalize' }}
                                            />
                                            <Typography
                                                component="span"
                                                variant="caption"
                                                color="text.secondary"
                                            >
                                                {t("Granted", "مُنح")}{' '}
                                                {formatAuditDate(access.grantedDate, locale, { dateStyle: 'medium' })}
                                                {access.expiresDate &&
                                                    t(` · Expires ${formatAuditDate(access.expiresDate, locale)}`, ` · ينتهي في ${formatAuditDate(access.expiresDate, locale)}`)}
                                            </Typography>
                                        </Box>
                                    }
                                />
                                <ListItemSecondaryAction>
                                    <Tooltip title={t("Revoke Access", "إلغاء الوصول")}>
                                        <IconButton
                                            edge="end"
                                            color="error"
                                            onClick={() => setRevokeConfirm(access)}
                                            size="small"
                                        >
                                            <DeleteIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                </ListItemSecondaryAction>
                            </ListItem>
                        ))}
                    </List>
                )}

                {/* Share Modal */}
                <Dialog
                    open={shareModalOpen}
                    onClose={handleCloseShareModal}
                    maxWidth="sm"
                    fullWidth
                >
                    <form onSubmit={handleSubmit(onSubmitShare)}>
                        <DialogTitle>{t("Share Patient Access", "مشاركة الوصول إلى سجل المريض")}</DialogTitle>

                        <DialogContent dividers>
                            {grantAccess.error && (
                                <Alert severity="error" sx={{ mb: 2 }}>
                                    {grantAccess.error.message || t("Failed to grant access", "تعذّر منح الوصول")}
                                </Alert>
                            )}

                            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                {t("Grant access to", "منح حق الوصول إلى")} <strong>{patientName}</strong> {t("for a staff member.", "لأحد الموظفين.")}
                            </Typography>

                            <Stack spacing={2}>
                                <Controller
                                    name="userId"
                                    control={control}
                                    rules={{ required: t("Please select a user", "يرجى اختيار مستخدم") }}
                                    render={({ field }) => (
                                        <FormControl fullWidth error={!!errors.userId}>
                                            <InputLabel>{t("Staff member", "الموظف")}</InputLabel>
                                            <Select {...field} label={t("Staff member", "الموظف")}>
                                                {sortedRoles.length === 0 ? (
                                                    <MenuItem disabled>
                                                        {t('No available users', 'لا يوجد مستخدمون متاحون')}
                                                    </MenuItem>
                                                ) : (
                                                    sortedRoles.map((role) => [
                                                        <ListSubheader key={`header-${role}`} sx={{ textTransform: 'capitalize', fontWeight: 'bold', color: 'primary.main', bgcolor: 'background.paper' }}>
                                                            {roleName(role, t)}
                                                        </ListSubheader>,
                                                        ...availableUsersByRole[role].map((user) => (
                                                            <MenuItem key={user.id} value={user.id}>
                                                                <Stack
                                                                    direction="row"
                                                                    spacing={1}
                                                                    sx={{ alignItems: "center" }}
                                                                >
                                                                    <span>{user.fullName}</span>
                                                                    <Typography variant="caption" color="text.secondary">
                                                                        ({user.email})
                                                                    </Typography>
                                                                </Stack>
                                                            </MenuItem>
                                                        )),
                                                    ])
                                                )}
                                            </Select>
                                            {errors.userId && (
                                                <FormHelperText>
                                                    {errors.userId.message}
                                                </FormHelperText>
                                            )}
                                        </FormControl>
                                    )}
                                />

                                <Controller
                                    name="accessLevel"
                                    control={control}
                                    rules={{ required: t("Access level is required", "مستوى الوصول مطلوب") }}
                                    render={({ field }) => (
                                        <FormControl fullWidth>
                                            <InputLabel>{t("Access Level", "مستوى الوصول")}</InputLabel>
                                            <Select {...field} label={t("Access Level", "مستوى الوصول")}>
                                                {accessLevelOptions.map((option) => (
                                                    <MenuItem
                                                        key={option.value}
                                                        value={option.value}
                                                    >
                                                        <Box>
                                                            <Typography variant="body2">
                                                                {accessName(option.value, t)}
                                                            </Typography>
                                                            <Typography
                                                                variant="caption"
                                                                color="text.secondary"
                                                            >
                                                                {option.value === 'full'
                                                                    ? t('Can view and edit the sample record', 'يمكنه عرض السجل التجريبي وتعديله')
                                                                    : option.value === 'read-only'
                                                                      ? t('Can only view the sample record', 'يمكنه عرض السجل التجريبي فقط')
                                                                      : t('Access depends on the demo role', 'يعتمد الوصول على الدور التجريبي')}
                                                            </Typography>
                                                        </Box>
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                    )}
                                />

                                <Controller
                                    name="expiresDate"
                                    control={control}
                                    render={({ field }) => (
                                        <DatePicker
                                            label={t("Expiration Date (Optional)", "تاريخ الانتهاء (اختياري)")}
                                            value={field.value}
                                            onChange={field.onChange}
                                            minDate={new Date()}
                                            slotProps={{
                                                textField: {
                                                    fullWidth: true,
                                                    helperText:
                                                        t("Leave empty for permanent access", "اتركه فارغًا لوصول غير محدد المدة"),
                                                },
                                            }}
                                        />
                                    )}
                                />

                                <Controller
                                    name="reason"
                                    control={control}
                                    rules={{
                                        required: t("Please provide a reason", "يرجى ذكر السبب"),
                                        minLength: {
                                            value: 10,
                                            message:
                                                t("Reason must be at least 10 characters", "يجب ألّا يقل السبب عن ١٠ أحرف"),
                                        },
                                        maxLength: {
                                            value: 500,
                                            message: t("Reason cannot exceed 500 characters", "يجب ألّا يتجاوز السبب ٥٠٠ حرف"),
                                        },
                                    }}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            label={t("Reason for Access", "سبب منح الوصول")}
                                            multiline
                                            rows={3}
                                            fullWidth
                                            error={!!errors.reason}
                                            helperText={
                                                errors.reason?.message ||
                                                t("Explain why this staff member needs access", "اشرح سبب حاجة الموظف إلى الوصول")
                                            }
                                        />
                                    )}
                                />
                            </Stack>
                        </DialogContent>

                        <DialogActions>
                            <Button onClick={handleCloseShareModal}>{t("Cancel", "إلغاء")}</Button>
                            <Button
                                type="submit"
                                variant="contained"
                                disabled={grantAccess.isPending}
                                startIcon={
                                    grantAccess.isPending ? (
                                        <CircularProgress size={20} />
                                    ) : null
                                }
                            >
                                {t("Grant Access", "منح الوصول")}
                            </Button>
                        </DialogActions>
                    </form>
                </Dialog>

                {/* Revoke Confirmation */}
                <ConfirmModal
                    open={!!revokeConfirm}
                    onClose={() => setRevokeConfirm(null)}
                    onConfirm={handleRevoke}
                    title={t("Revoke Patient Access", "إلغاء الوصول إلى المريض")}
                    message={t(`Revoke ${revokeConfirm?.userName}’s access to this sample patient?`, `هل تريد إلغاء وصول ${revokeConfirm?.userName} إلى سجل هذا المريض التجريبي؟`)}
                    confirmText={t("Revoke Access", "إلغاء الوصول")}
                    confirmColor="error"
                    loading={revokeAccess.isPending}
                />
            </Paper>
    );
};

PatientAccessManagement.propTypes = {
    patientId: PropTypes.string.isRequired,
    patientName: PropTypes.string.isRequired,
};

export default PatientAccessManagement;
