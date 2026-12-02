import { useLocale } from '@/shared/i18n';
import React, { useState, useMemo } from 'react';
import { useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import {
    Box,
    Typography,
    Button,
    Card,
    CardContent,
    Grid,
    TextField,
    Divider,
    Chip,
    Alert,
    Collapse,
    Tabs,
    Tab,
    ToggleButtonGroup,
    ToggleButton,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import MonitorHeartIcon from '@mui/icons-material/MonitorHeart';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import TableRowsIcon from '@mui/icons-material/TableRows';
import { LineChart } from '@mui/x-charts/LineChart';
import { patientDate } from '../data/patientLocale';
import { useUpdatePatient } from '../api/usePatients';
import { showToast } from '../../../shared/ui/uiSlice';
import { PermissionGuard } from '../../users';
import { v4 as uuidv4 } from 'uuid';

// ─── Normal ranges ────────────────────────────────────────────────────────────
const VITAL_CONFIG = {
    hr:     { label: 'Heart Rate', ar: 'معدل نبض القلب',     unit: 'bpm',  color: '#e53e3e', normalMin: 60,   normalMax: 100,  extract: v => v.hr },
    temp:   { label: 'Temperature', ar: 'الحرارة',    unit: '°C',   color: '#f57c00', normalMin: 36.0, normalMax: 37.5, extract: v => v.temp },
    weight: { label: 'Weight', ar: 'الوزن',         unit: 'kg',   color: '#1976d2', normalMin: null, normalMax: null, extract: v => v.weight },
    spo2:   { label: 'SpO₂', ar: 'تشبّع الأكسجين',          unit: '%',    color: '#388e3c', normalMin: 95,   normalMax: 100,  extract: v => v.spo2 },
    bp:     { label: 'BP (Systolic)', ar: 'ضغط الدم الانقباضي',  unit: 'mmHg', color: '#7b1fa2', normalMin: 90,   normalMax: 120,  extract: v => v.bp ? parseInt(v.bp.split('/')[0], 10) : null },
};

const VITAL_TABS = ['hr', 'temp', 'weight', 'spo2', 'bp'];

const RANGE_OPTIONS = [
    { label: 'Last 10', ar: 'آخر 10 قراءات', value: 10 },
    { label: 'Last 30', ar: 'آخر 30 قراءة', value: 30 },
    { label: 'All', ar: 'الكل',     value: 0  },
];

// ─── Helper: is value outside normal range ───────────────────────────────────
function isAbnormal(key, value) {
    if (value == null) return false;
    const cfg = VITAL_CONFIG[key];
    if (cfg.normalMin != null && value < cfg.normalMin) return true;
    if (cfg.normalMax != null && value > cfg.normalMax) return true;
    return false;
}

// ─── VitalsTrendChart ─────────────────────────────────────────────────────────
const VitalsTrendSection = ({ vitals }) => {
    const { t, locale } = useLocale();
    const [activeTab, setActiveTab] = useState(0);
    const [rangeCount, setRangeCount] = useState(10);

    const key = VITAL_TABS[activeTab];
    const cfg = VITAL_CONFIG[key];

    const chartData = useMemo(() => {
        const filtered = [...vitals]
            .reverse() // oldest first
            .map(v => ({ ts: new Date(v.timestamp).getTime(), value: cfg.extract(v) }))
            .filter(d => d.value != null);

        return rangeCount === 0 ? filtered : filtered.slice(-rangeCount);
    }, [vitals, cfg, rangeCount]);

    const hasData = chartData.length >= 2;
    const latestValue = chartData.length > 0 ? chartData[chartData.length - 1].value : null;
    const outOfRange = isAbnormal(key, latestValue);

    return (
        <Card variant="outlined" sx={{ mb: 3 }}>
            <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5, flexWrap: 'wrap', gap: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <ShowChartIcon color="primary" />
                        <Typography variant="subtitle1" fontWeight="bold">{t("Vitals Trends", "اتجاهات العلامات الحيوية")}</Typography>
                    </Box>
                    <ToggleButtonGroup
                        size="small"
                        value={rangeCount}
                        exclusive
                        onChange={(_, v) => v !== null && setRangeCount(v)}
                    >
                        {RANGE_OPTIONS.map(opt => (
                            <ToggleButton key={opt.value} value={opt.value} sx={{ px: 1.5, fontSize: '0.7rem' }}>
                                {t(opt.label, opt.ar)}
                            </ToggleButton>
                        ))}
                    </ToggleButtonGroup>
                </Box>

                <Tabs
                    value={activeTab}
                    onChange={(_, v) => setActiveTab(v)}
                    variant="scrollable"
                    scrollButtons="auto"
                    sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}
                >
                    {VITAL_TABS.map(k => {
                        const c = VITAL_CONFIG[k];
                        const vals = vitals.map(v => c.extract(v)).filter(x => x != null);
                        const latest = vals[0] ?? null;
                        const abnormal = isAbnormal(k, latest);
                        return (
                            <Tab
                                key={k}
                                label={
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                        <span>{t(c.label, c.ar)}</span>
                                        {latest != null && (
                                            <Chip
                                                label={`${latest}${c.unit}`}
                                                size="small"
                                                color={abnormal ? 'error' : 'default'}
                                                sx={{ height: 18, fontSize: '0.6rem' }}
                                            />
                                        )}
                                    </Box>
                                }
                            />
                        );
                    })}
                </Tabs>

                {!hasData ? (
                    <Box sx={{ textAlign: 'center', py: 3, color: 'text.secondary' }}>
                        <Typography variant="body2">
                            {t("Not enough", "لا يوجد عدد كافٍ من")} {t(cfg.label, cfg.ar)} {t("readings to show a trend (need at least 2).", "القراءات لعرض الاتجاه (يلزم قراءتان على الأقل).")}
                        </Typography>
                    </Box>
                ) : (
                    <>
                        {outOfRange && (
                            <Alert severity="warning" sx={{ mb: 1.5, py: 0.5 }}>
                                {t("Latest", "الأحدث")} {t(cfg.label, cfg.ar)} ({latestValue} {cfg.unit}) {t("falls outside the demo range", "خارج نطاق العرض التجريبي")}
                                {cfg.normalMin != null ? ` (${cfg.normalMin}–${cfg.normalMax} ${cfg.unit})` : ''}.
                            </Alert>
                        )}
                        <LineChart
                            height={220}
                            xAxis={[{
                                data: chartData.map(d => d.ts),
                                scaleType: 'time',
                                valueFormatter: ts => patientDate(ts, locale, { month: 'short', day: 'numeric' }),
                            }]}
                            series={[{
                                data: chartData.map(d => d.value),
                                label: `${t(cfg.label, cfg.ar)} (${cfg.unit})`,
                                color: cfg.color,
                                connectNulls: true,
                                showMark: chartData.length <= 10,
                            }]}
                            margin={{ top: 10, right: 20, bottom: 40, left: 55 }}
                            sx={{ '& .MuiLineElement-root': { strokeWidth: 2.5 } }}
                        />
                        {cfg.normalMin != null && (
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'center', mt: 0.5 }}>
                                {t("Demo range only:", "نطاق العرض التجريبي فقط:")} {cfg.normalMin}–{cfg.normalMax} {cfg.unit}
                            </Typography>
                        )}
                    </>
                )}
            </CardContent>
        </Card>
    );
};

