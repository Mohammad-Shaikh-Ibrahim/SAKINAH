import { useLocale } from '@/shared/i18n';
import React from 'react';
import { Box, Typography, Stack, CircularProgress, Alert, Divider, Skeleton, Grid } from '@mui/material';
import { StatsOverview } from './StatsOverview';
import { DemographicsCharts } from './DemographicsCharts';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../../auth/store/authSlice';
import { useGeneralStats, usePatientDemographics } from '../hooks/useAnalytics';

export const AnalyticsWidget = () => {
    const { t } = useLocale();
    const user = useSelector(selectCurrentUser);

    const {
        data: stats,
        isLoading: isStatsLoading,
        isError: isStatsError
    } = useGeneralStats(user?.id);

    const {
        data: demographics,
        isLoading: isDemoLoading,
        isError: isDemoError
    } = usePatientDemographics(user?.id);

    const isLoading = isStatsLoading || isDemoLoading;
    const isError = isStatsError || isDemoError;

    if (isLoading) {
        return (
            <Box sx={{ p: 2 }}>
                <Typography variant="h6"  sx={{ fontWeight: "bold", mb: 2 }}>{t("Clinic Overview", "نظرة عامة على العيادة")}</Typography>
                <Grid container spacing={2} sx={{ mb: 4 }}>
                    {[...Array(4)].map((_, i) => (
                        <Grid size={{ xs: 12, sm: 6, md: 3 }} key={i}>
                            <Skeleton variant="rectangular" height={100} sx={{ borderRadius: 2 }} />
                        </Grid>
                    ))}
                </Grid>
                <Skeleton variant="rectangular" height={300} sx={{ borderRadius: 2 }} />
            </Box>
        );
    }

    if (isError) {
        return (
            <Alert severity="error" variant="outlined" sx={{ my: 2 }}>
                {t("Failed to load dashboard statistics. Please check your connection.", "تعذّر تحميل إحصاءات لوحة التحكم.")}
            </Alert>
        );
    }

    return (
        <Stack spacing={4}>
            <Box>
                <Typography variant="h6"  sx={{ fontWeight: "bold", mb: 2 }}>
                    {t("Clinic Overview", "نظرة عامة على العيادة")}
                </Typography>
                <StatsOverview stats={stats} />
            </Box>

            <Divider />

            <Box>
                <Typography variant="h6"  sx={{ fontWeight: "bold", mb: 2 }}>
                    {t("Patient Insights", "إحصاءات المرضى")}
                </Typography>
                <DemographicsCharts data={demographics} />
            </Box>
        </Stack>
    );
};
