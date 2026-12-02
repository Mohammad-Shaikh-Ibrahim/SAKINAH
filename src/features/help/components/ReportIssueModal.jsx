import { tokens } from '@/shared/theme/theme';
import { useLocale } from '@/shared/i18n';
import React, { useState } from 'react';
import {
    Dialog, DialogTitle, DialogContent, DialogActions,
    Button, TextField, RadioGroup, FormControlLabel, Radio,
    FormLabel, FormControl, Box, Typography, Chip, IconButton,
    Alert, Collapse,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import BugReportIcon from '@mui/icons-material/BugReport';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../../auth/store/authSlice';
import { useLogAction } from '../../users/hooks/useAuditLogs';
import { roleName } from '../../users/model/displayLabels';

const issueTypes = (t) => [
    { value: 'not_working', label: t("Something isn't working", 'ميزة لا تعمل') },
    { value: 'access_denied', label: t("I can't access a page", 'لا أستطيع الوصول إلى صفحة') },
    { value: 'wrong_data',   label: t('Data looks wrong', 'تبدو البيانات غير صحيحة') },
    { value: 'other',        label: t('Other', 'أخرى') },
];

export const ReportIssueModal = ({ open, onClose, preselectedType = null }) => {
    const { t } = useLocale();
    const location = useLocation();
    const user = useSelector(selectCurrentUser);
    const logAction = useLogAction();

    const [issueType, setIssueType] = useState(preselectedType || 'not_working');
    const [description, setDescription] = useState('');
    const [descriptionError, setDescriptionError] = useState('');
    const [submitted, setSubmitted] = useState(false);

    const handleClose = () => {
        if (!logAction.isPending) {
            setSubmitted(false);
            setDescription('');
            setDescriptionError('');
            setIssueType(preselectedType || 'not_working');
            onClose();
        }
    };

    const handleSubmit = async () => {
        if (!description.trim()) {
            setDescriptionError(t('Describe the issue before saving.', 'اشرح المشكلة قبل الحفظ.'));
            return;
        }
        setDescriptionError('');

        try {
            await logAction.mutateAsync({
                action: 'bug_report',
                resource: 'system',
                resourceId: location.pathname,
                details: {
                    issueType,
                    description: description.trim(),
                    page: location.pathname,
                    reportedBy: user?.fullName,
                    reportedByRole: user?.role,
                    reportedAt: new Date().toISOString(),
                },
                success: true,
                userId: user?.id,
                userEmail: user?.email,
                userRole: user?.role,
            });
            setSubmitted(true);
        } catch {
            setDescriptionError(t('The local demo report could not be saved. Try again.', 'تعذّر حفظ البلاغ التجريبي محليًا. حاول مرة أخرى.'));
        }
    };

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth aria-labelledby="sakinah-report-title">
            <DialogTitle id="sakinah-report-title" sx={{ display: 'flex', alignItems: 'center', gap: 1, pb: 1 }}>
                <BugReportIcon sx={{ color: '#f57c00' }} />
                <Box sx={{ flexGrow: 1 }}>{t("Report an Issue", "الإبلاغ عن مشكلة")}</Box>
                <IconButton aria-label={t("Close", "إغلاق")} size="small" onClick={handleClose} disabled={logAction.isPending}>
                    <CloseIcon fontSize="small" />
                </IconButton>
            </DialogTitle>

            <DialogContent dividers>
                <Collapse in={submitted}>
                    <Box sx={{ textAlign: 'center', py: 3 }}>
                        <CheckCircleIcon sx={{ fontSize: 56, color: 'success.main', mb: 1 }} />
                        <Typography variant="h6" sx={{ fontWeight: 700 }}  gutterBottom>
                            {t("Report Sent", "تم حفظ البلاغ")}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            {t("Your administrator has been notified. Thank you for helping improve SAKINAH.", "حُفظ البلاغ في سجل التدقيق التجريبي على هذا المتصفح فقط.")}
                        </Typography>
                    </Box>
                </Collapse>

                <Collapse in={!submitted}>
                    <Alert severity="warning" sx={{ mb: 2 }}>{t("Use fictional information only. This report stays on this device.", "استخدم معلومات وهمية فقط. يبقى البلاغ على هذا الجهاز.")}</Alert>
                    <FormControl fullWidth sx={{ mb: 3 }}>
                        <FormLabel id="sakinah-report-type" sx={{ fontWeight: 600, mb: 1, color: 'text.primary' }}>
                            {t("What type of issue?", "ما نوع المشكلة؟")}
                        </FormLabel>
                        <RadioGroup aria-labelledby="sakinah-report-type"
                            value={issueType}
                            onChange={(e) => setIssueType(e.target.value)}
                        >
                            {issueTypes(t).map(({ value, label }) => (
                                <FormControlLabel
                                    key={value}
                                    value={value}
                                    control={<Radio size="small" />}
                                    label={label}
                                />
                            ))}
                        </RadioGroup>
                    </FormControl>

                    <TextField
                        label={t("Describe the issue *", "اشرح المشكلة *")}
                        multiline
                        rows={4}
                        fullWidth
                        value={description}
                        onChange={(e) => {
                            setDescription(e.target.value);
                            if (descriptionError) setDescriptionError('');
                        }}
                        placeholder={t("Tell us what happened and what you expected to happen instead…", "اشرح ما حدث وما كنت تتوقع حدوثه…")}
                        error={!!descriptionError}
                        helperText={descriptionError}
                        sx={{ mb: 2.5 }}
                    />

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant="caption" color="text.secondary">
                                {t("Page where it happened (auto-filled):", "الصفحة التي حدثت فيها المشكلة (تلقائيًا):")}
                            </Typography>
                            <Chip
                                label={location.pathname}
                                size="small"
                                variant="outlined"
                                sx={{ fontFamily: 'monospace', fontSize: '0.7rem' }}
                            />
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant="caption" color="text.secondary">
                                {t("Your role (auto-filled):", "دورك (تلقائيًا):")}
                            </Typography>
                            <Chip
                                label={roleName(user?.role, t)}
                                size="small"
                                variant="outlined"
                                sx={{ textTransform: 'capitalize', fontSize: '0.7rem' }}
                            />
                        </Box>
                    </Box>
                </Collapse>
            </DialogContent>

            <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
                {submitted ? (
                    <Button variant="contained" onClick={handleClose} sx={{ bgcolor: tokens.primary.main, '&:hover': { bgcolor: tokens.primary.dark } }}>
                        {t("Close", "إغلاق")}
                    </Button>
                ) : (
                    <>
                        <Button variant="outlined" onClick={handleClose} disabled={logAction.isPending}>
                            {t("Cancel", "إلغاء")}
                        </Button>
                        <Button
                            variant="contained"
                            onClick={handleSubmit}
                            disabled={logAction.isPending}
                            sx={{ bgcolor: '#f57c00', '&:hover': { bgcolor: '#e65100' } }}
                        >
                            {logAction.isPending ? t("Sending…", "جارٍ الحفظ…") : t("Send Report →", "حفظ البلاغ")}
                        </Button>
                    </>
                )}
            </DialogActions>
        </Dialog>
    );
};
