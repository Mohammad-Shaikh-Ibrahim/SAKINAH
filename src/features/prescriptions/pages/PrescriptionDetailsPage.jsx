import { tokens } from '@/shared/theme/theme';
import { prescriptionDate, prescriptionValue } from '../components/prescriptionLocale';
import { useLocale } from '@/shared/i18n';
import React, { useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Container,
    Typography,
    Box,
    Button,
    Card,
    CardContent,
    Divider,
    Chip,
    Grid,
    Skeleton,
    Alert,
    Avatar,
    Stack,
    Paper,
    IconButton
} from '@mui/material';
import { Helmet } from 'react-helmet-async';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PrintIcon from '@mui/icons-material/Print';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import PersonIcon from '@mui/icons-material/Person';
import NotesIcon from '@mui/icons-material/Notes';
import MedicationIcon from '@mui/icons-material/Medication';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import RepeatIcon from '@mui/icons-material/Repeat';
import LocalPharmacyIcon from '@mui/icons-material/LocalPharmacy';

import { usePrescription } from '../hooks/usePrescriptions';
import { usePatient } from '../../patients/api/usePatients';
import { PrescriptionPrintTemplate } from '../components/PrescriptionPrintTemplate';

// Helper function to safely extract medication name with fallback priority
const getMedicationName = (med, fallback) => {
    if (!med) return fallback;

    // Priority order for medication name fields
    const name = med.medicationName
        || med.name
        || med.drugName
        || med.medication?.name
        || med.drug?.name
        || med.product?.name;

    return name && String(name).trim() ? String(name).trim() : fallback;
};

// Helper function to safely extract generic name
const getGenericName = (med) => {
    if (!med) return '';

    const genericName = med.genericName
        || med.generic_name
        || med.medication?.genericName
        || med.drug?.genericName;

    return genericName && String(genericName).trim() ? String(genericName).trim() : '';
};

