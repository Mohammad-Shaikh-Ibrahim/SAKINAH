import { useLocale } from '@/shared/i18n';
import React, { useMemo } from 'react';
import {
    Box,
    Typography,
    Paper,
    Chip,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    Skeleton,
    Button,
    Tooltip,
    Alert,
} from '@mui/material';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import { Link as RouterLink } from 'react-router-dom';
import { differenceInDays } from 'date-fns';
import { usePatients } from '../../patients/api/usePatients';
import { useNoShowRiskMap } from '../../appointments/hooks/useAppointments';

// ─── Vitals normal ranges (mirrors PatientVitalsTab config) ──────────────────
const VITALS_NORMAL = {
    hr:   { min: 60,   max: 100  },
    temp: { min: 36.0, max: 37.5 },
    spo2: { min: 95,   max: 100  },
    bp:   { min: 90,   max: 120  }, // systolic
};

function hasAbnormalVitals(vitals = []) {
    if (vitals.length === 0) return false;
    const latest = vitals[0];
    if (!latest) return false;
    if (latest.hr   && (latest.hr   < VITALS_NORMAL.hr.min   || latest.hr   > VITALS_NORMAL.hr.max))   return true;
    if (latest.temp && (latest.temp < VITALS_NORMAL.temp.min || latest.temp > VITALS_NORMAL.temp.max)) return true;
    if (latest.spo2 && (latest.spo2 < VITALS_NORMAL.spo2.min))                                         return true;
    if (latest.bp) {
        const sys = parseInt(latest.bp.split('/')[0], 10);
        if (!isNaN(sys) && (sys < VITALS_NORMAL.bp.min || sys > VITALS_NORMAL.bp.max))                 return true;
    }
    return false;
}

const RISK_ORDER = { red: 0, yellow: 1, green: 2 };

function getRiskLevel(patient, aptRisk, t) {
    const reasons = [];

    // Abnormal vitals → Red
    if (hasAbnormalVitals(patient.vitals)) {
        reasons.push(t('Abnormal recent sample vitals', 'قيم حيوية تجريبية غير معتادة'));
    }

    // High no-show rate → Red
    if (aptRisk?.level === 'high') {
        reasons.push(t(`${aptRisk.stats.missed}/${aptRisk.stats.total} appointments missed`, `عدم حضور ${aptRisk.stats.missed} من ${aptRisk.stats.total} مواعيد`));
    }

    if (reasons.length > 0) {
        return { color: 'red', reasons };
    }

    // Medium no-show → Yellow
    if (aptRisk?.level === 'medium') {
        reasons.push(t(`${aptRisk.stats.missed}/${aptRisk.stats.total} appointments missed`, `عدم حضور ${aptRisk.stats.missed} من ${aptRisk.stats.total} مواعيد`));
    }

    // Overdue (no visit in 90 days) → Yellow
    const lastVisit = patient.lastVisit ?? patient.updatedAt;
    if (lastVisit) {
        const daysSince = differenceInDays(new Date(), new Date(lastVisit));
        if (daysSince > 90) {
            reasons.push(t(`No visit in ${daysSince} days`, `لا زيارة منذ ${daysSince} يومًا`));
        }
    } else {
        reasons.push(t('No recorded visit', 'لا توجد زيارة مسجّلة'));
    }

    if (reasons.length > 0) {
        return { color: 'yellow', reasons };
    }

    return { color: 'green', reasons: [] };
}

const levelChip = (t) => ({
    red:    { label: t('High Risk', 'مخاطر مرتفعة'),   color: 'error',   icon: <ErrorOutlineIcon sx={{ fontSize: 14 }} /> },
    yellow: { label: t('At Risk', 'معرّض للخطر'),     color: 'warning', icon: <WarningAmberIcon sx={{ fontSize: 14 }} /> },
    green:  { label: t('Stable', 'مستقر'),      color: 'success', icon: <CheckCircleOutlineIcon sx={{ fontSize: 14 }} /> },
});

