import { tokens } from '@/shared/theme/theme';
import { useLocale } from '@/shared/i18n';
import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Container, Typography, Box, Alert, Skeleton, Card, Avatar, Button } from '@mui/material';
import { Helmet } from 'react-helmet-async';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { PrescriptionForm } from '../components/PrescriptionForm';
import { useCreatePrescription, usePrescription } from '../hooks/usePrescriptions';
import { usePatient } from '../../patients/api/usePatients';
import { useEntityForm } from '../../../shared/hooks/useEntityForm';
import { selectCurrentUser } from '../../auth/store/authSlice';

export const PrescriptionCreateEditPage = () => {
    const { t } = useLocale();
    const { patientId: routePatientId, id } = useParams();
    const patientId = (routePatientId && routePatientId !== 'undefined' && routePatientId !== 'null') ? routePatientId : null;
    const navigate = useNavigate();
    const currentUser = useSelector(selectCurrentUser);

    // Fetch patient info for UI context
    const { data: patient, isLoading: isPatientLoading, isError: isPatientError } = usePatient(patientId);

    const entityQuery = usePrescription(id);
    const createMutation = useCreatePrescription();
    const { isFetching, isSubmitting, onSubmit } = useEntityForm({
        entityName: 'Prescription',
        entityQuery,
        createMutation,
        updateMutation: undefined,
        redirectPath: patientId ? `/dashboard/patients/${patientId}` : '/dashboard/prescriptions',
    });

    if (patientId && (isPatientLoading || isFetching)) {
        return (
            <Container maxWidth="xl" sx={{ mt: 4 }}>
                <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 2 }} />
            </Container>
        );
    }

    if (patientId && (isPatientError || !patient)) {
        return (
            <Container maxWidth="lg" sx={{ mt: 4 }}>
                <Alert severity="error">{t("Patient context lost. Please return to patients list.","لم يعد المريض محدّدًا. يرجى العودة إلى قائمة المرضى.")}</Alert>
                <Button sx={{ mt: 2 }} variant="outlined" startIcon={<ArrowBackIcon />} onClick={() => navigate('/dashboard/patients')}>{t("Back to Patients","العودة إلى المرضى")} </Button>
            </Container>
        );
    }

    return (
        <Container maxWidth="xl" sx={{ py: 3 }}>
            <Helmet>
                <title>{t("New Prescription | Sakinah","وصفة جديدة ｜ سكينة")}</title>
            </Helmet>

            {/* Header Section */}
            <Box sx={{ mb: 4, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
                <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)} size="small" color="inherit" aria-label={t("Back", "رجوع")} sx={{ minWidth: 0, px: 1 }} />
                        <Typography variant="h4" color="primary" sx={{
                            fontWeight: "bold"
                        }}>{t("New Prescription","وصفة جديدة")}</Typography>
                    </Box>

                    {patient && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, ml: 5 }}>
                            <Avatar sx={{ width: 32, height: 32, bgcolor: tokens.primary.main, fontSize: '0.875rem' }}>
                                {String(patient.firstName || '').charAt(0)}{String(patient.lastName || '').charAt(0)}
                            </Avatar>
                            <Box>
                                <Typography
                                    variant="subtitle1"
                                    sx={{
                                        fontWeight: "bold",
                                        lineHeight: 1.2
                                    }}>
                                    {String(patient.firstName || '')} {String(patient.lastName || '')}
                                </Typography>
                                <Typography
                                    variant="caption"
                                    sx={{
                                        color: "text.secondary",
                                        display: 'block'
                                    }}>{t("ID:","المعرّف:")} {String(patient.id || '').slice(0, 8)} {t("• DOB:","• تاريخ الميلاد:")} {String(patient.dob || t("N/A","غير متاح"))}
                                </Typography>
                            </Box>
                        </Box>
                    )}
                </Box>
            </Box>

            <PrescriptionForm
                patientId={patientId}
                initialPatient={patient || null}
                onSubmit={(data) => onSubmit({ ...data, doctorId: currentUser?.id })}
                isSubmitting={isSubmitting}
                onCancel={() => navigate(-1)}
            />
        </Container>
    );
};
