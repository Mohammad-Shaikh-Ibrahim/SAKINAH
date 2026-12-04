import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useLocale } from '@/shared/i18n';
import { Box, Typography, Container, Alert, CircularProgress } from '@mui/material';
import { PatientForm } from '../components/PatientForm';
import { useCreatePatient, useUpdatePatient, usePatient } from '../api/usePatients';
import { useEntityForm } from '../../../shared/hooks/useEntityForm';

export const PatientCreateEditPage = () => {
    const { t } = useLocale();
    const { id } = useParams();
    const entityQuery = usePatient(id);
    const createMutation = useCreatePatient();
    const updateMutation = useUpdatePatient();
    const {
        isEditMode,
        entityData: patient,
        isFetching,
        isSubmitting,
        fetchError,
        onSubmit
    } = useEntityForm({
        entityName: 'Patient',
        entityQuery,
        createMutation,
        updateMutation,
        redirectPath: '/dashboard/patients' // Standardized path
    });

    const initialValues = useMemo(() => {
        if (!patient) return undefined;
        const latestComplaint = patient.complaints?.[0] ?? {};
        return {
            ...patient,
            chiefComplaint: latestComplaint.chiefComplaint ?? '',
            complaintDuration: latestComplaint.duration ?? '',
            complaintSeverity: latestComplaint.severity ?? '',
            notes: latestComplaint.notes ?? '',
            symptoms: latestComplaint.symptoms ?? [],
            vitals: latestComplaint.vitals ?? { bp: '', hr: '', temp: '', weight: '' },
        };
    }, [patient]);

    if (isEditMode && isFetching) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
                <CircularProgress />
            </Box>
        );
    }

    if (isEditMode && fetchError) {
        return (
            <Container maxWidth="md" sx={{ py: 5 }}>
                <Alert severity="error">{t("Failed to load the patient record.", "تعذّر تحميل سجل المريض.")}</Alert>
            </Container>
        );
    }


    return (
        <Container maxWidth="md">
            <Helmet>
                <title>{isEditMode ? t("Edit Patient | Sakinah", "تعديل المريض | سكينة") : t("Add Patient | Sakinah", "إضافة مريض | سكينة")}</title>
            </Helmet>

            <Box sx={{ mb: 4 }}>
                <Typography variant="h4" component="h1" fontWeight="bold">
                    {isEditMode ? t("Edit Patient", "تعديل بيانات المريض") : t("New Patient Intake", "تسجيل مريض جديد")}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    {isEditMode ? t("Update patient details and history", "حدّث بيانات المريض وسجله") : t("Register a new patient and record initial complaint", "سجّل مريضًا جديدًا وسجّل الشكوى الأولية")}
                </Typography>
            </Box>

            <PatientForm
                defaultValues={initialValues}
                onSubmit={onSubmit}
                isSubmitting={isSubmitting}
                isEditMode={isEditMode}
            />
        </Container>
    );
};
