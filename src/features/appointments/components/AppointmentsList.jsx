import { appointmentDate, appointmentTime, appointmentStatus, appointmentType } from './appointmentLocale';
import { useLocale } from '@/shared/i18n';
import React, { useState, useCallback } from 'react';
import {
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    IconButton,
    Chip,
    Typography,
    Box,
    Tooltip,
    Checkbox,
    Button,
    CircularProgress,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import BlockIcon from '@mui/icons-material/Block';
import { useUpdateAppointment, useBulkUpdateAppointments, useNoShowRiskMap } from '../hooks/useAppointments';
import { useDispatch } from 'react-redux';
import { showToast } from '../../../shared/ui/uiSlice';
import { RISK_CHIP } from '../services/noShowRiskService';

const STATUS_COLOR = {
    completed: 'success',
    cancelled: 'error',
    'no-show': 'warning',
};

export const AppointmentsList = ({ appointments, onViewDetails }) => {
    const { t, locale } = useLocale();
    const dispatch = useDispatch();
    const updateMutation = useUpdateAppointment();
    const bulkMutation = useBulkUpdateAppointments();
    const riskMap = useNoShowRiskMap();

    const [selected, setSelected] = useState(new Set());

    // Only scheduled appointments can be bulk-actioned
    const scheduledIds = appointments.filter(a => a.status === 'scheduled').map(a => a.id);
    const allScheduledSelected = scheduledIds.length > 0 && scheduledIds.every(id => selected.has(id));
    const someSelected = selected.size > 0;

    const handleSelectAll = useCallback(() => {
        if (allScheduledSelected) {
            setSelected(new Set());
        } else {
            setSelected(new Set(scheduledIds));
        }
    }, [allScheduledSelected, scheduledIds]);

    const handleSelectOne = useCallback((id) => {
        setSelected(prev => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id);
            return next;
        });
    }, []);

    const handleQuickStatus = async (apt, status) => {
        try {
            await updateMutation.mutateAsync({ id: apt.id, data: { status } });
            dispatch(showToast({ message: t(`Appointment status: ${appointmentStatus(t, status)}`, `حالة الموعد: ${appointmentStatus(t, status)}`), severity: 'success' }));
        } catch {
            dispatch(showToast({ message: t("Failed to update status","تعذّر تحديث الحالة"), severity: 'error' }));
        }
    };

    const handleBulkAction = async (status) => {
        const ids = [...selected];
        try {
            await bulkMutation.mutateAsync({ ids, data: { status } });
            dispatch(showToast({
                message: t(
                    `Updated appointments: ${new Intl.NumberFormat(locale).format(ids.length)}`,
                    `عدد المواعيد المحدّثة: ${new Intl.NumberFormat(locale).format(ids.length)}`,
                ),
                severity: 'success',
            }));
            setSelected(new Set());
        } catch {
            dispatch(showToast({ message: t("Bulk update failed","تعذّر تحديث المواعيد المحددة"), severity: 'error' }));
        }
    };

    if (appointments.length === 0) {
        return (
            <Paper sx={{ p: 4, textAlign: 'center', color: 'text.secondary' }}>
                <Typography variant="h6">{t("No appointments found","لم يتم العثور على مواعيد")}</Typography>
                <Typography variant="body2">{t("Try adjusting your filters or book a new appointment.","جرّب تغيير عوامل التصفية أو احجز موعدًا جديدًا.")}</Typography>
            </Paper>
        );
    }

    return (
        <Box sx={{ position: 'relative' }}>
            <TableContainer component={Paper} elevation={0} sx={{ overflowX: 'auto', border: '1px solid', borderColor: 'divider' }}>
                <Table>
                    <TableHead sx={{ bgcolor: 'rgba(45, 149, 150, 0.05)' }}>
                        <TableRow>
                            <TableCell padding="checkbox">
                                <Tooltip title={allScheduledSelected ? t("Deselect all","إلغاء تحديد الكل") : t("Select all scheduled","تحديد كل المواعيد المجدولة")}>
                                    <Checkbox
                                        size="small"
                                        checked={allScheduledSelected}
                                        indeterminate={someSelected && !allScheduledSelected}
                                        onChange={handleSelectAll}
                                        disabled={scheduledIds.length === 0}
                                        aria-label={t("select all scheduled appointments","تحديد كل المواعيد المجدولة")}
                                    />
                                </Tooltip>
                            </TableCell>
                            <TableCell sx={{ fontWeight: 'bold' }}>{t("Patient","المريض")}</TableCell>
                            <TableCell sx={{ fontWeight: 'bold' }}>{t("Date & Time","التاريخ والوقت")}</TableCell>
                            <TableCell sx={{ fontWeight: 'bold' }}>{t("Type","النوع")}</TableCell>
                            <TableCell sx={{ fontWeight: 'bold' }}>{t("Status","الحالة")}</TableCell>
                            <TableCell sx={{ fontWeight: 'bold' }}>{t("Reason","السبب")}</TableCell>
                            <TableCell sx={{ textAlign: 'end', fontWeight: 'bold' }}>{t("Actions","الإجراءات")}</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {appointments.map((apt) => {
                            const isSelected = selected.has(apt.id);
                            const isScheduled = apt.status === 'scheduled';
                            return (
                                <TableRow
                                    key={apt.id}
                                    hover
                                    selected={isSelected}
                                    sx={{ '&.Mui-selected': { bgcolor: 'primary.50' } }}
                                >
                                    <TableCell padding="checkbox">
                                        <Checkbox
                                            size="small"
                                            checked={isSelected}
                                            onChange={() => handleSelectOne(apt.id)}
                                            disabled={!isScheduled}
                                            aria-label={t(`Select appointment for ${apt.patientName}`, `تحديد موعد ${apt.patientName}`)}
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="subtitle2" sx={{
                                            fontWeight: "bold"
                                        }}>
                                            {apt.patientName}
                                        </Typography>
                                        {(() => {
                                            const risk = riskMap[apt.patientId];
                                            if (!risk || risk.level === 'unknown' || risk.level === 'low') return null;
                                            const cfg = RISK_CHIP[risk.level];
                                            return (
                                                <Tooltip title={t(
                                                    `Demo scheduling summary: ${risk.stats.missed} of ${risk.stats.total} appointments missed`,
                                                    `ملخص جدولة تجريبي: لم يحضر ${risk.stats.missed} من أصل ${risk.stats.total}`,
                                                )}>
                                                    <Chip
                                                        label={t('Attendance history', 'سجل الحضور')}
                                                        color={cfg.color}
                                                        size="small"
                                                        sx={{ height: 16, fontSize: '0.6rem', mt: 0.25 }}
                                                    />
                                                </Tooltip>
                                            );
                                        })()}
                                    </TableCell>
                                    <TableCell>
                                        <Box>
                                            <Typography variant="body2">{appointmentDate(locale, apt.appointmentDate)}</Typography>
                                            <Typography variant="caption" sx={{
                                                color: "text.secondary"
                                            }}>
                                                {appointmentTime(locale, apt.startTime)} ({apt.duration} {t("min)","دقيقة)")} </Typography>
                                        </Box>
                                    </TableCell>
                                    <TableCell>
                                        <Chip label={appointmentType(t, apt.type)} size="small" variant="outlined" sx={{ textTransform: 'capitalize' }} />
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            label={appointmentStatus(t, apt.status)}
                                            size="small"
                                            color={STATUS_COLOR[apt.status] ?? 'primary'}
                                            sx={{ fontWeight: 'bold', textTransform: 'uppercase', fontSize: '0.65rem' }}
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2" sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                            {apt.reason}
                                        </Typography>
                                    </TableCell>
                                    <TableCell sx={{ textAlign: 'end' }}>
                                        <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'flex-end' }}>
                                            {isScheduled && (
                                                <>
                                                    <Tooltip title={t("Mark Complete","تعيين كمكتمل")}>
                                                        <IconButton
                                                            size="small"
                                                            color="success"
                                                            aria-label={t("mark complete","تعيين كمكتمل")}
                                                            disabled={updateMutation.isPending}
                                                            onClick={() => handleQuickStatus(apt, 'completed')}
                                                        >
                                                            <CheckCircleIcon fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                    <Tooltip title={t("Cancel Appointment","إلغاء الموعد")}>
                                                        <IconButton
                                                            size="small"
                                                            color="error"
                                                            aria-label={t("cancel appointment","إلغاء الموعد")}
                                                            disabled={updateMutation.isPending}
                                                            onClick={() => handleQuickStatus(apt, 'cancelled')}
                                                        >
                                                            <CancelIcon fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                </>
                                            )}
                                            <Tooltip title={t("View Details","عرض التفاصيل")}>
                                                <IconButton size="small" color="primary" aria-label={t("view details","عرض التفاصيل")} onClick={() => onViewDetails(apt)}>
                                                    <VisibilityIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                        </Box>
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Bulk action toolbar — appears when rows are selected */}
            {someSelected && (
                <Paper
                    elevation={4}
                    sx={{
                        position: 'sticky',
                        bottom: 16,
                        mt: 2,
                        p: 1.5,
                        display: 'flex',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 2,
                        bgcolor: 'primary.dark',
                        color: 'white',
                        borderRadius: 2,
                        zIndex: 10,
                    }}
                >
                    <Typography
                        variant="body2"
                        sx={{
                            fontWeight: "bold",
                            color: 'white',
                            flexGrow: 1
                        }}>
                        {t(`Selected appointments: ${new Intl.NumberFormat(locale).format(selected.size)}`, `المواعيد المحددة: ${new Intl.NumberFormat(locale).format(selected.size)}`)} </Typography>
                    <Button
                        size="small"
                        variant="contained"
                        color="success"
                        startIcon={bulkMutation.isPending ? <CircularProgress size={14} color="inherit" /> : <DoneAllIcon />}
                        disabled={bulkMutation.isPending}
                        onClick={() => handleBulkAction('completed')}
                        sx={{ bgcolor: 'success.main', '&:hover': { bgcolor: 'success.dark' } }}
                    >{t("Complete All","إكمال الكل")} </Button>
                    <Button
                        size="small"
                        variant="contained"
                        color="error"
                        startIcon={bulkMutation.isPending ? <CircularProgress size={14} color="inherit" /> : <BlockIcon />}
                        disabled={bulkMutation.isPending}
                        onClick={() => handleBulkAction('cancelled')}
                        sx={{ bgcolor: 'error.main', '&:hover': { bgcolor: 'error.dark' } }}
                    >{t("Cancel All","إلغاء الكل")} </Button>
                    <Button
                        size="small"
                        variant="outlined"
                        sx={{ color: 'white', borderColor: 'rgba(255,255,255,0.5)' }}
                        onClick={() => setSelected(new Set())}
                    >{t("Clear","مسح")} </Button>
                </Paper>
            )}
        </Box>
    );
};
