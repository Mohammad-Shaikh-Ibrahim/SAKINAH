import { tokens } from '@/shared/theme/theme';
import { useLocale } from '@/shared/i18n';
import React from 'react';
import { Paper, Typography, Box, Grid } from '@mui/material';
import { PieChart } from '@mui/x-charts/PieChart';
import { BarChart } from '@mui/x-charts/BarChart';

export const DemographicsCharts = ({ data }) => {
    const { t, locale } = useLocale();
    if (!data) return null;

    const hasGenderData = Array.isArray(data.gender) && data.gender.length > 0;
    const hasAgeData = Array.isArray(data.age) && data.age.length > 0;

    if (!hasGenderData && !hasAgeData) {
        return (
            <Box sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
                <Typography variant="body2">{t("No patient data available yet.", "لا توجد بيانات للمرضى بعد.")}</Typography>
            </Box>
        );
    }

    const genderPalette = [tokens.primary.main, '#9ad0d3', '#0d4a4b'];
    const genderLabels = {
        Male: t('Male', 'ذكر'), Female: t('Female', 'أنثى'),
        Other: t('Other', 'آخر'), Unknown: t('Unknown', 'غير معروف'),
    };
    const number = new Intl.NumberFormat(locale);

    return (
        <Grid container spacing={3}>
            {/* Gender Distribution */}
            <Grid size={{ xs: 12, md: 6 }}>
                <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider', height: '100%' }}>
                    <Typography variant="h6" sx={{ fontWeight: "bold" }}  gutterBottom>{t("Gender Distribution", "التوزيع حسب الجنس")}</Typography>
                    {hasGenderData ? (
                        <Box sx={{ width: '100%' }}>
                            <PieChart
                                series={[{
                                    data: data.gender.map((item, id) => ({ id, ...item, label: genderLabels[item.label] ?? item.label })),
                                    innerRadius: 60,
                                    outerRadius: 100,
                                    paddingAngle: 5,
                                    cornerRadius: 5,
                                    cx: 120,
                                    cy: 120,
                                }]}
                                colors={genderPalette}
                                height={260}
                                margin={{ top: 10, right: 10, bottom: 10, left: 10 }}
                            />
                        </Box>
                    ) : (
                        <Box sx={{ py: 4, textAlign: 'center', color: 'text.secondary' }}>
                            <Typography variant="body2">{t("No gender data available.", "لا توجد بيانات عن الجنس.")}</Typography>
                        </Box>
                    )}
                </Paper>
            </Grid>

            {/* Age Distribution */}
            <Grid size={{ xs: 12, md: 6 }}>
                <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider', height: '100%' }}>
                    <Typography variant="h6" sx={{ fontWeight: "bold" }}  gutterBottom>{t("Age Brackets", "الفئات العمرية")}</Typography>
                    {hasAgeData ? (
                        <Box sx={{ height: 300, width: '100%' }}>
                            <BarChart
                                xAxis={[{ id: 'barCategories', data: data.age.map(item => item.label.replace(/\d+/g, (value) => number.format(Number(value)))), scaleType: 'band' }]}
                                series={[{ data: data.age.map(item => item.value), color: tokens.primary.main, label: t("Patients", "المرضى") }]}
                                height={250}
                                margin={{ top: 10, bottom: 30, left: 40, right: 10 }}
                            />
                        </Box>
                    ) : (
                        <Box sx={{ py: 4, textAlign: 'center', color: 'text.secondary' }}>
                            <Typography variant="body2">{t("No age data available.", "لا توجد بيانات عن الأعمار.")}</Typography>
                        </Box>
                    )}
                </Paper>
            </Grid>
        </Grid>
    );
};
