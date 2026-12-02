import { useLocale } from '@/shared/i18n';
import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import {
    Alert, Box,
    Typography,
    TextField,
    Button,
    MenuItem,
    IconButton,
    Card,
    CardContent,
    Tooltip,
    InputAdornment,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import SaveIcon from '@mui/icons-material/Save';
import PersonIcon from '@mui/icons-material/Person';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import MonitorHeartIcon from '@mui/icons-material/MonitorHeart';
import CoronavirusIcon from '@mui/icons-material/Coronavirus';
import { Button as LoadingButton } from '@mui/material';

import { useNavigate } from 'react-router-dom';
import { ConfirmModal } from '../../../shared/ui/ConfirmModal';

// Import our new layout primitives
import { FormGrid, FormField, FullWidthField, FormSection, FormFooter } from './FormStyles';

const defaultValues = {
    firstName: '',
    lastName: '',
    gender: '',
    dob: null,
    phone: '',
    email: '',
    address: '',
    chiefComplaint: '',
    complaintDuration: '',
    complaintSeverity: '',
    notes: '',
    symptoms: [],
    vitals: { bp: '', hr: '', temp: '', weight: '' },
};

const SectionHeader = ({ icon: Icon, title }) => (
    <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, borderBottom: '1px solid', borderColor: 'divider', pb: 1 }}>
        <Icon color="primary" sx={{ mr: 1, fontSize: 24 }} />
        <Typography variant="h6" fontWeight="600" color="text.primary">
            {title}
        </Typography>
    </Box>
);

