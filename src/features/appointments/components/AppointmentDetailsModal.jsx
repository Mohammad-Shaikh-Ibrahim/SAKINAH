import { tokens } from '@/shared/theme/theme';
import { appointmentDate, appointmentTime, appointmentStatus, appointmentType } from './appointmentLocale';
import { useLocale } from '@/shared/i18n';
import React, { useState } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
    Box,
    TextField,
    Avatar,
    IconButton,
    Alert,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import EditIcon from '@mui/icons-material/Edit';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import { Button as LoadingButton } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useUpdateAppointment } from '../hooks/useAppointments';
import {
    InfoGrid,
    InfoItem,
    DetailLabel,
    DetailValue,
    StatusBadge,
    PatientCardWrapper,
    SectionHeader
} from '../../../shared/ui/DetailsLayout';
import { ModalContentWrapper } from '../../../shared/ui/FormLayouts';

export const AppointmentDetailsModal = ({ open, onClose, appointment, onEdit }) => {
    const { t, locale } = useLocale();
    const updateMutation = useUpdateAppointment();
    const [cancelReason, setCancelReason] = useState('');
    const [isCancelling, setIsCancelling] = useState(false);

    if (!appointment) return null;

    const handleStatusUpdate = async (status) => {
        try {
            const updates = { status };
            if (status === 'cancelled') {
                updates.cancellationReason = cancelReason;
            }
            await updateMutation.mutateAsync({ id: appointment.id, data: updates });
            onClose();
        } catch (error) {
            console.error('Failed to update status:', error);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'completed': return 'success';
            case 'cancelled': return 'error';
            case 'no-show': return 'warning';
            default: return 'primary';
        }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            {/* 2) Header: Status, ID, Title, Close */}
            <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <StatusBadge
                        label={appointmentStatus(t, appointment.status)}
                        color={getStatusColor(appointment.status)}
                    />
                    <Typography
                        variant="caption"
                        sx={{
                            color: "text.secondary",
                            fontFamily: 'monospace'
                        }}>
                        #{appointment.id.slice(0, 8)}
                    </Typography>
                </Box>
                <IconButton onClick={onClose} size="small" aria-label={t("Close", "إغلاق")}>
                    <CloseIcon />
                </IconButton>
            </DialogTitle>

            <Box
                sx={{
                    px: 3,
                    pb: 1
                }}>
                <Typography variant="h5" sx={{
                    fontWeight: "bold"
                }}>{t("Appointment Details","تفاصيل الموعد")}</Typography>
            </Box>

            <DialogContent dividers>
                <ModalContentWrapper>
                    <InfoGrid>
                        {/* Section 1: Patient & Date */}
                        <InfoItem fullWidth>
                            <PatientCardWrapper elevation={0}>
                                <Avatar
                                    sx={{ bgcolor: tokens.primary.main, width: 48, height: 48 }}
                                >
                                    {appointment.patientName?.charAt(0) || 'P'}
                                </Avatar>
                                <Box sx={{ flexGrow: 1 }}>
                                    <Typography
                                        variant="subtitle2"
                                        sx={{
                                            color: "text.secondary",
                                            textTransform: "uppercase",
                                            fontSize: "0.75rem",
                                            fontWeight: "bold"
                                        }}>{t("Patient","المريض")} </Typography>
                                    <Typography
                                        variant="h6"
                                        sx={{
                                            fontWeight: "bold",
                                            lineHeight: 1.2
                                        }}>
                                        {appointment.patientName}
                                    </Typography>
                                    <Button
                                        component={RouterLink}
                                        to={`/dashboard/patients/${appointment.patientId}`}
                                        variant="text"
                                        size="small"
                                        sx={{
                                            p: 0,
                                            minWidth: 0,
                                            mt: 0.5,
                                            textTransform: 'none',
                                            fontSize: '0.85rem',
                                            color: tokens.primary.main,
                                            '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' }
                                        }}
                                    >{t("View Full Record","عرض السجل الكامل")} </Button>
                                </Box>
                            </PatientCardWrapper>
                        </InfoItem>

                        <InfoItem>
                            <DetailLabel>{t("Date","التاريخ")}</DetailLabel>
                            <DetailValue>{appointmentDate(locale, appointment.appointmentDate)}</DetailValue>
                        </InfoItem>

                        {/* Section 2: Time & Type */}
                        <InfoItem>
                            <DetailLabel>{t("Time & Duration","الوقت والمدة")}</DetailLabel>
                            <DetailValue>
                                {appointmentTime(locale, appointment.startTime)} - {appointmentTime(locale, appointment.endTime)}
                                <Typography
                                    component="span"
                                    variant="body2"
                                    sx={{
                                        color: "text.secondary",
                                        marginInlineStart: 1
                                    }}>
                                    ({appointment.duration} {t("min)","دقيقة)")} </Typography>
                            </DetailValue>
                        </InfoItem>

                        <InfoItem>
                            <DetailLabel>{t("Type","النوع")}</DetailLabel>
                            <DetailValue sx={{ textTransform: 'capitalize' }}>{appointmentType(t, appointment.type)}</DetailValue>
                        </InfoItem>

                        {/* Section 3: Reason & Notes */}
                        <InfoItem fullWidth>
                            <SectionHeader>
                                <Typography
                                    variant="caption"
                                    sx={{
                                        fontWeight: "bold",
                                        color: "text.secondary"
                                    }}>{t("CLINICAL INFORMATION","المعلومات السريرية")}</Typography>
                            </SectionHeader>
                        </InfoItem>

                        <InfoItem fullWidth>
                            <DetailLabel>{t("Reason for Visit","سبب الزيارة")}</DetailLabel>
                            <DetailValue>{appointment.reason}</DetailValue>
                        </InfoItem>

                        {appointment.notes && (
                            <InfoItem fullWidth>
                                <DetailLabel>{t("Clinical Notes","الملاحظات السريرية")}</DetailLabel>
                                <DetailValue sx={{ whiteSpace: 'pre-wrap' }}>{appointment.notes}</DetailValue>
                            </InfoItem>
                        )}

                        {/* Section 4: Status Specific */}
                        {appointment.status === 'cancelled' && appointment.cancellationReason && (
                            <InfoItem fullWidth>
                                <Alert severity="error" icon={<CancelIcon fontSize="inherit" />}>
                                    <Typography variant="subtitle2" sx={{
                                        fontWeight: "bold"
                                    }}>{t("Cancellation Reason","سبب الإلغاء")}</Typography>
                                    <Typography variant="body2">{appointment.cancellationReason}</Typography>
                                </Alert>
                            </InfoItem>
                        )}

                        {isCancelling && (
                            <InfoItem fullWidth>
                                <TextField
                                    fullWidth
                                    label={t("Reason for Cancellation","سبب الإلغاء")}
                                    multiline
                                    rows={2}
                                    value={cancelReason}
                                    onChange={(e) => setCancelReason(e.target.value)}
                                    required
                                    autoFocus
                                    placeholder={t("Please provide a reason...","يرجى كتابة السبب…")}
                                />
                            </InfoItem>
                        )}

                    </InfoGrid>
                </ModalContentWrapper>
            </DialogContent>

            {/* 3) Footer Actions */}
            <DialogActions sx={{ px: 3, py: 2.5, justifyContent: 'flex-end', gap: 1.5 }}>
                {isCancelling ? (
                    <>
                        <Button
                            onClick={() => setIsCancelling(false)}
                            color="inherit"
                            variant="outlined"
                        >{t("Back","رجوع")} </Button>
                        <LoadingButton
                            variant="contained"
                            color="error"
                            onClick={() => handleStatusUpdate('cancelled')}
                            disabled={!cancelReason.trim()}
                            loading={updateMutation.isPending}
                        >{t("Confirm Cancel","تأكيد الإلغاء")} </LoadingButton>
                    </>
                ) : (
                    <>
                        {appointment.status === 'scheduled' && (
                            <>
                                <Button
                                    variant="outlined"
                                    color="error"
                                    onClick={() => setIsCancelling(true)}
                                >{t("Cancel","إلغاء")} </Button>
                                <Button
                                    variant="outlined"
                                    startIcon={<EditIcon />}
                                    onClick={onEdit}
                                >{t("Edit","تعديل")} </Button>
                                <LoadingButton
                                    variant="contained"
                                    color="primary" // Primary is teal?
                                    startIcon={<CheckCircleIcon />}
                                    onClick={() => handleStatusUpdate('completed')}
                                    loading={updateMutation.isPending}
                                    sx={{ bgcolor: tokens.primary.main, '&:hover': { bgcolor: tokens.primary.dark } }}
                                >{t("Mark Complete","تعيين كمكتمل")} </LoadingButton>
                            </>
                        )}

                        {(appointment.status === 'completed' || appointment.status === 'cancelled' || appointment.status === 'no-show') && (
                            <Button onClick={onClose} variant="outlined" color="inherit">{t("Close","إغلاق")}</Button>
                        )}
                    </>
                )}
            </DialogActions>
        </Dialog>
    );
};
