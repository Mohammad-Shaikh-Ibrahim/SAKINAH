import { prescriptionDate, prescriptionValue } from '../components/prescriptionLocale';
import { useLocale } from '@/shared/i18n';
import React, { useState } from 'react';
import {
    Box,
    Typography,
    Paper,
    Chip,
    Button,
    Stack,
    Skeleton,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    TextField,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    ToggleButtonGroup,
    ToggleButton,
    Alert,
} from '@mui/material';
import { Helmet } from 'react-helmet-async';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../../auth/store/authSlice';
import { useRefillRequests, useApproveRefillRequest, useDenyRefillRequest } from '../hooks/usePrescriptions';
import { useDispatch } from 'react-redux';
import { showToast } from '../../../shared/ui/uiSlice';

const STATUS_COLOR = { pending: 'warning', approved: 'success', denied: 'error' };

const DenyDialog = ({ open, onClose, onConfirm, loading }) => {
    const { t } = useLocale();
    const [note, setNote] = useState('');

    const handleConfirm = () => {
        onConfirm(note);
        setNote('');
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
            <DialogTitle fontWeight="bold">{t("Deny Refill Request","رفض طلب إعادة الصرف")}</DialogTitle>
            <DialogContent>
                <TextField
                    label={t("Reason for denial (optional)","سبب الرفض (اختياري)")}
                    value={note}
                    onChange={e => setNote(e.target.value)}
                    multiline
                    rows={3}
                    fullWidth
                    sx={{ mt: 1 }}
                />
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
                <Button onClick={onClose} color="inherit">{t("Cancel","إلغاء")}</Button>
                <Button onClick={handleConfirm} variant="contained" color="error" disabled={loading}>
                    {loading ? t("Denying…","جارٍ رفض الطلب…") : t("Deny Request","رفض الطلب")}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export const RefillQueuePage = () => {
    const { t, locale } = useLocale();
    const dispatch = useDispatch();
    const currentUser = useSelector(selectCurrentUser);
    const [statusFilter, setStatusFilter] = useState('pending');
    const [denyTarget, setDenyTarget] = useState(null);

    const { data: requests = [], isLoading } = useRefillRequests(statusFilter || undefined);
    const approveMutation = useApproveRefillRequest();
    const denyMutation = useDenyRefillRequest();

    const pendingCount = requests.filter(r => r.status === 'pending').length;

    const handleApprove = async (request) => {
        try {
            await approveMutation.mutateAsync({ requestId: request.id, reviewedBy: currentUser?.fullName });
            dispatch(showToast({ message: t(`Refill approved for ${request.medicationName}`, `تمت الموافقة على إعادة صرف ${request.medicationName}`), severity: 'success' }));
        } catch {
            dispatch(showToast({ message: t("Failed to approve refill", "تعذّرت الموافقة على إعادة الصرف"), severity: 'error' }));
        }
    };

    const handleDenyConfirm = async (reviewNote) => {
        try {
            await denyMutation.mutateAsync({
                requestId: denyTarget.id,
                reviewedBy: currentUser?.fullName,
                reviewNote,
            });
            dispatch(showToast({ message: t(`Refill denied for ${denyTarget.medicationName}`, `تم رفض إعادة صرف ${denyTarget.medicationName}`), severity: 'info' }));
        } catch {
            dispatch(showToast({ message: t("Failed to deny refill", "تعذّر رفض إعادة الصرف"), severity: 'error' }));
        } finally {
            setDenyTarget(null);
        }
    };

    return (
        <>
            <Helmet><title>{t("Refill Queue | SAKINAH","طلبات إعادة الصرف ｜ سكينة")}</title></Helmet>

            <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                <Box>
                    <Typography variant="h4" sx={{
                        fontWeight: "bold"
                    }}>{t("Prescription Refill Queue","طلبات إعادة صرف الوصفات")}</Typography>
                    <Typography variant="body2" sx={{
                        color: "text.secondary"
                    }}>{t("Review and action patient refill requests","راجع طلبات إعادة الصرف واتخذ الإجراء المناسب")} </Typography>
                </Box>
                {pendingCount > 0 && statusFilter === 'pending' && (
                    <Chip label={t(`Pending: ${new Intl.NumberFormat(locale).format(pendingCount)}`, `قيد الانتظار: ${new Intl.NumberFormat(locale).format(pendingCount)}`)} color="warning" variant="outlined" />
                )}
            </Box>

            <Paper elevation={0} sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2, mb: 3 }}>
                <ToggleButtonGroup
                    value={statusFilter}
                    exclusive
                    size="small"
                    onChange={(_, v) => { if (v !== null) setStatusFilter(v); }}
                >
                    <ToggleButton value="pending" sx={{ px: 2, fontSize: '0.75rem' }}>{t("Pending","قيد الانتظار")}</ToggleButton>
                    <ToggleButton value="approved" sx={{ px: 2, fontSize: '0.75rem' }}>{t("Approved","تمت الموافقة")}</ToggleButton>
                    <ToggleButton value="denied" sx={{ px: 2, fontSize: '0.75rem' }}>{t("Denied","مرفوض")}</ToggleButton>
                    <ToggleButton value="" sx={{ px: 2, fontSize: '0.75rem' }}>{t("All","الكل")}</ToggleButton>
                </ToggleButtonGroup>
            </Paper>

            <Paper elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                {isLoading ? (
                    <Box sx={{ p: 2 }}>
                        {[...Array(4)].map((_, i) => <Skeleton key={i} height={52} sx={{ mb: 0.5 }} />)}
                    </Box>
                ) : requests.length === 0 ? (
                    <Box sx={{ textAlign: 'center', py: 8, color: 'text.secondary' }}>
                        <Typography variant="body2">{t("No","لا")} {statusFilter || ''} {t("refill requests found.","طلبات إعادة صرف.")}</Typography>
                    </Box>
                ) : (
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 600, color: 'text.secondary' }}>{t("Patient","المريض")}</TableCell>
                                <TableCell sx={{ fontWeight: 600, color: 'text.secondary' }}>{t("Medication","الدواء")}</TableCell>
                                <TableCell sx={{ fontWeight: 600, color: 'text.secondary' }}>{t("Requested","تاريخ الطلب")}</TableCell>
                                <TableCell sx={{ fontWeight: 600, color: 'text.secondary' }}>{t("Requested By","مقدّم الطلب")}</TableCell>
                                <TableCell sx={{ fontWeight: 600, color: 'text.secondary' }}>{t("Status","الحالة")}</TableCell>
                                <TableCell sx={{ fontWeight: 600, color: 'text.secondary' }}>{t("Actions","الإجراءات")}</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {requests.map(req => (
                                <TableRow key={req.id} hover>
                                    <TableCell>
                                        <Typography variant="body2" sx={{
                                            fontWeight: 600
                                        }}>{req.patientName || req.patientId}</Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2">{req.medicationName || '—'}</Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2" sx={{
                                            color: "text.secondary"
                                        }}>
                                            {prescriptionDate(locale, req.requestedAt)}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2" sx={{
                                            color: "text.secondary"
                                        }}>{req.requestedBy || '—'}</Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            label={prescriptionValue(t, req.status)}
                                            size="small"
                                            color={STATUS_COLOR[req.status] ?? 'default'}
                                            sx={{ height: 20, fontSize: '0.65rem', textTransform: 'capitalize' }}
                                        />
                                        {req.status === 'denied' && req.reviewNote && (
                                            <Typography
                                                variant="caption"
                                                sx={{
                                                    color: "text.secondary",
                                                    display: 'block',
                                                    mt: 0.25
                                                }}>
                                                {req.reviewNote}
                                            </Typography>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        {req.status === 'pending' && (
                                            <Stack direction="row" spacing={1}>
                                                <Button
                                                    size="small"
                                                    variant="contained"
                                                    color="success"
                                                    startIcon={<CheckCircleOutlineIcon />}
                                                    onClick={() => handleApprove(req)}
                                                    disabled={approveMutation.isPending}
                                                    sx={{ fontSize: '0.7rem', py: 0.25 }}
                                                >{t("Approve","موافقة")} </Button>
                                                <Button
                                                    size="small"
                                                    variant="outlined"
                                                    color="error"
                                                    startIcon={<CancelOutlinedIcon />}
                                                    onClick={() => setDenyTarget(req)}
                                                    disabled={denyMutation.isPending}
                                                    sx={{ fontSize: '0.7rem', py: 0.25 }}
                                                >{t("Deny","رفض")} </Button>
                                            </Stack>
                                        )}
                                        {req.status !== 'pending' && (
                                            <Typography variant="caption" sx={{
                                                color: "text.secondary"
                                            }}>
                                                {req.reviewedBy ? `by ${req.reviewedBy}` : '—'}
                                                {req.reviewedAt && ` · ${prescriptionDate(locale, req.reviewedAt, { month: 'short', day: 'numeric' })}`}
                                            </Typography>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
            </Paper>

            <DenyDialog
                open={!!denyTarget}
                onClose={() => setDenyTarget(null)}
                onConfirm={handleDenyConfirm}
                loading={denyMutation.isPending}
            />
        </>
    );
};
