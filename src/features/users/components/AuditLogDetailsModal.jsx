import { useLocale } from '@/shared/i18n';
import React from 'react';
import PropTypes from 'prop-types';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Box,
    Typography,
    Chip,
    Divider,
    Grid,
} from '@mui/material';
import {
    CheckCircle as SuccessIcon,
    Error as ErrorIcon,
} from '@mui/icons-material';
import { actionName, auditDetail, formatAuditDate, resourceName, roleName } from '../model/displayLabels';

const actionColors = {
    create: 'success',
    read: 'info',
    update: 'warning',
    delete: 'error',
    login: 'primary',
};

const DetailRow = ({ label, value }) => (
    <Box sx={{ mb: 2 }}>
        <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: 'block', mb: 0.5 }}
        >
            {label}
        </Typography>
        <Typography variant="body2">{value || '-'}</Typography>
    </Box>
);

DetailRow.propTypes = {
    label: PropTypes.string.isRequired,
    value: PropTypes.node,
};

const AuditLogDetailsModal = ({ open, onClose, log }) => {
    const { t, locale } = useLocale();
    if (!log) return null;

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                    }}
                >
                    <Typography variant="h6">{t("Audit Log Details", "تفاصيل سجل التدقيق")}</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {log.isSuccess ? (
                            <SuccessIcon color="success" />
                        ) : (
                            <ErrorIcon color="error" />
                        )}
                        <Chip
                            label={actionName(log.action, t)}
                            size="small"
                            color={actionColors[log.action] || 'default'}
                            sx={{ textTransform: 'uppercase' }}
                        />
                    </Box>
                </Box>
            </DialogTitle>

            <DialogContent dividers>
                <Grid container spacing={3}>
                    {/* User Information */}
                    <Grid size={12}>
                        <Typography
                            variant="subtitle2"
                            color="primary"
                            gutterBottom
                        >
                            {t("User Information", "معلومات المستخدم")}
                        </Typography>
                        <Box sx={{ pl: 2 }}>
                            <DetailRow label={t("User Name", "اسم المستخدم")} value={log.userName} />
                            <DetailRow
                                label={t("User Role", "دور المستخدم")}
                                value={
                                    <Chip
                                        label={roleName(log.userRole, t)}
                                        size="small"
                                        sx={{ textTransform: 'capitalize' }}
                                    />
                                }
                            />
                            <DetailRow label={t("User ID", "معرّف المستخدم")} value={log.userId} />
                        </Box>
                    </Grid>

                    <Grid size={12}>
                        <Divider />
                    </Grid>

                    {/* Action Information */}
                    <Grid size={12}>
                        <Typography
                            variant="subtitle2"
                            color="primary"
                            gutterBottom
                        >
                            {t("Action Details", "تفاصيل الإجراء")}
                        </Typography>
                        <Box sx={{ pl: 2 }}>
                            <DetailRow
                                label={t("Action", "الإجراء")}
                                value={
                                    <Chip
                                        label={actionName(log.action, t)}
                                        size="small"
                                        color={actionColors[log.action] || 'default'}
                                    />
                                }
                            />
                            <DetailRow label={t("Resource Type", "نوع المورد")} value={resourceName(log.resource, t)} />
                            <DetailRow
                                label={t("Resource Name", "اسم المورد")}
                                value={log.resourceName}
                            />
                            <DetailRow label={t("Resource ID", "معرّف المورد")} value={log.resourceId} />
                            <DetailRow label={t("Details", "التفاصيل")} value={auditDetail(log.details)} />
                        </Box>
                    </Grid>

                    <Grid size={12}>
                        <Divider />
                    </Grid>

                    {/* Status & Timing */}
                    <Grid size={12}>
                        <Typography
                            variant="subtitle2"
                            color="primary"
                            gutterBottom
                        >
                            {t("Status & Timing", "الحالة والتوقيت")}
                        </Typography>
                        <Box sx={{ pl: 2 }}>
                            <DetailRow
                                label={t("Status", "الحالة")}
                                value={
                                    <Chip
                                        icon={
                                            log.isSuccess ? (
                                                <SuccessIcon />
                                            ) : (
                                                <ErrorIcon />
                                            )
                                        }
                                        label={log.isSuccess ? t("Success", "نجح") : t("Failed", "فشل")}
                                        size="small"
                                        color={log.isSuccess ? 'success' : 'error'}
                                    />
                                }
                            />
                            {log.errorMessage && (
                                <DetailRow
                                    label={t("Error Message", "رسالة الخطأ")}
                                    value={
                                        <Typography color="error.main">
                                            {log.errorMessage}
                                        </Typography>
                                    }
                                />
                            )}
                            <DetailRow
                                label={t("Timestamp", "الطابع الزمني")}
                                value={formatAuditDate(log.timestamp, locale, { dateStyle: 'medium', timeStyle: 'medium' })}
                            />
                        </Box>
                    </Grid>

                    {/* Log ID */}
                    <Grid size={12}>
                        <Divider />
                    </Grid>

                    <Grid size={12}>
                        <DetailRow
                            label={t("Log ID", "معرّف السجل")}
                            value={
                                <Typography
                                    variant="body2"
                                    sx={{ fontFamily: 'monospace' }}
                                >
                                    {log.id}
                                </Typography>
                            }
                        />
                    </Grid>
                </Grid>
            </DialogContent>

            <DialogActions>
                <Button onClick={onClose}>{t("Close", "إغلاق")}</Button>
            </DialogActions>
        </Dialog>
    );
};

AuditLogDetailsModal.propTypes = {
    open: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
    log: PropTypes.object,
};

export default AuditLogDetailsModal;
