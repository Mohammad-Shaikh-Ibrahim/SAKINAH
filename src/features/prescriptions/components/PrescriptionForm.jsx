import { tokens } from '@/shared/theme/theme';
import { prescriptionValue } from './prescriptionLocale';
import { useLocale } from '@/shared/i18n';
import React from 'react';
import { useForm, useFieldArray, Controller, useWatch } from 'react-hook-form';
import {
    Alert,
    Box,
    Paper,
    Typography,
    Button,
    IconButton,
    MenuItem,
    Divider,
    Card,
    CardContent,
    CardHeader,
    Avatar,
    CircularProgress
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import SaveIcon from '@mui/icons-material/Save';
import { ControlledTextField } from '../../../shared/ui/ControlledTextField';
import { FormGrid, FormFieldWrapper } from '../../../shared/ui/FormLayouts';
import { MedicationSearch } from './MedicationSearch';
import { PatientSearch } from './PatientSearch';

// Reusable array of medication forms
const FORMS = ['tablet', 'capsule', 'syrup', 'injection', 'cream', 'inhaler', 'drops', 'other'];
const ROUTES = ['oral', 'topical', 'intravenous', 'intramuscular', 'subcutaneous', 'inhalation', 'opthalmic', 'otic'];
const FREQUENCIES = ['Once daily', 'Twice daily', 'Three times daily', 'Four times daily', 'Every 4 hours', 'Every 6 hours', 'Every 8 hours', 'at bedtime', 'as needed', 'Custom'];

export const PrescriptionForm = ({
    defaultValues,
    onSubmit,
    isSubmitting,
    patientId: initialPatientId,
    initialPatient,
    onCancel
}) => {
    const { t } = useLocale();
    const { control, handleSubmit, setValue, register } = useForm({
        defaultValues: defaultValues || {
            patientId: initialPatientId || '',
            prescriptionDate: new Date().toISOString().split('T')[0],
            diagnosis: '',
            notes: '',
            medications: [{
                medicationName: '',
                genericName: '',
                dosage: '',
                form: '',
                frequency: '',
                customFrequency: '',
                route: '',
                duration: '',
                quantity: '',
                refills: 0,
                instructions: ''
            }]
        }
    });

    const [selectedPatient, setSelectedPatient] = React.useState(initialPatient || null);
    const [submitError, setSubmitError] = React.useState('');
    const save = async (data) => {
        setSubmitError('');
        if (!data.medications?.every(medication => medication.medicationName?.trim())) {
            setSubmitError(t('Enter a medication name on every row.', 'أدخل اسم الدواء في كل صف.'));
            return;
        }
        try {
            await onSubmit(data);
        } catch {
            setSubmitError(t('The demo prescription could not be saved. Try again.', 'تعذّر حفظ الوصفة التجريبية. حاول مجددًا.'));
        }
    };

    const { fields, append, remove } = useFieldArray({
        control,
        name: "medications"
    });

    // useWatch subscribes only this component to medication changes,
    // preventing the full form from re-rendering on every keystroke
    const watchedMedications = useWatch({ control, name: 'medications' });

    const handlePatientSelect = (patient) => {
        setSelectedPatient(patient);
        setValue('patientId', patient?.id || '', { shouldValidate: true });
    };

    const handleMedicationSelect = (index, med) => {
        if (!med) return;
        setValue(`medications.${index}.medicationName`, med.brandName || '');
        setValue(`medications.${index}.genericName`, med.genericName || '');
        // Choosing a name never pre-fills any clinical instructions or dosage.
        setValue(`medications.${index}.form`, '');
        setValue(`medications.${index}.dosage`, '');
        setValue(`medications.${index}.instructions`, '');
    };

    return (
        <form onSubmit={handleSubmit(save)}>
            {submitError && <Alert severity="error" sx={{ mb: 2 }}>{submitError}</Alert>}
            <Alert severity="warning" sx={{ mb: 3 }}>
                {t('Demonstration only. This form does not check allergies or interactions. Use fictional records; the output is not for care or dispensing.', 'للعرض التجريبي فقط. لا يتحقق النموذج من الحساسية أو التداخلات. استخدم بيانات وهمية؛ المخرجات ليست للرعاية أو صرف الأدوية.')}
            </Alert>
            {/* Card 0: Patient Selection (Only if not provided) */}
            {!initialPatientId && (
                <Paper elevation={0} sx={{ p: 3, mb: 3, border: '1px solid', borderColor: 'warning.light', borderRadius: 2, bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255,171,0,0.07)' : '#fff4e5' }}>
                    <Typography
                        variant="h6"
                        gutterBottom
                        sx={{
                            color: "warning.main",
                            fontWeight: "bold"
                        }}>{t("Patient Selection","اختيار المريض")}</Typography>
                    <Divider sx={{ mb: 2 }} />
                    <Controller
                        name="patientId"
                        control={control}
                        rules={{ required: t("You must select a patient", "يجب اختيار المريض") }}
                        render={({ fieldState: { error } }) => (
                            <PatientSearch
                                onSelect={handlePatientSelect}
                                error={!!error}
                                helperText={error?.message}
                            />
                        )}
                    />
                    {selectedPatient && (
                        <Box sx={{ mt: 2, p: 2, bgcolor: 'action.hover', borderRadius: 1, border: '1px solid', borderColor: 'warning.light', display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Avatar sx={{ bgcolor: tokens.primary.main }}>
                                {String(selectedPatient.firstName || '').charAt(0)}
                                {String(selectedPatient.lastName || '').charAt(0)}
                            </Avatar>
                            <Box>
                                <Typography variant="subtitle1" sx={{
                                    fontWeight: "bold"
                                }}>
                                    {String(selectedPatient.firstName || '')} {String(selectedPatient.lastName || '')}
                                </Typography>
                                <Typography variant="body2" sx={{
                                    color: "text.secondary"
                                }}>{t("ID:","المعرّف:")} {String(selectedPatient.id || '').slice(0, 8)} {t("• DOB:","• تاريخ الميلاد:")} {String(selectedPatient.dob || t("N/A","غير متاح"))}
                                </Typography>
                            </Box>
                        </Box>
                    )}
                </Paper>
            )}

            {/* Card 1: Clinical Details */}
            <Paper elevation={0} sx={{ p: 3, mb: 3, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                <Typography variant="h6" gutterBottom color="primary" sx={{
                    fontWeight: "bold"
                }}>{t("Clinical Details","التفاصيل السريرية")}</Typography>
                <Divider sx={{ mb: 2 }} />
                <FormGrid>
                    <FormFieldWrapper>
                        <ControlledTextField
                            name="prescriptionDate"
                            control={control}
                            label={t("Prescription Date","تاريخ الوصفة")}
                            type="date"
                            fullWidth
                            slotProps={{ inputLabel: { shrink: true } }}
                            rules={{ required: t("Date is required", "التاريخ مطلوب") }}
                        />
                    </FormFieldWrapper>
                    <FormFieldWrapper>
                        <ControlledTextField
                            name="diagnosis"
                            control={control}
                            label={t("Diagnosis / Indication","التشخيص أو دواعي الاستخدام")}
                            fullWidth
                            rules={{ required: t("Diagnosis is required", "التشخيص مطلوب") }}
                        />
                    </FormFieldWrapper>
                </FormGrid>
            </Paper>

            {/* Card 2: Medications */}
            <Paper elevation={0} sx={{ p: 3, mb: 3, border: '1px solid', borderColor: 'divider', borderRadius: 2, bgcolor: 'action.hover' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="h6" color="primary" sx={{
                        fontWeight: "bold"
                    }}>{t("Medications","الأدوية")}</Typography>
                    <Button
                        startIcon={<AddIcon />}
                        variant="contained"
                        size="small"
                        onClick={() => append({
                            medicationName: '', genericName: '', dosage: '', form: '',
                            frequency: '', route: '', duration: '',
                            quantity: '', refills: 0, instructions: ''
                        })}
                        sx={{ bgcolor: tokens.primary.main, '&:hover': { bgcolor: tokens.primary.dark } }}
                    >{t("Add Medication","إضافة دواء")} </Button>
                </Box>

                {fields.map((field, index) => {
                    const frequency = watchedMedications?.[index]?.frequency;

                    return (
                        <Card key={field.id} elevation={3} sx={{ mb: 3, overflow: 'visible', borderRadius: 2 }}>
                            <CardHeader
                                title={t(`Medication ${index + 1}`, `الدواء ${index + 1}`)}
                                slotProps={{ title: { variant: 'subtitle2', sx: { color: 'text.secondary', fontWeight: 700 } } }}
                                action={
                                    <IconButton onClick={() => remove(index)} aria-label={t("Remove medication", "إزالة الدواء")} color="error" disabled={fields.length === 1} size="small">
                                        <DeleteIcon />
                                    </IconButton>
                                }
                                sx={{ pb: 0, pt: 1.5, px: 2 }}
                            />
                            <CardContent sx={{ pt: 1 }}>
                                <FormGrid>
                                    <FormFieldWrapper fullWidth>
                                        <MedicationSearch
                                            value={watchedMedications?.[index]?.medicationName}
                                            onSelect={(med) => handleMedicationSelect(index, med)}
                                        />
                                        <input type="hidden" {...register(`medications.${index}.medicationName`)} />
                                        <input type="hidden" {...register(`medications.${index}.genericName`)} />

                                        {watchedMedications[index]?.medicationName && (
                                            <Typography variant="body2" color="primary" sx={{ mt: 1, fontWeight: 'bold' }}>{t("Selected:","المحدّد:")} {watchedMedications[index].medicationName} ({watchedMedications[index].genericName})
                                            </Typography>
                                        )}
                                    </FormFieldWrapper>

                                    <FormFieldWrapper>
                                        <ControlledTextField
                                            name={`medications.${index}.dosage`}
                                            control={control}
                                            label={t("Dosage","الجرعة")}
                                            fullWidth
                                            rules={{ required: t("Required", "مطلوب") }}

                                        />
                                    </FormFieldWrapper>
                                    <FormFieldWrapper>
                                        <ControlledTextField
                                            name={`medications.${index}.form`}
                                            control={control}
                                            label={t("Form","الشكل الدوائي")}
                                            select
                                            fullWidth
                                            rules={{ required: t("Required", "مطلوب") }}
                                        >
                                            {FORMS.map(f => <MenuItem key={f} value={f}>{prescriptionValue(t, f)}</MenuItem>)}
                                        </ControlledTextField>
                                    </FormFieldWrapper>

                                    <FormFieldWrapper>
                                        <ControlledTextField
                                            name={`medications.${index}.route`}
                                            control={control}
                                            label={t("Route","طريقة الإعطاء")}
                                            select
                                            fullWidth
                                            rules={{ required: t("Required", "مطلوب") }}
                                        >
                                            {ROUTES.map(r => <MenuItem key={r} value={r}>{prescriptionValue(t, r)}</MenuItem>)}
                                        </ControlledTextField>
                                    </FormFieldWrapper>
                                    <FormFieldWrapper>
                                        <ControlledTextField
                                            name={`medications.${index}.frequency`}
                                            control={control}
                                            label={t("Frequency","التكرار")}
                                            select
                                            fullWidth
                                            rules={{ required: t("Required", "مطلوب") }}
                                        >
                                            {FREQUENCIES.map(f => <MenuItem key={f} value={f}>{prescriptionValue(t, f)}</MenuItem>)}
                                        </ControlledTextField>
                                    </FormFieldWrapper>

                                    {frequency === 'Custom' && (
                                        <FormFieldWrapper fullWidth>
                                            <ControlledTextField
                                                name={`medications.${index}.customFrequency`}
                                                control={control}
                                                label={t("Custom Frequency Instructions","تعليمات مخصصة للتكرار")}
                                                fullWidth

                                                rules={{ required: t("Custom frequency is required", "يجب إدخال تعليمات التكرار المخصصة") }}
                                            />
                                        </FormFieldWrapper>
                                    )}

                                    <FormFieldWrapper>
                                        <ControlledTextField
                                            name={`medications.${index}.duration`}
                                            control={control}
                                            label={t("Duration","المدة")}
                                            fullWidth

                                        />
                                    </FormFieldWrapper>
                                    <FormFieldWrapper>
                                        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                                            <ControlledTextField
                                                name={`medications.${index}.quantity`}
                                                control={control}
                                                label={t("Qty","الكمية")}
                                                type="number"
                                                fullWidth
                                                rules={{ required: t("Req", "مطلوب") }}
                                            />
                                            <ControlledTextField
                                                name={`medications.${index}.refills`}
                                                control={control}
                                                label={t("Refills","مرات إعادة الصرف")}
                                                type="number"
                                                fullWidth
                                            />
                                        </Box>
                                    </FormFieldWrapper>

                                    <FormFieldWrapper fullWidth>
                                        <ControlledTextField
                                            name={`medications.${index}.instructions`}
                                            control={control}
                                            label={t("Special Instructions (Sig)","تعليمات خاصة")}
                                            fullWidth
                                            multiline
                                            rows={2}

                                        />
                                    </FormFieldWrapper>
                                </FormGrid>
                            </CardContent>
                        </Card>
                    );
                })}
            </Paper>

            {/* Card 3: Internal Notes */}
            <Paper elevation={0} sx={{ p: 3, mb: 3, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                <Typography variant="h6" gutterBottom color="primary" sx={{
                    fontWeight: "bold"
                }}>{t("Internal Notes","الملاحظات الداخلية")}</Typography>
                <Divider sx={{ mb: 2 }} />
                <ControlledTextField
                    name="notes"
                    control={control}
                    label={t("Internal Clinical Notes (Not Printed)","الملاحظات السريرية الداخلية (لا تُطبع)")}
                    fullWidth
                    multiline
                    rows={3}
                />
            </Paper>

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, py: 2 }}>
                <Button variant="outlined" color="inherit" onClick={onCancel} size="large">{t("Cancel","إلغاء")} </Button>
                <Button
                    type="submit"
                    variant="contained"
                    disabled={isSubmitting}
                    startIcon={isSubmitting ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
                    size="large"
                    sx={{ bgcolor: tokens.primary.main, '&:hover': { bgcolor: tokens.primary.dark }, px: 4 }}
                >
                    {isSubmitting ? t("Saving...","جارٍ الحفظ…") : t("Save Prescription","حفظ الوصفة")}
                </Button>
            </Box>
        </form>
    );
};