export const PatientRiskPanel = () => {
    const { t } = useLocale();
    const { data: patientsData, isLoading: patientsLoading } = usePatients({ limit: 500 });
    const riskMap = useNoShowRiskMap();

    const atRiskPatients = useMemo(() => {
        const patients = patientsData?.data ?? [];
        return patients
            .map(p => ({
                ...p,
                risk: getRiskLevel(p, riskMap[p.id], t),
            }))
            .filter(p => p.risk.color !== 'green')
            .sort((a, b) => RISK_ORDER[a.risk.color] - RISK_ORDER[b.risk.color])
            .slice(0, 10);
    }, [patientsData, riskMap, t]);

    const isLoading = patientsLoading;

    return (
        <Paper elevation={0} sx={{ p: 2, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <WarningAmberIcon color="warning" />
                    <Typography variant="h6" sx={{ fontWeight: "bold" }} >{t("Patient Risk Watch", "مؤشرات المخاطر التجريبية")}</Typography>
                </Box>
                <Button size="small" component={RouterLink} to="/dashboard/patients">
                    {t("All Patients", "جميع المرضى")}
                </Button>
            </Box>

            <Alert severity="info" sx={{ mb: 2 }}>
                {t('Simulated examples only. Do not use these indicators for clinical decisions.', 'أمثلة محاكاة فقط. لا تستخدم هذه المؤشرات لاتخاذ قرارات سريرية.')}
            </Alert>

            {isLoading ? (
                [...Array(5)].map((_, i) => <Skeleton key={i} height={48} sx={{ mb: 0.5 }} />)
            ) : atRiskPatients.length === 0 ? (
                <Alert severity="success" icon={<CheckCircleOutlineIcon />}>
                    {t("No patients flagged in the sample data.", "لا توجد حالات تستدعي الانتباه في بيانات العرض.")}
                </Alert>
            ) : (
                <Box sx={{ overflowX: 'auto', maxWidth: '100%' }}>
                    <Table size="small">
                    <TableHead>
                        <TableRow>
                            <TableCell sx={{ fontWeight: 600, color: 'text.secondary' }}>{t("Patient", "المريض")}</TableCell>
                            <TableCell sx={{ fontWeight: 600, color: 'text.secondary' }}>{t("Risk", "المخاطر")}</TableCell>
                            <TableCell sx={{ fontWeight: 600, color: 'text.secondary' }}>{t("Reason", "السبب")}</TableCell>
                            <TableCell align="right" />
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {atRiskPatients.map(p => {
                            const chip = levelChip(t)[p.risk.color];
                            return (
                                <TableRow key={p.id} hover>
                                    <TableCell>
                                        <Typography variant="body2" sx={{ fontWeight: 600 }} >
                                            {p.firstName} {p.lastName}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            {p.phone}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            icon={chip.icon}
                                            label={chip.label}
                                            color={chip.color}
                                            size="small"
                                            sx={{ fontWeight: 'bold', fontSize: '0.65rem' }}
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Tooltip title={p.risk.reasons.join(' · ')}>
                                            <Typography variant="caption" color="text.secondary" noWrap sx={{ maxWidth: 220, display: 'block' }}>
                                                {p.risk.reasons[0]}
                                                {p.risk.reasons.length > 1 && t(` +${p.risk.reasons.length - 1} more`, ` +${p.risk.reasons.length - 1} إضافية`)}
                                            </Typography>
                                        </Tooltip>
                                    </TableCell>
                                    <TableCell align="right">
                                        <Button
                                            size="small"
                                            variant="outlined"
                                            component={RouterLink}
                                            to={`/dashboard/patients/${p.id}`}
                                            sx={{ fontSize: '0.7rem', py: 0.25 }}
                                        >
                                            {t("View", "عرض")}
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
                </Box>
            )}

            {!isLoading && atRiskPatients.length > 0 && (
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1.5, textAlign: 'right' }}>
                    {t("Showing top", "عرض أول")} {atRiskPatients.length} {t("flagged demo records.", "سجلات تجريبية مميزة.")}
                </Typography>
            )}
        </Paper>
    );
};
