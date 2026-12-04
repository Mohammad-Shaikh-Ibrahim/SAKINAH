import { tokens } from '@/shared/theme/theme';
import { appointmentStatus, displayDate } from '../dashboardLabels';
import { useLocale } from '@/shared/i18n';
import React, { useMemo } from 'react';
import {
    Grid, Typography, Box, Paper, Button, Stack, Chip, Skeleton,
    Table, TableBody, TableCell, TableHead, TableRow, Avatar,
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import { format, startOfWeek, endOfWeek, addDays, eachDayOfInterval } from 'date-fns';
import { BarChart } from '@mui/x-charts/BarChart';
import { useAllAppointments } from '../../appointments/hooks/useAppointments';

const STATUS_COLOR = { scheduled: 'warning', completed: 'success', cancelled: 'error' };

export const ReceptionistDashboard = ({ user }) => {
    const { t, locale } = useLocale();
    const today     = useMemo(() => format(new Date(), 'yyyy-MM-dd'), []);
    const weekStart = useMemo(() => format(startOfWeek(new Date(), { weekStartsOn: 0 }), 'yyyy-MM-dd'), []);
    const weekEnd   = useMemo(() => format(endOfWeek(new Date(), { weekStartsOn: 0 }), 'yyyy-MM-dd'), []);

    const { data: todayApts = [], isLoading: aptsLoading } = useAllAppointments(today, today);
    const { data: weekApts  = [], isLoading: weekLoading  } = useAllAppointments(weekStart, weekEnd);

    const checkedIn  = useMemo(() => todayApts.filter(a => a.status === 'completed').length, [todayApts]);
    const waiting    = useMemo(() => todayApts.filter(a => a.status === 'scheduled').length, [todayApts]);
    const cancelled  = useMemo(() => todayApts.filter(a => a.status === 'cancelled').length, [todayApts]);
    const totalToday = todayApts.length;

    const weekDays = useMemo(() => {
        const start = startOfWeek(new Date(), { weekStartsOn: 0 });
        return eachDayOfInterval({ start, end: addDays(start, 6) });
    }, []);

    const weekChartData = useMemo(() => weekDays.map(day => {
        const dayStr = format(day, 'yyyy-MM-dd');
        return {
            label: displayDate(day, locale, { weekday: 'short' }),
            count: weekApts.filter(a => a.appointmentDate === dayStr && a.status !== 'cancelled').length,
        };
    }), [weekApts, weekDays, locale]);

    const weekTotal     = useMemo(() => weekApts.filter(a => a.status !== 'cancelled').length, [weekApts]);
    const weekCompleted = useMemo(() => weekApts.filter(a => a.status === 'completed').length, [weekApts]);

    const kpis = [
        { title: t("Today's Appointments", "مواعيد اليوم"), value: aptsLoading ? null : totalToday, icon: <CalendarTodayIcon />,      color: tokens.primary.main },
        { title: t("Checked In", "تم تسجيل الوصول"),           value: aptsLoading ? null : checkedIn,  icon: <CheckCircleOutlineIcon />, color: '#388e3c' },
        { title: t("Waiting", "في الانتظار"),              value: aptsLoading ? null : waiting,     icon: <HourglassEmptyIcon />,     color: '#f57c00' },
        { title: t("Cancellations Today", "الإلغاءات اليوم"),  value: aptsLoading ? null : cancelled,  icon: <CancelOutlinedIcon />,     color: '#d32f2f' },
    ];

    return (
        <>
            <title>{t("Dashboard | Sakinah", "لوحة التحكم | سكينة")}</title>

            {/* Banner */}
            <Paper sx={{ p: 3, mb: 3, background: 'linear-gradient(135deg, #1565c0 0%, #0d47a1 100%)', color: 'white', borderRadius: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                <Box>
                    <Typography variant="h5" sx={{ fontWeight: "bold" }} >
                        {t("Welcome,", "مرحبًا،")} {user?.fullName?.split(' ')[0]}.
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.85 }}>
                        {totalToday === 0 ? t("No appointments scheduled today.", "لا توجد مواعيد مجدولة اليوم.") : t(`Appointments across all doctors today: ${totalToday}.`, `عدد مواعيد اليوم لجميع الأطباء: ${totalToday}.`)}
                    </Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 2 }}>
                    <Button variant="contained" sx={{ bgcolor: 'white', color: '#0d47a1', fontWeight: 'bold' }} startIcon={<CalendarMonthIcon />} component={RouterLink} to="/dashboard/appointments">
                        {t("Book Appointment", "حجز موعد")}
                    </Button>
                    <Button variant="outlined" sx={{ borderColor: 'white', color: 'white', '&:hover': { borderColor: 'white', bgcolor: 'rgba(255,255,255,0.1)' } }} startIcon={<PersonAddIcon />} component={RouterLink} to="/dashboard/patients/new">
                        {t("Register Patient", "تسجيل مريض")}
                    </Button>
                </Box>
            </Paper>

            {/* KPI Row */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
                {kpis.map(({ title, value, icon, color }) => (
                    <Grid size={{ xs: 12, sm: 6, lg: 3 }} key={title}>
                        <Paper elevation={0} sx={{ p: 2, borderRadius: 3, border: '1px solid', borderColor: 'divider', height: '100%' }}>
                            <Stack direction="row" spacing={2} sx={{ alignItems: "center" }} >
                                <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: `${color}15`, color, display: 'flex', alignItems: 'center' }}>{icon}</Box>
                                <Box>
                                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: "medium" }} >{title}</Typography>
                                    {value === null ? <Skeleton width={60} /> : <Typography variant="h5" sx={{ fontWeight: "bold" }} >{value}</Typography>}
                                </Box>
                            </Stack>
                        </Paper>
                    </Grid>
                ))}
            </Grid>

            {/* Today's Full Schedule */}
            <Paper elevation={0} sx={{ p: 2, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="h6" sx={{ fontWeight: "bold" }} >{t("Today's Full Schedule", "جدول مواعيد اليوم")}</Typography>
                    <Button size="small" component={RouterLink} to="/dashboard/appointments">{t("Manage", "إدارة")}</Button>
                </Box>

                {aptsLoading ? (
                    [...Array(5)].map((_, i) => <Skeleton key={i} height={52} sx={{ mb: 0.5 }} />)
                ) : todayApts.length === 0 ? (
                    <Box sx={{ textAlign: 'center', py: 5, color: 'text.secondary' }}>
                        <Typography variant="body2">{t("No appointments scheduled for today.", "لا توجد مواعيد مجدولة لهذا اليوم.")}</Typography>
                        <Button variant="outlined" size="small" sx={{ mt: 2 }} component={RouterLink} to="/dashboard/appointments">
                            {t("Book First Appointment", "حجز أول موعد")}
                        </Button>
                    </Box>
                ) : (
                    <Box sx={{ overflowX: 'auto', maxWidth: '100%' }}>
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 600, color: 'text.secondary' }}>{t("Time", "الوقت")}</TableCell>
                                <TableCell sx={{ fontWeight: 600, color: 'text.secondary' }}>{t("Patient", "المريض")}</TableCell>
                                <TableCell sx={{ fontWeight: 600, color: 'text.secondary' }}>{t("Doctor", "الطبيب")}</TableCell>
                                <TableCell sx={{ fontWeight: 600, color: 'text.secondary' }}>{t("Type", "النوع")}</TableCell>
                                <TableCell sx={{ fontWeight: 600, color: 'text.secondary' }}>{t("Status", "الحالة")}</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {[...todayApts]
                                .sort((a, b) => (a.startTime ?? '').localeCompare(b.startTime ?? ''))
                                .map(apt => (
                                    <TableRow key={apt.id} hover>
                                        <TableCell>
                                            <Typography variant="body2" sx={{ fontWeight: 600 }} >{apt.startTime}</Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }} >
                                                <Avatar sx={{ width: 30, height: 30, fontSize: '0.75rem', bgcolor: 'primary.light', color: 'primary.dark' }}>
                                                    {apt.patientName ? apt.patientName[0] : 'P'}
                                                </Avatar>
                                                <Typography variant="body2">{apt.patientName || apt.patientId}</Typography>
                                            </Stack>
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2" color="text.secondary">{apt.doctorName || '—'}</Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2" color="text.secondary">{apt.type || '—'}</Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={appointmentStatus(apt.status, t)}
                                                size="small"
                                                color={STATUS_COLOR[apt.status] ?? 'default'}
                                                sx={{ height: 20, fontSize: '0.65rem' }}
                                            />
                                        </TableCell>
                                    </TableRow>
                                ))}
                        </TableBody>
                    </Table>
                </Box>
                )}
            </Paper>

            {/* Weekly Workload */}
            <Paper elevation={0} sx={{ p: 2, borderRadius: 3, border: '1px solid', borderColor: 'divider', mt: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Typography variant="h6" sx={{ fontWeight: "bold" }} >{t("This Week's Workload", "عبء العمل هذا الأسبوع")}</Typography>
                    <Typography variant="caption" color="text.secondary">{weekCompleted}/{weekTotal} {t("completed", "مكتمل")}</Typography>
                </Box>
                {weekLoading ? (
                    <Skeleton variant="rectangular" height={160} sx={{ borderRadius: 2 }} />
                ) : (
                    <BarChart
                        height={160}
                        xAxis={[{ data: weekChartData.map(d => d.label), scaleType: 'band' }]}
                        series={[{ data: weekChartData.map(d => d.count), color: '#1565c0', label: t("Appointments", "المواعيد") }]}
                        margin={{ top: 10, bottom: 30, left: 30, right: 10 }}
                        slotProps={{ legend: { hidden: true } }}
                    />
                )}
            </Paper>
        </>
    );
};