export const PatientForm = ({ defaultValues: initialValues, onSubmit, isSubmitting, isEditMode }) => {
    const { t } = useLocale();
    const navigate = useNavigate();
    const { control, handleSubmit, reset, formState: { errors, isDirty } } = useForm({
        defaultValues: initialValues || defaultValues,
        mode: 'onBlur',
    });

    const [saveFailed, setSaveFailed] = useState(false);
    const [modalConfig, setModalConfig] = useState({
        open: false,
        title: '',
        message: '',
        onConfirm: () => { },
    });

    const { fields, append, remove } = useFieldArray({
        control,
        name: 'symptoms',
    });

    useEffect(() => {
        if (initialValues) {
            reset(initialValues);
        }
    }, [initialValues, reset]);

    const handleResetClick = () => {
        if (!isDirty) {
            reset();
            return;
        }
        setModalConfig({
            open: true,
            title: t("Discard Changes", "تجاهل التغييرات"),
            message: t("Are you sure you want to reset the form? All unsaved changes will be lost.", "هل تريد إعادة ضبط النموذج؟ ستفقد التغييرات غير المحفوظة."),
            onConfirm: () => {
                reset();
                setModalConfig(prev => ({ ...prev, open: false }));
            }
        });
    };

    const handleCancelClick = () => {
        if (!isDirty) {
            navigate(-1);
            return;
        }
        setModalConfig({
            open: true,
            title: t("Discard Changes", "تجاهل التغييرات"),
            message: t("You have unsaved changes. Are you sure you want to quit editing?", "لديك تغييرات غير محفوظة. هل تريد الخروج من التعديل؟"),
            onConfirm: () => {
                navigate(-1);
            }
        });
    };

    const submit = async (values) => {
        setSaveFailed(false);
        try {
            await onSubmit(values);
        } catch {
            setSaveFailed(true);
        }
    };

    const closeModal = () => setModalConfig(prev => ({ ...prev, open: false }));

    return (
        <form onSubmit={handleSubmit(submit)}>
            <Alert severity="info" sx={{ mb: 2 }}>
                {t("Demo only. Enter fictional patient information.", "للعرض التجريبي فقط. أدخل بيانات مرضى وهمية.")}
            </Alert>

            {/* 1. Personal Information */}
            <FormSection>
                <SectionHeader icon={PersonIcon} title={t("Personal Information", "المعلومات الشخصية")} />
                <FormGrid>
                    <FormField>
                        <Controller
                            name="firstName"
                            control={control}
                            rules={{ required: t("First name is required", "الاسم الأول مطلوب") }}
                            render={({ field }) => (
                                <TextField {...field} label={t("First Name", "الاسم الأول")} fullWidth error={!!errors.firstName} helperText={errors.firstName?.message} />
                            )}
                        />
                    </FormField>
                    <FormField>
                        <Controller
                            name="lastName"
                            control={control}
                            rules={{ required: t("Last name is required", "اسم العائلة مطلوب") }}
                            render={({ field }) => (
                                <TextField {...field} label={t("Last Name", "اسم العائلة")} fullWidth error={!!errors.lastName} helperText={errors.lastName?.message} />
                            )}
                        />
                    </FormField>

                    <FormField>
                        <Controller
                            name="gender"
                            control={control}
                            rules={{ required: t("Gender is required", "الجنس مطلوب") }}
                            render={({ field }) => (
                                <TextField {...field} select label={t("Gender", "الجنس")} fullWidth error={!!errors.gender} helperText={errors.gender?.message}>
                                    <MenuItem value="male">{t("Male", "ذكر")}</MenuItem>
                                    <MenuItem value="female">{t("Female", "أنثى")}</MenuItem>
                                    <MenuItem value="other">{t("Other", "أخرى")}</MenuItem>
                                </TextField>
                            )}
                        />
                    </FormField>
                    <FormField>
                        <Controller
                            name="dob"
                            control={control}
                            rules={{ required: t("Date of Birth is required", "تاريخ الميلاد مطلوب") }}
                            render={({ field }) => (
                                <TextField
                                    {...field}
                                    type="date"
                                    label={t("Date of Birth", "تاريخ الميلاد")}
                                    fullWidth
                                    slotProps={{ inputLabel: { shrink: true } }}
                                    error={!!errors.dob}
                                    helperText={errors.dob?.message}
                                    value={field.value ? new Date(field.value).toISOString().split('T')[0] : ''}
                                />
                            )}
                        />
                    </FormField>

                    <FormField>
                        <Controller
                            name="phone"
                            control={control}
                            rules={{ required: t("Phone is required", "رقم الهاتف مطلوب"), pattern: { value: /^[0-9+\s-]{7,15}$/, message: t("Invalid phone", "رقم الهاتف غير صالح") } }}
                            render={({ field }) => (
                                <TextField {...field} label={t("Phone Number", "رقم الهاتف")} fullWidth error={!!errors.phone} helperText={errors.phone?.message} />
                            )}
                        />
                    </FormField>
                    <FormField>
                        <Controller
                            name="email"
                            control={control}
                            rules={{ pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: t("Invalid email", "البريد الإلكتروني غير صالح") } }}
                            render={({ field }) => (
                                <TextField {...field} label={t("Email (Optional)", "البريد الإلكتروني (اختياري)")} fullWidth error={!!errors.email} helperText={errors.email?.message} />
                            )}
                        />
                    </FormField>

                    <FullWidthField>
                        <Controller
                            name="address"
                            control={control}
                            render={({ field }) => (
                                <TextField {...field} label={t("Address", "العنوان")} fullWidth multiline rows={2} placeholder={t("Full address including city and region", "العنوان الكامل، بما في ذلك المدينة والمنطقة")} />
                            )}
                        />
                    </FullWidthField>
                </FormGrid>
            </FormSection>

            {/* 2. Clinical Intake */}
            <FormSection>
                <SectionHeader icon={MedicalServicesIcon} title={t("Clinical Intake", "التقييم السريري الأولي")} />
                <FormGrid>
                    <FormField>
                        <Controller
                            name="chiefComplaint"
                            control={control}
                            rules={{ required: t("Chief Complaint is required", "الشكوى الرئيسية مطلوبة") }}
                            render={({ field }) => (
                                <TextField {...field} label={t("Chief Complaint", "الشكوى الرئيسية")} placeholder={t("e.g. Headache", "مثل: صداع")} fullWidth error={!!errors.chiefComplaint} helperText={errors.chiefComplaint?.message} />
                            )}
                        />
                    </FormField>
                    <FormField>
                        <Controller
                            name="complaintDuration"
                            control={control}
                            rules={{ required: t("Duration is required", "المدة مطلوبة") }}
                            render={({ field }) => (
                                <TextField {...field} label={t("Duration", "المدة")} placeholder={t("e.g. 3 days", "مثل: 3 أيام")} fullWidth error={!!errors.complaintDuration} helperText={errors.complaintDuration?.message} />
                            )}
                        />
                    </FormField>

                    <FormField>
                        <Controller
                            name="complaintSeverity"
                            control={control}
                            rules={{ required: t("Severity is required", "الشدة مطلوبة") }}
                            render={({ field }) => (
                                <TextField {...field} select label={t("Severity", "الشدة")} fullWidth error={!!errors.complaintSeverity} helperText={errors.complaintSeverity?.message}>
                                    <MenuItem value="Low">{t("Low", "منخفض")}</MenuItem>
                                    <MenuItem value="Medium">{t("Medium", "متوسط")}</MenuItem>
                                    <MenuItem value="High">{t("High", "مرتفع")}</MenuItem>
                                    <MenuItem value="Critical">{t("Critical", "حرج")}</MenuItem>
                                </TextField>
                            )}
                        />
                    </FormField>
                    <FormField /> {/* Empty spacer to keep grid alignment if wanted, or let Notes span. 
                                     Prompt said: flow nicely -> Notes span 2 cols is standard. */}

                    <FullWidthField>
                        <Controller
                            name="notes"
                            control={control}
                            render={({ field }) => (
                                <TextField {...field} label={t("Clinical Notes", "الملاحظات السريرية")} multiline rows={4} fullWidth placeholder={t("Observation notes...", "ملاحظات المراقبة…")} />
                            )}
                        />
                    </FullWidthField>
                </FormGrid>
            </FormSection>

            {/* 3. Symptoms */}
            <FormSection>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, borderBottom: '1px solid', borderColor: 'divider', pb: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <CoronavirusIcon color="primary" sx={{ mr: 1, fontSize: 24 }} />
                        <Typography variant="h6" fontWeight="600">{t("Symptoms", "الأعراض")}</Typography>
                    </Box>
                    <Button startIcon={<AddIcon />} variant="outlined" onClick={() => append({ name: '', severity: 'Low', duration: '' })}>
                        {t("Add Symptom", "إضافة عَرَض")}
                    </Button>
                </Box>

                {fields.length === 0 ? (
                    <Box sx={{ py: 4, textAlign: 'center', bgcolor: 'action.hover', borderRadius: 2 }}>
                        <Typography variant="body2" color="text.secondary">{t("No symptoms recorded.", "لا توجد أعراض مسجّلة.")}</Typography>
                    </Box>
                ) : (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        {fields.map((item, index) => (
                            <Card key={item.id} variant="outlined" sx={{ bgcolor: 'background.paper' }}>
                                <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                                    {/* Using FormGrid here too for consistency within cards */}
                                    <FormGrid>
                                        <FullWidthField onClick={(e) => e.stopPropagation()} sx={{ gridColumn: { md: 'span 1' } }}>
                                            <Controller
                                                name={`symptoms.${index}.name`}
                                                control={control}
                                                rules={{ required: t("Required", "مطلوب") }}
                                                render={({ field }) => (
                                                    <TextField {...field} label={t("Symptom Name", "اسم العرض")} fullWidth size="small" error={!!errors.symptoms?.[index]?.name} />
                                                )}
                                            />
                                        </FullWidthField>

                                        <FormField>
                                            <Controller
                                                name={`symptoms.${index}.severity`}
                                                control={control}
                                                rules={{ required: t("Required", "مطلوب") }}
                                                render={({ field }) => (
                                                    <TextField {...field} select label={t("Severity", "الشدة")} fullWidth size="small" error={!!errors.symptoms?.[index]?.severity}>
                                                        <MenuItem value="Low">{t("Low", "منخفض")}</MenuItem>
                                                        <MenuItem value="Medium">{t("Medium", "متوسط")}</MenuItem>
                                                        <MenuItem value="High">{t("High", "مرتفع")}</MenuItem>
                                                    </TextField>
                                                )}
                                            />
                                        </FormField>

                                        <FormField sx={{ position: 'relative' }}>
                                            <Controller
                                                name={`symptoms.${index}.duration`}
                                                control={control}
                                                render={({ field }) => (
                                                    <TextField {...field} label={t("Duration", "المدة")} fullWidth size="small" />
                                                )}
                                            />
                                            {/* Delete Button ABSOLUTE positioned or in grid? 
                                                Grid 50/50 makes 3 items hard. 
                                                Let's stick to standard grid flow: 
                                                Name (50%), Severity (50%), Duration (50%), Delete (50%)? No.
                                                Let's just use flex for this specific row or a nested grid.
                                            */}
                                        </FormField>

                                        <FormField sx={{ justifyContent: 'center', alignItems: 'flex-end' }}>
                                            <Button color="error" startIcon={<DeleteIcon />} onClick={() => remove(index)}>
                                                {t("Remove", "إزالة")}
                                            </Button>
                                        </FormField>
                                    </FormGrid>
                                </CardContent>
                            </Card>
                        ))}
                    </Box>
                )}
            </FormSection>

            {/* 4. Vitals */}
            <FormSection>
                <SectionHeader icon={MonitorHeartIcon} title={t("Vitals (Optional)", "العلامات الحيوية (اختياري)")} />
                <FormGrid>
                    <FormField>
                        <Controller
                            name="vitals.bp"
                            control={control}
                            render={({ field }) => <TextField {...field} label={t("Blood Pressure", "ضغط الدم")} placeholder="120/80" fullWidth />}
                        />
                    </FormField>
                    <FormField>
                        <Controller
                            name="vitals.hr"
                            control={control}
                            render={({ field }) => (
                                <TextField {...field} label={t("Heart Rate", "معدل نبض القلب")} placeholder="72" fullWidth slotProps={{ input: { endAdornment: <InputAdornment position="end">{t("bpm", "نبضة/دقيقة")}</InputAdornment> } }} />
                            )}
                        />
                    </FormField>
                    <FormField>
                        <Controller
                            name="vitals.temp"
                            control={control}
                            render={({ field }) => (
                                <TextField {...field} label={t("Temperature", "درجة الحرارة")} placeholder="37.0" fullWidth slotProps={{ input: { endAdornment: <InputAdornment position="end">°C</InputAdornment> } }} />
                            )}
                        />
                    </FormField>
                    <FormField>
                        <Controller
                            name="vitals.weight"
                            control={control}
                            render={({ field }) => (
                                <TextField {...field} label={t("Weight", "الوزن")} placeholder="70" fullWidth slotProps={{ input: { endAdornment: <InputAdornment position="end">{t("kg", "كغم")}</InputAdornment> } }} />
                            )}
                        />
                    </FormField>
                </FormGrid>
            </FormSection>

            {saveFailed && <Alert severity="error" sx={{ mb: 2 }}>{t("Could not save the patient. Please try again.", "تعذّر حفظ سجل المريض. حاول مرة أخرى.")}</Alert>}
            <FormFooter>
                <Button variant="text" color="inherit" onClick={handleCancelClick} disabled={isSubmitting}>
                    {t("Cancel", "إلغاء")}
                </Button>
                <Button variant="text" color="warning" onClick={handleResetClick} disabled={isSubmitting}>
                    {t("Reset Form", "إعادة ضبط النموذج")}
                </Button>
                <LoadingButton
                    loading={isSubmitting}
                    variant="contained"
                    size="large"
                    startIcon={<SaveIcon />}
                    type="submit"
                    sx={{ px: { xs: 2, sm: 4 } }}
                >
                    {isEditMode ? t("Update Patient", "تحديث بيانات المريض") : t("Save Patient", "حفظ بيانات المريض")}
                </LoadingButton>
            </FormFooter>

            <ConfirmModal
                open={modalConfig.open}
                title={modalConfig.title}
                message={modalConfig.message}
                onConfirm={modalConfig.onConfirm}
                onCancel={closeModal}
                confirmText={t("Discard", "تجاهل")}
                severity="error"
            />
        </form>
    );
};

PatientForm.propTypes = {
    defaultValues: PropTypes.object,
    onSubmit: PropTypes.func.isRequired,
    isSubmitting: PropTypes.bool,
    isEditMode: PropTypes.bool,
};
