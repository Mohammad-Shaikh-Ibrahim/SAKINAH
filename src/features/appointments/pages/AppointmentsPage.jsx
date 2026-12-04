import { tokens } from '@/shared/theme/theme';
import { useLocale } from '@/shared/i18n';
import { useState, useMemo } from 'react';
import {
    Box,
    Typography,
    Button,
    Container,
    ToggleButton,
    ToggleButtonGroup,
    LinearProgress,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CalendarViewMonthIcon from '@mui/icons-material/CalendarViewMonth';
import ListIcon from '@mui/icons-material/List';
import { Helmet } from 'react-helmet-async';
import { useAppointments } from '../hooks/useAppointments';
import { AppointmentCalendar } from '../components/AppointmentCalendar';
import { AppointmentsList } from '../components/AppointmentsList';
import { AppointmentFormModal } from '../components/AppointmentFormModal';
import { AppointmentDetailsModal } from '../components/AppointmentDetailsModal';
import PermissionGuard from '../../users/components/PermissionGuard';
import { usePermissions } from '../../users/hooks/usePermissions';
import { ar, enUS } from 'date-fns/locale';
import {
    startOfMonth, endOfMonth,
    startOfWeek, endOfWeek,
    startOfDay, endOfDay,
    format
} from 'date-fns';

export const AppointmentsPage = () => {
    const { t, isRTL } = useLocale();
    const { hasPermission } = usePermissions();
    const canBook = hasPermission('appointments.create');
    // Page Display Mode: 'calendar' or 'list'
    const [displayMode, setDisplayMode] = useState('calendar');

    // Calendar Control State
    const [date, setDate] = useState(new Date());
    const [calendarView, setCalendarView] = useState('month'); // month, week, day, agenda

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);
    const [selectedAppointment, setSelectedAppointment] = useState(null);
    const [selectedSlot, setSelectedSlot] = useState(null);

    const range = useMemo(() => {
        const interval = calendarView === 'week' ? [startOfWeek, endOfWeek] :
            calendarView === 'day' ? [startOfDay, endOfDay] : [startOfMonth, endOfMonth];
        return {
            start: format(interval[0](date, { locale: isRTL ? ar : enUS }), 'yyyy-MM-dd'),
            end: format(interval[1](date, { locale: isRTL ? ar : enUS }), 'yyyy-MM-dd'),
        };
    }, [date, calendarView, isRTL]);

    const { data: appointments = [], isLoading } = useAppointments(range.start, range.end);

    const handleDisplayModeChange = (_event, nextMode) => {
        if (nextMode !== null) {
            setDisplayMode(nextMode);
        }
    };

    const handleSelectEvent = (event) => {
        setSelectedAppointment(event.resource);
        setIsDetailsOpen(true);
    };

    const handleSelectSlot = (slotInfo) => {
        setSelectedAppointment(null);
        setSelectedSlot({
            date: format(slotInfo.start, 'yyyy-MM-dd'),
            time: slotInfo.action === 'select' && calendarView !== 'month'
                ? format(slotInfo.start, 'HH:mm') : undefined,
        });
        setIsFormOpen(true);
    };

    const handleEdit = () => {
        setIsDetailsOpen(false);
        setIsFormOpen(true);
    };

    return (
        <Container maxWidth="xl">
            <Helmet>
                <title>{t("Appointments | Sakinah","المواعيد ｜ سكينة")}</title>
            </Helmet>

            <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                <Box>
                    <Typography variant="h4" sx={{
                        fontWeight: "bold"
                    }}>{t("Appointments","المواعيد")}</Typography>
                    <Typography variant="body2" sx={{
                        color: "text.secondary"
                    }}>{t("Manage your schedule and patient bookings","نظّم جدولك وحجوزات المرضى")} </Typography>
                </Box>

                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
                    <ToggleButtonGroup
                        aria-label={t("Appointment view", "طريقة عرض المواعيد")}
                        value={displayMode}
                        exclusive
                        onChange={handleDisplayModeChange}
                        size="small"
                        sx={{ bgcolor: 'background.paper' }}
                    >
                        <ToggleButton value="calendar">
                            <CalendarViewMonthIcon sx={{ marginInlineEnd: 1 }} /> {t("Calendar","التقويم")} </ToggleButton>
                        <ToggleButton value="list">
                            <ListIcon sx={{ marginInlineEnd: 1 }} /> {t("List","القائمة")} </ToggleButton>
                    </ToggleButtonGroup>

                    <PermissionGuard permission="appointments.create">
                        <Button
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={() => { setSelectedAppointment(null); setSelectedSlot(null); setIsFormOpen(true); }}
                            sx={{
                                minHeight: 42,
                                px: 3,
                                borderRadius: '8px',
                                bgcolor: tokens.primary.main,
                                '&:hover': { bgcolor: tokens.primary.dark }
                            }}
                        >{t("Book Appointment","حجز موعد")} </Button>
                    </PermissionGuard>
                </Box>
            </Box>

            <Box sx={{ position: 'relative', minWidth: 0 }}>
                {isLoading && <LinearProgress aria-label={t("Loading appointments", "جارٍ تحميل المواعيد")} />}
                {displayMode === 'calendar' ? (
                    <AppointmentCalendar
                        appointments={appointments}
                        onSelectEvent={handleSelectEvent}
                        onSelectSlot={canBook ? handleSelectSlot : undefined}
                        // Controlled State
                        date={date}
                        view={calendarView}
                        onNavigate={setDate}
                        onView={setCalendarView}
                    />
                ) : (
                    <AppointmentsList
                        appointments={appointments}
                        onViewDetails={(apt) => { setSelectedAppointment(apt); setIsDetailsOpen(true); }}
                    />
                )}
            </Box>

            <AppointmentFormModal
                open={isFormOpen}
                onClose={() => setIsFormOpen(false)}
                appointment={selectedAppointment}
                initialDate={selectedSlot?.date}
                initialTime={selectedSlot?.time}
            />

            <AppointmentDetailsModal
                open={isDetailsOpen}
                onClose={() => setIsDetailsOpen(false)}
                appointment={selectedAppointment}
                onEdit={handleEdit}
            />
        </Container>
    );
};