// ─── VitalField (summary card cell) ──────────────────────────────────────────
const VitalField = ({ label, value, unit }) => (
    <Box sx={{ textAlign: 'center' }}>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textTransform: 'uppercase', fontSize: '0.65rem', fontWeight: 700 }}>
            {label}
        </Typography>
        <Typography variant="h5" fontWeight="bold" color="primary">
            {value || <span style={{ color: '#bbb' }}>—</span>}
        </Typography>
        {unit && <Typography variant="caption" color="text.secondary">{unit}</Typography>}
    </Box>
);

// ─── VitalsForm ───────────────────────────────────────────────────────────────
const VitalsForm = ({ patientId, existingVitals = [], onSuccess }) => {
    const { t } = useLocale();
    const dispatch = useDispatch();
    const updateMutation = useUpdatePatient();
    const { register, handleSubmit, reset, formState: { errors } } = useForm({
        defaultValues: { bp: '', hr: '', temp: '', weight: '', spo2: '', notes: '' },
    });

    const onSubmit = async (data) => {
        const hasAnyValue = Object.values(data).some(v => v && v !== '');
        if (!hasAnyValue) {
            dispatch(showToast({ message: t("Please fill in at least one vital", "أدخل علامة حيوية واحدة على الأقل"), severity: 'warning' }));
            return;
        }
        const newVital = {
            id: `vital-${uuidv4().slice(0, 8)}`,
            timestamp: new Date().toISOString(),
            bp: data.bp || null,
            hr: data.hr ? Number(data.hr) : null,
            temp: data.temp ? Number(data.temp) : null,
            weight: data.weight ? Number(data.weight) : null,
            spo2: data.spo2 ? Number(data.spo2) : null,
            notes: data.notes || '',
        };
        try {
            await updateMutation.mutateAsync({ id: patientId, updates: { vitals: [newVital, ...existingVitals] } });
            dispatch(showToast({ message: t("Vitals recorded successfully", "تم تسجيل العلامات الحيوية"), severity: 'success' }));
            reset();
            onSuccess?.();
        } catch {
            dispatch(showToast({ message: t("Failed to record vitals", "تعذّر تسجيل العلامات الحيوية"), severity: 'error' }));
        }
    };

    return (
        <Card variant="outlined" sx={{ mb: 3, border: '1px solid', borderColor: 'primary.light', bgcolor: 'primary.50' }}>
            <CardContent>
                <Typography variant="subtitle1" fontWeight="bold" color="primary" gutterBottom>
                    {t("Record New Vitals", "تسجيل علامات حيوية جديدة")}
                </Typography>
                <Grid container spacing={2} component="form" onSubmit={handleSubmit(onSubmit)}>
                    <Grid size={{ xs: 6, sm: 4, md: 2 }}>
                        <TextField {...register('bp')} label={t("Blood Pressure", "ضغط الدم")} placeholder="120/80" size="small" fullWidth />
                    </Grid>
                    <Grid size={{ xs: 6, sm: 4, md: 2 }}>
                        <TextField
                            {...register('hr', { min: { value: 20, message: t("Min 20", "الحد الأدنى 20") }, max: { value: 250, message: t("Max 250", "الحد الأقصى 250") } })}
                            label={t("Heart Rate", "معدل نبض القلب")} placeholder="72" size="small" type="number" fullWidth
                            error={!!errors.hr} helperText={errors.hr?.message}
                        />
                    </Grid>
                    <Grid size={{ xs: 6, sm: 4, md: 2 }}>
                        <TextField
                            {...register('temp', { min: { value: 30, message: t("Min 30", "الحد الأدنى 30") }, max: { value: 45, message: t("Max 45", "الحد الأقصى 45") } })}
                            label={t("Temp (°C)", "الحرارة (°C)")} placeholder="37.2" size="small" type="number" slotProps={{ htmlInput: { step: 0.1 } }} fullWidth
                            error={!!errors.temp} helperText={errors.temp?.message}
                        />
                    </Grid>
                    <Grid size={{ xs: 6, sm: 4, md: 2 }}>
                        <TextField
                            {...register('weight', { min: { value: 1, message: t("Min 1", "الحد الأدنى 1") } })}
                            label={t("Weight (kg)", "الوزن (كغم)")} placeholder="70" size="small" type="number" slotProps={{ htmlInput: { step: 0.1 } }} fullWidth
                            error={!!errors.weight} helperText={errors.weight?.message}
                        />
                    </Grid>
                    <Grid size={{ xs: 6, sm: 4, md: 2 }}>
                        <TextField
                            {...register('spo2', { min: { value: 50, message: t("Min 50", "الحد الأدنى 50") }, max: { value: 100, message: t("Max 100", "الحد الأقصى 100") } })}
                            label={t("SpO₂ (%)", "تشبّع الأكسجين (%)")} placeholder="98" size="small" type="number" fullWidth
                            error={!!errors.spo2} helperText={errors.spo2?.message}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 8, md: 6 }}>
                        <TextField {...register('notes')} label={t("Notes", "الملاحظات")} placeholder={t("Optional clinical notes...", "ملاحظات سريرية اختيارية…")} size="small" fullWidth />
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                        <Button type="submit" variant="contained" startIcon={<AddIcon />} disabled={updateMutation.isPending} sx={{ bgcolor: 'primary.main' }}>
                            {updateMutation.isPending ? t("Saving...", "جارٍ الحفظ…") : t("Record Vitals", "تسجيل العلامات الحيوية")}
                        </Button>
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
    );
};

