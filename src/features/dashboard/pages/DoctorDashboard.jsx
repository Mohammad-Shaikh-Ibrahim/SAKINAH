import { tokens } from '@/shared/theme/theme';
import { appointmentStatus, displayDate } from '../dashboardLabels';
import { useLocale } from '@/shared/i18n';
import React, { useMemo } from 'react';
import {
    Grid, Typography, Box, Paper, Button, Stack, Divider,
    List, ListItem, ListItemText, ListItemAvatar, Avatar,
    Chip, Skeleton, Table, TableBody, TableCell, TableRow,
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import PeopleIcon from '@mui/icons-material/People';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import MedicationIcon from '@mui/icons-material/Medication';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { format, startOfWeek, endOfWeek, addDays, eachDayOfInterval } from 'date-fns';
import { BarChart } from '@mui/x-charts/BarChart';
import { useAppointments } from '../../appointments/hooks/useAppointments';
import { usePatients } from '../../patients/api/usePatients';
import { useAllPrescriptions } from '../../prescriptions/hooks/usePrescriptions';

const STATUS_COLOR = { scheduled: 'warning', completed: 'success', cancelled: 'error' };

function getGreeting(t) {
    const hour = new Date().getHours();
    if (hour < 12) return t('Good morning', 'صباح الخير');
    if (hour < 17) return t('Good afternoon', 'مساء الخير');
    return t('Good evening', 'مساء الخير');
}

export const DoctorDashboard = ({ user }) => {
    const { t, locale } = useLocale();
    const today = useMemo(() => format(new Date(), 'yyyy-MM-dd'), []);
    const weekStart = useMemo(() => format(startOfWeek(new Date(), { weekStartsOn: 0 }), 'yyyy-MM-dd'), []);
    const weekEnd   = useMemo(() => format(endOfWeek(new Date(), { weekStartsOn: 0 }), 'yyyy-MM-dd'), []);

    const { data: todayApts = [],   isLoading: aptsLoading  } = useAppointments(today, today);
    const { data: weekApts  = [],   isLoading: weekLoading  } = useAppointments(weekStart, weekEnd);
    const { data: patientsData,      isLoading: patientsLoading } = usePatients();
    const { data: allRx = [],        isLoading: rxLoading    } = useAllPrescriptions();

    const activeApts = useMemo(() =>
        [...todayApts].filter(a => a.status !== 'cancelled').sort((a, b) => (a.startTime ?? '').localeCompare(b.startTime ?? '')),
        [todayApts]
    );

    const completedToday = useMemo(() => todayApts.filter(a => a.status === 'completed').length, [todayApts]);
    const completionRate = activeApts.length > 0 ? Math.round((completedToday / activeApts.length) * 100) : 0;

    // Doctor's own prescriptions (active), most recent first
    const myRx = useMemo(() =>
        allRx.filter(rx => rx.doctorId === user?.id).slice(0, 5),
        [allRx, user?.id]
    );
    const pendingRxCount = useMemo(() =>
        allRx.filter(rx => rx.doctorId === user?.id && rx.status === 'active').length,
        [allRx, user?.id]
    );

    const totalPatients = patientsData?.total ?? '—';

    // Weekly workload chart data
    const weekDays = useMemo(() => {
        const start = startOfWeek(new Date(), { weekStartsOn: 0 });
        return eachDayOfInterval({ start, end: addDays(start, 6) });
    }, []);

    const weekChartData = useMemo(() => {
        return weekDays.map(day => {
            const dayStr = format(day, 'yyyy-MM-dd');
            const count = weekApts.filter(a => a.appointmentDate === dayStr && a.status !== 'cancelled').length;
            return { label: displayDate(day, locale, { weekday: 'short' }), count };
        });
    }, [weekApts, weekDays, locale]);

    const weekTotal = useMemo(() => weekApts.filter(a => a.status !== 'cancelled').length, [weekApts]);
    const weekCompleted = useMemo(() => weekApts.filter(a => a.status === 'completed').length, [weekApts]);

    return (
        <>
            <title>{t("Dashboard | Sakinah", "لوحة التحكم | سكينة")}</title>

            {/* Banner */}
            <Paper sx={{ p: 3, mb: 3, background: 'linear-gradient(135deg, var(--sk-primary) 0%, var(--sk-hover) 100%)', color: 'white', borderRadius: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                <Box>
                    <Typography variant="h5" sx={{ fontWeight: "bold" }} >
                        {getGreeting(t)}{t(", Dr.", "، د.")} {user?.fullName?.split(' ').pop()}.
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.85 }}>
                        {activeApts.length === 0 ? t("No appointments scheduled today.", "لا توجد مواعيد مجدولة اليوم.") : t(`Scheduled patients today: ${activeApts.length}.`, `عدد المرضى المُجدولين اليوم: ${activeApts.length}.`)}
                    </Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 2 }}>
                    <Button variant="contained" sx={{ bgcolor: 'white', color: 'var(--sk-hover)', fontWeight: 'bold' }} startIcon={<PersonAddIcon />} component={RouterLink} to="/dashboard/patients/new">
                        {t("New Patient", "مريض جديد")}
                    </Button>
                    <Button variant="outlined" sx={{ borderColor: 'white', color: 'white', '&:hover': { borderColor: 'white', bgcolor: 'rgba(255,255,255,0.1)' } }} startIcon={<CalendarMonthIcon />} component={RouterLink} to="/dashboard/appointments">
                        {t("My Schedule", "جدول مواعيدي")}
                    </Button>
                </Box>
            </Paper>

            {/* KPI Row */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
                {[
                    { title: t("Today's Patients", "مرضى اليوم"),    value: aptsLoading     ? null : activeApts.length,  icon: <CalendarTodayIcon />,       color: tokens.primary.main },
                    { title: t("My Total Patients", "إجمالي مرضاي"),   value: patientsLoading ? null : totalPatients,      icon: <PeopleIcon />,              color: '#1976d2' },
                    { title: t("Active Prescriptions", "الوصفات النشطة"),value: rxLoading       ? null : pendingRxCount,     icon: <MedicationIcon />,          color: '#7b1fa2' },
                    { title: t("Completion Rate", "نسبة الإنجاز"),     value: aptsLoading     ? null : `${completionRate}%`, icon: <CheckCircleOutlineIcon />, color: '#f57c00' },
                ].map(({ title, value, icon, color }) => (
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

            {/* Main Widgets */}
            <Grid container spacing={3}>
                {/* Today's Patient Queue */}
                <Grid size={{ xs: 12, md: 6 }}>
                    <Paper elevation={0} sx={{ p: 2, borderRadius: 3, border: '1px solid', borderColor: 'divider', height: '100%' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                            <Typography variant="h6" sx={{ fontWeight: "bold" }} >{t("Today's Queue", "قائمة انتظار اليوم")}</Typography>
                            <Button size="small" component={RouterLink} to="/dashboard/appointments">{t("Full Schedule", "الجدول الكامل")}</Button>
                        </Box>
                        {aptsLoading ? (
                            [...Array(3)].map((_, i) => <Skeleton key={i} height={60} sx={{ mb: 1 }} />)
                        ) : activeApts.length === 0 ? (
                            <Box sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
                                <Typography variant="body2">{t("No appointments today.", "لا توجد مواعيد اليوم.")}</Typography>
                            </Box>
                        ) : (
                            <List dense disablePadding sx={{ maxHeight: 320, overflow: 'auto' }}>
                                {activeApts.map(apt => (
                                    <React.Fragment key={apt.id}>
                                        <ListItem disablePadding sx={{ py: 0.75 }}>
                                            <ListItemAvatar>
                                                <Avatar sx={{ bgcolor: 'primary.light', color: 'primary.dark', width: 36, height: 36, fontSize: '0.9rem' }}>
                                                    {apt.patientName ? apt.patientName[0] : 'P'}
                                                </Avatar>
                                            </ListItemAvatar>
                                            <ListItemText
                                                primary={<Typography variant="body2" sx={{ fontWeight: 600 }} >{apt.patientName || apt.patientId}</Typography>}
                                                secondary={
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.25 }}>
                                                        <AccessTimeIcon sx={{ fontSize: 12 }} />
                                                        <Typography variant="caption">{apt.startTime}</Typography>
                                                        <Chip label={appointmentStatus(apt.status, t)} size="small" color={STATUS_COLOR[apt.status] ?? 'default'} sx={{ height: 18, fontSize: '0.6rem' }} />
                                                    </Box>
                                                }
                                            />
                                        </ListItem>
                                        <Divider component="li" />
                                    </React.Fragment>
                                ))}
                            </List>
                        )}
                    </Paper>
                </Grid>

                {/* Recent Prescriptions */}
                <Grid size={{ xs: 12, md: 6 }}>
                    <Paper elevation={0} sx={{ p: 2, borderRadius: 3, border: '1px solid', borderColor: 'divider', height: '100%' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                            <Typography variant="h6" sx={{ fontWeight: "bold" }} >{t("Recent Prescriptions", "آخر الوصفات")}</Typography>
                            <Button size="small" component={RouterLink} to="/dashboard/prescriptions">{t("View All", "عرض الكل")}</Button>
                        </Box>
                        {rxLoading ? (
                            [...Array(3)].map((_, i) => <Skeleton key={i} height={48} sx={{ mb: 1 }} />)
                        ) : myRx.length === 0 ? (
                            <Box sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
                                <Typography variant="body2">{t("No prescriptions written yet.", "لم تُنشأ أي وصفات بعد.")}</Typography>
                            </Box>
                        ) : (
                            <Box sx={{ overflowX: 'auto', maxWidth: '100%' }}>
                    <Table size="small">
                                <TableBody>
                                    {myRx.map(rx => (
                                        <TableRow key={rx.id} hover component={RouterLink} to={`/dashboard/prescriptions/${rx.id}`} sx={{ textDecoration: 'none' }}>
                                            <TableCell sx={{ py: 1 }}>
                                                <Typography variant="body2" sx={{ fontWeight: 600 }}  noWrap>{rx.patientId}</Typography>
                                                <Typography variant="caption" color="text.secondary">{rx.prescriptionDate ? format(new Date(rx.prescriptionDate), 'MMM d, yyyy') : '—'}</Typography>
                                            </TableCell>
                                            <TableCell sx={{ py: 1 }}>
                                                <Typography variant="caption" noWrap>{rx.medications?.[0]?.name ?? '—'}{rx.medications?.length > 1 ? ` +${rx.medications.length - 1}` : ''}</Typography>
                                            </TableCell>
                                            <TableCell sx={{ py: 1 }} align="right">
                                                <Chip label={rx.status} size="small" color={rx.status === 'active' ? 'success' : 'default'} variant="outlined" sx={{ height: 20, fontSize: '0.65rem' }} />
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                </Box>
                        )}
                    </Paper>
                </Grid>
            </Grid>

            {/* Weekly Workload */}
            <Paper elevation={0} sx={{ p: 2, borderRadius: 3, border: '1px solid', borderColor: 'divider', mt: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Typography variant="h6" sx={{ fontWeight: "bold" }} >{t("This Week's Workload", "عبء العمل هذا الأسبوع")}</Typography>
                    <Box sx={{ display: 'flex', gap: 2 }}>
                        <Typography variant="caption" color="text.secondary">{weekCompleted}/{weekTotal} {t("completed", "مكتمل")}</Typography>
                    </Box>
                </Box>
                {weekLoading ? (
                    <Skeleton variant="rectangular" height={160} sx={{ borderRadius: 2 }} />
                ) : (
                    <BarChart
                        height={160}
                        xAxis={[{ data: weekChartData.map(d => d.label), scaleType: 'band' }]}
                        series={[{ data: weekChartData.map(d => d.count), color: tokens.primary.main, label: t("Appointments", "المواعيد") }]}
                        margin={{ top: 10, bottom: 30, left: 30, right: 10 }}
                        slotProps={{ legend: { hidden: true } }}
                    />
                )}
            </Paper>
        </>
    );
};