export const PrescriptionDetailsPage = () => {
    const { t, locale } = useLocale();
    const { id } = useParams();
    const navigate = useNavigate();
    const printRef = useRef();

    const { data: prescription, isLoading: isRxLoading, isError: isRxError } = usePrescription(id);
    const { data: patient, isLoading: isPatientLoading } = usePatient(prescription?.patientId);

    const handlePrint = () => {
        window.print();
    };

    if (isRxLoading || isPatientLoading) {
        return (
            <Container maxWidth="xl" sx={{ mt: 4 }}>
                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: {
                            xs: '1fr',
                            lg: '1fr 360px'
                        },
                        gap: 3,
                        width: '100%'
                    }}
                >
                    <Box>
                        <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 2, mb: 3 }} />
                        <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 2 }} />
                    </Box>
                    <Box>
                        <Skeleton variant="rectangular" height={300} sx={{ borderRadius: 2 }} />
                    </Box>
                </Box>
            </Container>
        );
    }

    if (isRxError || !prescription) {
        return (
            <Container maxWidth="lg" sx={{ mt: 4 }}>
                <Alert severity="error">{t("Prescription not found.","الوصفة غير موجودة.")}</Alert>
                <Button sx={{ mt: 2 }} variant="outlined" startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)}>{t("Back","رجوع")} </Button>
            </Container>
        );
    }

    return (
        <Box>
            {/* Main UI - Hidden on Print */}
            <Box className="no-print" sx={{ display: 'block', displayPrint: 'none', bgcolor: 'background.default', minHeight: '100vh', pb: 8 }}>
                <Container maxWidth="xl" sx={{ py: 4 }}>
                    <Helmet>
                        <title>{t("Prescription Details | Sakinah","تفاصيل الوصفة ｜ سكينة")}</title>
                    </Helmet>

                    {/* Header */}
                    <Box sx={{ mb: 4, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <IconButton aria-label={t("Back", "رجوع")} onClick={() => navigate(-1)} sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
                                <ArrowBackIcon />
                            </IconButton>
                            <Box>
                                <Typography
                                    variant="h4"
                                    sx={{
                                        fontWeight: "800",
                                        color: "#1a3e72"
                                    }}>{t("Prescription Details","تفاصيل الوصفة")} </Typography>
                                <Stack
                                    direction="row"
                                    spacing={1}
                                    sx={{
                                        alignItems: "center",
                                        mt: 0.5
                                    }}>
                                    <Chip
                                        label={t(`ID: ${prescription.id.slice(0, 8)}`, `المعرّف: ${prescription.id.slice(0, 8)}`)}
                                        size="small"
                                        sx={{ bgcolor: '#e3f2fd', color: '#1565c0', fontWeight: 'bold' }}
                                    />
                                    <Chip
                                        label={prescriptionValue(t, prescription.status || 'active')}
                                        size="small"
                                        color={prescription.status === 'active' ? 'success' : 'default'}
                                        sx={{ fontWeight: 'bold' }}
                                    />
                                </Stack>
                            </Box>
                        </Box>

                        <Button
                            variant="contained"
                            startIcon={<PrintIcon />}
                            onClick={handlePrint}
                            size="large"
                            sx={{
                                bgcolor: tokens.primary.main,
                                '&:hover': { bgcolor: tokens.primary.dark },
                                borderRadius: 2,
                                px: 4,
                                py: 1,
                                boxShadow: '0 4px 12px rgba(53, 104, 84, 0.3)'
                            }}
                        >{t("Print PDF","طباعة PDF")} </Button>
                    </Box>

                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: {
                                xs: '1fr',
                                lg: '1fr 360px'
                            },
                            gap: 3,
                            width: '100%'
                        }}
                    >
                        {/* LEFT COLUMN: Clinical & Meds */}
                        <Box>
                            {/* Clinical Info Card */}
                            <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: 3, border: '1px solid #eef2f6' }}>
                                <Stack
                                    direction="row"
                                    spacing={1}
                                    sx={{
                                        alignItems: "center",
                                        mb: 2
                                    }}>
                                    <MedicalServicesIcon color="primary" />
                                    <Typography
                                        variant="h6"
                                        sx={{
                                            fontWeight: "bold",
                                            color: "text.primary"
                                        }}>{t("Clinical Information","المعلومات السريرية")}</Typography>
                                </Stack>
                                <Divider sx={{ mb: 3, opacity: 0.6 }} />

                                <Grid container spacing={4}>
                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <Box sx={{ display: 'flex', gap: 2 }}>
                                            <Box sx={{ p: 1.5, bgcolor: '#e8f5e9', borderRadius: 2, color: '#2e7d32' }}>
                                                <CalendarTodayIcon />
                                            </Box>
                                            <Box>
                                                <Typography
                                                    variant="caption"
                                                    sx={{
                                                        color: "text.secondary",
                                                        fontWeight: "bold",
                                                        letterSpacing: 1
                                                    }}>{t("DATE PRESCRIBED","تاريخ الوصفة")}</Typography>
                                                <Typography variant="h6">{prescriptionDate(locale, prescription.prescriptionDate)}</Typography>
                                            </Box>
                                        </Box>
                                    </Grid>
                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <Box sx={{ display: 'flex', gap: 2 }}>
                                            <Box sx={{ p: 1.5, bgcolor: '#e3f2fd', borderRadius: 2, color: '#1565c0' }}>
                                                <LocalPharmacyIcon />
                                            </Box>
                                            <Box>
                                                <Typography
                                                    variant="caption"
                                                    sx={{
                                                        color: "text.secondary",
                                                        fontWeight: "bold",
                                                        letterSpacing: 1
                                                    }}>{t("DIAGNOSIS","التشخيص")}</Typography>
                                                <Typography variant="h6" sx={{
                                                    fontWeight: "bold"
                                                }}>{prescription.diagnosis || t("N/A","غير متاح")}</Typography>
                                            </Box>
                                        </Box>
                                    </Grid>
                                </Grid>
                            </Paper>

                            {/* Medications - Grid Layout */}
                            <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <Typography
                                    variant="h6"
                                    sx={{
                                        fontWeight: "bold",
                                        color: "text.primary"
                                    }}>{t("Prescribed Medications","الأدوية الموصوفة")} <Chip label={(prescription.medications || []).length} size="small" sx={{ ml: 1, fontWeight: 'bold' }} />
                                </Typography>
                            </Box>

                            <Box
                                sx={{
                                    display: 'grid',
                                    gridTemplateColumns: {
                                        xs: '1fr',
                                        md: 'repeat(2, minmax(0, 1fr))',
                                        lg: 'repeat(3, minmax(0, 1fr))'
                                    },
                                    gap: 2,
                                    width: '100%'
                                }}
                            >
                                {(prescription.medications || []).map((med, index) => {
                                    return (
                                        <Box key={med.id || index}>
                                            <Paper
                                                elevation={0}
                                                sx={{
                                                    p: 0,
                                                    height: '100%',
                                                    borderRadius: 3,
                                                    border: '1px solid #e0e0e0',
                                                    overflow: 'hidden',
                                                    transition: 'transform 0.2s, box-shadow 0.2s',
                                                    '&:hover': {
                                                        transform: 'translateY(-2px)',
                                                        boxShadow: '0 6px 16px rgba(0,0,0,0.08)',
                                                        borderColor: '#b2dfdb'
                                                    }
                                                }}
                                            >
                                                <Box sx={{ p: 2, bgcolor: tokens.primary.main, color: 'white' }}>
                                                    <Typography variant="h6" sx={{
                                                        fontWeight: "bold"
                                                    }}>{getMedicationName(med, t('Unnamed medication', 'دواء غير مسمّى'))}</Typography>
                                                    <Typography variant="body2" sx={{ opacity: 0.9 }}>
                                                        {getGenericName(med) || t("Generic name not specified","الاسم العلمي غير محدّد")}
                                                    </Typography>
                                                </Box>
                                                <Box sx={{ p: 2 }}>
                                                    <Stack direction="row" spacing={1} sx={{ mb: 2, flexWrap: 'wrap' }}>
                                                        <Chip
                                                            label={med.dosage || t("N/A","غير متاح")}
                                                            size="small"
                                                            sx={{ bgcolor: '#e0f2f1', color: '#00695c', fontWeight: 'bold' }}
                                                        />
                                                        <Chip
                                                            label={prescriptionValue(t, med.form)}
                                                            size="small"
                                                            variant="outlined"
                                                        />
                                                        <Chip
                                                            label={prescriptionValue(t, med.route)}
                                                            size="small"
                                                            variant="outlined"
                                                        />
                                                    </Stack>

                                                    <Stack spacing={1.5}>
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                            <RepeatIcon fontSize="small" color="action" />
                                                            <Typography variant="body2">{prescriptionValue(t, med.frequency)}</Typography>
                                                        </Box>
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                            <AccessTimeIcon fontSize="small" color="action" />
                                                            <Typography variant="body2">{med.duration || t("Not specified","غير محدد")}</Typography>
                                                        </Box>
                                                        <Divider sx={{ borderStyle: 'dashed' }} />
                                                        <Box>
                                                            <Typography
                                                                variant="caption"
                                                                sx={{
                                                                    fontWeight: "bold",
                                                                    color: "text.secondary"
                                                                }}>{t("INSTRUCTIONS","التعليمات")}</Typography>
                                                            <Typography variant="body2" sx={{ mt: 0.5, fontStyle: 'italic', bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,171,0,0.07)' : '#fff8e1', p: 1, borderRadius: 1 }}>
                                                                "{med.instructions || t("Use as directed","حسب التعليمات")}"
                                                            </Typography>
                                                        </Box>
                                                    </Stack>

                                                    <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between' }}>
                                                        <Typography variant="caption" sx={{
                                                            color: "text.secondary"
                                                        }}>{t("Qty:","الكمية:")} <strong>{med.quantity || t("N/A","غير متاح")}</strong>
                                                        </Typography>
                                                        <Typography variant="caption" sx={{
                                                            color: "text.secondary"
                                                        }}>{t("Refills:","مرات إعادة الصرف:")} <strong>{med.refills ?? 0}</strong>
                                                        </Typography>
                                                    </Box>
                                                </Box>
                                            </Paper>
                                        </Box>
                                    );
                                })}
                            </Box>
                        </Box>

                        {/* RIGHT COLUMN: Patient & Notes */}
                        <Box>
                            {/* Patient Card */}
                            <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                                <Typography
                                    variant="h6"
                                    gutterBottom
                                    sx={{
                                        fontWeight: "bold",
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 1
                                    }}>
                                    <PersonIcon color="primary" /> {t("Patient Details","بيانات المريض")} </Typography>
                                <Divider sx={{ mb: 3 }} />

                                {patient ? (
                                    <Box sx={{ textAlign: 'center' }}>
                                        <Avatar
                                            sx={{
                                                width: 80,
                                                height: 80,
                                                bgcolor: tokens.primary.main,
                                                fontSize: '2rem',
                                                mb: 2,
                                                mx: 'auto',
                                                boxShadow: '0 4px 12px rgba(53, 104, 84, 0.4)'
                                            }}
                                        >
                                            {String(patient.firstName || '').charAt(0)}
                                            {String(patient.lastName || '').charAt(0)}
                                        </Avatar>
                                        <Typography variant="h5" sx={{
                                            fontWeight: "bold"
                                        }}>
                                            {String(patient.firstName || '')} {String(patient.lastName || '')}
                                        </Typography>
                                        <Typography variant="body1" gutterBottom sx={{
                                            color: "text.secondary"
                                        }}>
                                            {String(patient.gender || t("Unknown","غير معروف"))} • {String(patient.dob || t("DOB N/A","تاريخ الميلاد غير متاح"))}
                                        </Typography>
                                        <Chip label={t(`ID: ${String(patient.id || "").slice(0, 8)}`, `المعرّف: ${String(patient.id || "").slice(0, 8)}`)} size="small" sx={{ mt: 1 }} />

                                        <Stack spacing={2} sx={{ mt: 3, textAlign: 'left' }}>
                                            <Box sx={{ p: 2, bgcolor: 'action.hover', borderRadius: 2 }}>
                                                <Typography variant="caption" sx={{
                                                    color: "text.secondary"
                                                }}>{t("PHONE","الهاتف")}</Typography>
                                                <Typography variant="body2" sx={{
                                                    fontWeight: "medium"
                                                }}>{String(patient.phone || t("No phone","لا يوجد رقم هاتف"))}</Typography>
                                            </Box>
                                            <Box sx={{ p: 2, bgcolor: 'action.hover', borderRadius: 2 }}>
                                                <Typography variant="caption" sx={{
                                                    color: "text.secondary"
                                                }}>{t("ADDRESS","العنوان")}</Typography>
                                                <Typography variant="body2" sx={{
                                                    fontWeight: "medium"
                                                }}>{String(patient.address || t("No address","العنوان غير متاح"))}</Typography>
                                            </Box>
                                        </Stack>
                                    </Box>
                                ) : (
                                    <Alert severity="warning">{t("Patient information unavailable.","بيانات المريض غير متاحة.")}</Alert>
                                )}
                            </Paper>

                            {/* Internal Notes */}
                            <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'warning.light', bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,171,0,0.07)' : '#fffbf5' }}>
                                <Typography
                                    variant="h6"
                                    gutterBottom
                                    sx={{
                                        fontWeight: "bold",
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 1,
                                        color: 'warning.dark'
                                    }}>
                                    <NotesIcon /> {t("Internal Notes","الملاحظات الداخلية")} </Typography>
                                <Divider sx={{ mb: 2, borderColor: 'warning.light' }} />
                                <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
                                    {prescription.notes || t("No internal notes recorded for this prescription.","لا توجد ملاحظات داخلية لهذه الوصفة.")}
                                </Typography>
                            </Paper>
                        </Box>
                    </Box>
                </Container>
            </Box>

            {/* Print Only View */}
            <Box sx={{ display: 'none', displayPrint: 'block', width: '100%' }}>
                <PrescriptionPrintTemplate
                    ref={printRef}
                    prescription={prescription}
                    patient={patient}
                />
            </Box>
        </Box>
    );
};