// ─── Main Export ──────────────────────────────────────────────────────────────
export const PatientVitalsTab = ({ patientId, patient }) => {
    const { t, locale } = useLocale();
    const [showForm, setShowForm] = useState(false);
    const [view, setView] = useState('list'); // 'list' | 'trends'
    const vitals = patient?.vitals || [];
    const latest = vitals[0] || null;

    return (
        <Box>
            {/* View toggle */}
            {vitals.length >= 2 && (
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
                    <ToggleButtonGroup size="small" value={view} exclusive onChange={(_, v) => v && setView(v)}>
                        <ToggleButton value="list" aria-label={t("list view", "عرض القائمة")}>
                            <TableRowsIcon fontSize="small" sx={{ mr: 0.5 }} /> {t("History", "السجل")}
                        </ToggleButton>
                        <ToggleButton value="trends" aria-label={t("trends view", "عرض الاتجاهات")}>
                            <ShowChartIcon fontSize="small" sx={{ mr: 0.5 }} /> {t("Trends", "الاتجاهات")}
                        </ToggleButton>
                    </ToggleButtonGroup>
                </Box>
            )}

            {/* Latest vitals summary card */}
            {latest ? (
                <Card variant="outlined" sx={{ mb: 3 }}>
                    <CardContent>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                            <MonitorHeartIcon color="primary" />
                            <Typography variant="subtitle1" fontWeight="bold">{t("Latest Vitals", "أحدث العلامات الحيوية")}</Typography>
                            <Chip
                                label={patientDate(latest.timestamp, locale, { dateStyle: 'medium', timeStyle: 'short' })}
                                size="small"
                                variant="outlined"
                                sx={{ ml: 'auto', fontSize: '0.7rem' }}
                            />
                        </Box>
                        <Grid container spacing={3}>
                            <Grid size={{ xs: 6, sm: 2.4 }}><VitalField label={t("Blood Pressure", "ضغط الدم")} value={latest.bp} unit="mmHg" /></Grid>
                            <Grid size={{ xs: 6, sm: 2.4 }}><VitalField label={t("Heart Rate", "معدل نبض القلب")} value={latest.hr} unit="bpm" /></Grid>
                            <Grid size={{ xs: 6, sm: 2.4 }}><VitalField label={t("Temperature", "درجة الحرارة")} value={latest.temp} unit="°C" /></Grid>
                            <Grid size={{ xs: 6, sm: 2.4 }}><VitalField label={t("Weight", "الوزن")} value={latest.weight} unit="kg" /></Grid>
                            <Grid size={{ xs: 6, sm: 2.4 }}><VitalField label={t("SpO₂", "تشبّع الأكسجين")} value={latest.spo2} unit="%" /></Grid>
                        </Grid>
                        {latest.notes && <Alert severity="info" sx={{ mt: 2 }}>{latest.notes}</Alert>}
                    </CardContent>
                </Card>
            ) : (
                <Alert severity="info" sx={{ mb: 3 }}>{t("No vitals recorded yet for this patient.", "لا توجد علامات حيوية مسجّلة لهذا المريض بعد.")}</Alert>
            )}

            {/* Trends chart section */}
            {view === 'trends' && vitals.length >= 2 && (
                <VitalsTrendSection vitals={vitals} />
            )}

            {/* Record new vitals */}
            <PermissionGuard permission="patients.update.vitals">
                <Button
                    variant="outlined"
                    startIcon={<AddIcon />}
                    onClick={() => setShowForm(v => !v)}
                    sx={{ mb: 2 }}
                >
                    {showForm ? t("Hide Form", "إخفاء النموذج") : t("Record New Vitals", "تسجيل علامات حيوية جديدة")}
                </Button>
                <Collapse in={showForm}>
                    <VitalsForm patientId={patientId} existingVitals={vitals} onSuccess={() => setShowForm(false)} />
                </Collapse>
            </PermissionGuard>

            {/* Vitals history list */}
            {view === 'list' && vitals.length > 0 && (
                <>
                    <Divider sx={{ my: 2 }} />
                    <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                        {t("History (", "السجل (")}{vitals.length} {t("records)", "سجل)")}
                    </Typography>
                    {vitals.map((v, i) => (
                        <Card key={v.id || i} variant="outlined" sx={{ mb: 1 }}>
                            <CardContent sx={{ py: 1.5, '&:last-child': { pb: 1.5 } }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                                    <Typography variant="caption" color="text.secondary" sx={{ minWidth: 140 }}>
                                        {patientDate(v.timestamp, locale, { dateStyle: 'medium', timeStyle: 'short' })}
                                    </Typography>
                                    {v.bp     && <Chip label={`${t("BP", "الضغط")}: ${v.bp}`}             size="small" />}
                                    {v.hr     && <Chip label={`${t("HR", "النبض")}: ${v.hr} bpm`}         size="small" color={isAbnormal('hr', v.hr) ? 'error' : 'default'} />}
                                    {v.temp   && <Chip label={`${t("Temp", "الحرارة")}: ${v.temp}°C`}       size="small" color={isAbnormal('temp', v.temp) ? 'warning' : 'default'} />}
                                    {v.weight && <Chip label={`${t("Weight", "الوزن")}: ${v.weight}kg`}   size="small" />}
                                    {v.spo2   && <Chip label={`${t("SpO₂", "تشبّع الأكسجين")}: ${v.spo2}%`}       size="small" color={isAbnormal('spo2', v.spo2) ? 'error' : 'default'} />}
                                    {v.notes  && (
                                        <Typography variant="caption" color="text.secondary" sx={{ ml: 'auto', fontStyle: 'italic' }}>
                                            {v.notes}
                                        </Typography>
                                    )}
                                </Box>
                            </CardContent>
                        </Card>
                    ))}
                </>
            )}
        </Box>
    );
};
