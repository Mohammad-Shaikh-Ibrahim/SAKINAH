import { tokens } from '@/shared/theme/theme';
import { useLocale } from '@/shared/i18n';
import React from 'react';
import { Grid, Paper, Typography, Box, Stack, useTheme } from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';

const StatCard = ({ title, value, icon: Icon, color, trend }) => {
    const { t } = useLocale();
    const theme = useTheme();

    return (
        <Paper
            elevation={0}
            sx={{
                p: 2,
                borderRadius: 3,
                border: '1px solid',
                borderColor: 'divider',
                height: '100%',
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: theme.shadows[4],
                }
            }}
        >
            <Stack direction="row" spacing={2} sx={{ alignItems: "center" }} >
                <Box
                    sx={{
                        p: 1.5,
                        borderRadius: 2,
                        bgcolor: `${color}15`,
                        color: color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                >
                    <Icon />
                </Box>
                <Box>
                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: "medium" }} >
                        {title}
                    </Typography>
                    <Typography variant="h5" sx={{ fontWeight: "bold" }} >
                        {value}
                    </Typography>
                    {trend && (
                        <Typography
                            variant="caption"
                            sx={{
                                color: trend > 0 ? 'success.main' : 'error.main',
                                display: 'flex',
                                alignItems: 'center',
                                mt: 0.5,
                                fontWeight: 'bold'
                            }}
                        >
                            <TrendingUpIcon fontSize="inherit" sx={{ mr: 0.5 }} />
                            {trend > 0 ? '+' : ''}{trend}{t("% from last month", "٪ مقارنة بالشهر الماضي")}
                        </Typography>
                    )}
                </Box>
            </Stack>
        </Paper>
    );
};

export const StatsOverview = ({ stats }) => {
    const { t } = useLocale();
    if (!stats) return null;

    const items = [
        {
            title: t("Total Patients", "إجمالي المرضى"),
            value: stats.totalPatients,
            icon: PeopleIcon,
            color: tokens.primary.main,
        },
        {
            title: t("Today's Appointments", "مواعيد اليوم"),
            value: stats.todaysAppointments,
            icon: CalendarTodayIcon,
            color: '#1976d2',
        },
        {
            title: t("Weekly Growth", "النمو الأسبوعي"),
            value: stats.newPatientsThisWeek,
            icon: TrendingUpIcon,
            color: '#388e3c',
        },
        {
            title: t("Completion Rate", "نسبة الإنجاز"),
            value: `${stats.completionRate}%`,
            icon: CheckCircleOutlineIcon,
            color: '#f57c00',
        }
    ];

    return (
        <Grid container spacing={2}>
            {items.map((item, index) => (
                <Grid size={{ xs: 12, sm: 6, lg: 3 }} key={index}>
                    <StatCard {...item} />
                </Grid>
            ))}
        </Grid>
    );
};
