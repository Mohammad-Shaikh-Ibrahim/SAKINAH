import { tokens } from '@/shared/theme/theme';
import { prayerName } from './appointmentLocale';
import { useLocale } from '@/shared/i18n';
import React, { useEffect, useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    MenuItem,
    Alert,
    Box,
    Autocomplete,
    TextField,
} from '@mui/material';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import MosqueIcon from '@mui/icons-material/Mosque';
import { Button as LoadingButton } from '@mui/material';
import { ControlledTextField } from '../../../shared/ui/ControlledTextField';
import { FormGrid, FormFieldWrapper, ModalContentWrapper } from '../../../shared/ui/FormLayouts';
import { usePatients } from '../../patients/api/usePatients';
import { useCreateAppointment, useUpdateAppointment, useCheckAppointmentConflict } from '../hooks/useAppointments';
import { checkPrayerConflict } from '../../../shared/utils/prayerTimes';
import { format, addMinutes } from 'date-fns';

export const AppointmentFormModal = ({ open, onClose, appointment, initialDate, initialTime }) => {
    const { t } = useLocale();
    const isEditMode = !!appointment;
    const { data: patientsData } = usePatients({ limit: 100 });
    const createMutation = useCreateAppointment();
    const [submitError, setSubmitError] = React.useState('');
    const updateMutation = useUpdateAppointment();

    const { control, handleSubmit, reset, setValue } = useForm({
        defaultValues: {
            patientId: '',
            patientName: '',
            appointmentDate: format(new Date(), 'yyyy-MM-dd'),
            startTime: '09:00',
            duration: 30,
            type: 'consultation',
            reason: '',
            notes: '',
        }
    });

    const watchDuration = useWatch({ control, name: 'duration' });
    const watchStartTime = useWatch({ control, name: 'startTime' });
    const watchDate = useWatch({ control, name: 'appointmentDate' });
    const watchPatientId = useWatch({ control, name: 'patientId' });

    // Compute endTime for conflict check
    const conflictEndTime = (() => {
        if (!watchStartTime || !watchDuration) return null;
        const [h, m] = watchStartTime.split(':').map(Number);
        const start = new Date();
        start.setHours(h, m, 0, 0);
        return format(addMinutes(start, Number(watchDuration)), 'HH:mm');
    })();

    const prayerConflict = useMemo(
        () => checkPrayerConflict(watchDate, watchStartTime, watchDuration),
        [watchDate, watchStartTime, watchDuration]
    );

    const { data: conflictData } = useCheckAppointmentConflict({
        date: watchDate,
        startTime: watchStartTime,
        endTime: conflictEndTime,
        excludeId: appointment?.id || null,
    });

    useEffect(() => {
        if (open) {
            if (isEditMode) {
                reset({
                    ...appointment,
                });
            } else {
                reset({
                    patientId: '',
                    patientName: '',
                    appointmentDate: initialDate || format(new Date(), 'yyyy-MM-dd'),
                    startTime: initialTime || '09:00',
                    duration: 30,
                    type: 'consultation',
                    reason: '',
                    notes: '',
                });
            }
        }
    }, [open, appointment, reset, isEditMode, initialDate, initialTime]);

    const onSubmit = async (data) => {
        setSubmitError('');
        if (!data.patientId) {
            setSubmitError(t('Please select a patient.', 'يرجى اختيار المريض.'));
            return;
        }
        // Calculate endTime
        const [hours, mins] = data.startTime.split(':').map(Number);
        const startDate = new Date();
        startDate.setHours(hours, mins, 0, 0);
        const endDate = addMinutes(startDate, data.duration);
        const endTime = format(endDate, 'HH:mm');
        if (endTime <= data.startTime) {
            setSubmitError(t('The appointment must end on the same calendar day.', 'يجب أن ينتهي الموعد في اليوم نفسه.'));
            return;
        }
        const payload = { ...data, endTime };

        try {
            if (isEditMode) {
                await updateMutation.mutateAsync({ id: appointment.id, data: payload });
            } else {
                await createMutation.mutateAsync(payload);
            }
            onClose();
        } catch {
            setSubmitError(t('The appointment could not be saved. Please try again.', 'تعذّر حفظ الموعد. يرجى المحاولة مرة أخرى.'));
        }
    };

    const patientOptions = patientsData?.data || [];

    return (
        <Dialog open={open} onClose={() => { setSubmitError(''); onClose(); }} maxWidth="sm" fullWidth>
            <DialogTitle fontWeight="bold">
                {isEditMode ? t("Edit Appointment","تعديل الموعد") : t("Book New Appointment","حجز موعد جديد")}
            </DialogTitle>
            <DialogContent dividers>
                {submitError && <Alert severity="error" sx={{ mb: 2 }}>{submitError}</Alert>}
                <ModalContentWrapper component="form">
                    <FormGrid>
                        <FormFieldWrapper fullWidth>
                            <Autocomplete
                                options={patientOptions}
                                clearText={t('Clear', 'مسح')}
                                closeText={t('Close', 'إغلاق')}
                                openText={t('Open options', 'فتح الخيارات')}
                                noOptionsText={t('No patients found', 'لم يتم العثور على مرضى')}
                                getOptionLabel={(option) => `${option.firstName} ${option.lastName} (${option.phone})`}
                                value={patientOptions.find(p => p.id === watchPatientId) || null}
                                onChange={(event, newValue) => {
                                    setValue('patientId', newValue?.id || '');
                                    setValue('patientName', newValue ? `${newValue.firstName} ${newValue.lastName}` : '');
                                }}
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        label={t("Select Patient","اختيار المريض")}
                                        required
                                    />
                                )}
                            />
                        </FormFieldWrapper>

                        <FormFieldWrapper>
                            <ControlledTextField
                                name="appointmentDate"
                                control={control}
                                label={t("Date","التاريخ")}
                                type="date"
                                fullWidth
                                slotProps={{ inputLabel: { shrink: true } }}
                                rules={{ required: t("Date is required", "التاريخ مطلوب") }}
                            />
                        </FormFieldWrapper>

                        <FormFieldWrapper>
                            <ControlledTextField
                                name="startTime"
                                control={control}
                                label={t("Start Time","وقت البداية")}
                                type="time"
                                fullWidth
                                slotProps={{ inputLabel: { shrink: true } }}
                                rules={{ required: t("Start time is required", "وقت البدء مطلوب") }}
                            />
                        </FormFieldWrapper>

                        <FormFieldWrapper>
                            <ControlledTextField
                                name="duration"
                                control={control}
                                label={t("Duration (minutes)","المدة بالدقائق")}
                                select
                                fullWidth
                                rules={{ required: t("Duration is required", "المدة مطلوبة") }}
                            >
                                <MenuItem value={15}>{t("15 Minutes","١٥ دقيقة")}</MenuItem>
                                <MenuItem value={30}>{t("30 Minutes","٣٠ دقيقة")}</MenuItem>
                                <MenuItem value={45}>{t("45 Minutes","٤٥ دقيقة")}</MenuItem>
                                <MenuItem value={60}>{t("1 Hour","ساعة واحدة")}</MenuItem>
                            </ControlledTextField>
                        </FormFieldWrapper>

                        <FormFieldWrapper>
                            <ControlledTextField
                                name="type"
                                control={control}
                                label={t("Appointment Type","نوع الموعد")}
                                select
                                fullWidth
                                rules={{ required: t("Type is required", "النوع مطلوب") }}
                            >
                                <MenuItem value="consultation">{t("Consultation","استشارة")}</MenuItem>
                                <MenuItem value="follow-up">{t("Follow-up","متابعة")}</MenuItem>
                                <MenuItem value="emergency">{t("Emergency","طارئ")}</MenuItem>
                                <MenuItem value="procedure">{t("Procedure","إجراء")}</MenuItem>
                            </ControlledTextField>
                        </FormFieldWrapper>

                        <FormFieldWrapper fullWidth>
                            <ControlledTextField
                                name="reason"
                                control={control}
                                label={t("Reason / Chief Complaint","السبب أو الشكوى الرئيسية")}
                                fullWidth
                                multiline
                                rows={2}
                                rules={{
                                    required: t("Reason is required", "السبب مطلوب"),
                                    minLength: { value: 5, message: t("Minimum 5 characters","خمسة أحرف على الأقل") }
                                }}
                            />
                        </FormFieldWrapper>

                        <FormFieldWrapper fullWidth>
                            <ControlledTextField
                                name="notes"
                                control={control}
                                label={t("Additional Notes","ملاحظات إضافية")}
                                fullWidth
                                multiline
                                rows={2}
                            />
                        </FormFieldWrapper>
                    </FormGrid>
                </ModalContentWrapper>
            </DialogContent>

            {conflictData?.hasConflict && (
                <Box sx={{ px: 3, pt: 1 }}>
                    <Alert severity="warning" icon={<WarningAmberIcon fontSize="inherit" />}>{t("This time slot conflicts with an existing appointment. You can still book, but please verify.","هذا الوقت يتداخل مع موعد آخر. راجع الجدول قبل تأكيد الحجز.")} </Alert>
                </Box>
            )}

            {prayerConflict.conflicting && (
                <Box sx={{ px: 3, pt: 1 }}>
                    <Alert severity="info" icon={<MosqueIcon fontSize="inherit" />}>{t("This appointment overlaps with","يتداخل هذا الموعد مع صلاة")} <strong>{prayerConflict.prayers.map(name => prayerName(t, name)).join(t(', ', '، '))}</strong> {t("prayer time. Consider adjusting the schedule to accommodate staff and patient observance.",". يمكنك تعديل الجدول لمراعاة وقت الصلاة للموظفين والمرضى.")} </Alert>
                </Box>
            )}

            <DialogActions sx={{ px: 3, py: 2 }}>
                <Button onClick={() => { setSubmitError(''); onClose(); }} color="inherit">{t("Cancel","إلغاء")}</Button>
                <LoadingButton
                    variant="contained"
                    onClick={handleSubmit(onSubmit)}
                    loading={createMutation.isPending || updateMutation.isPending}
                    sx={{ bgcolor: tokens.primary.main, '&:hover': { bgcolor: tokens.primary.dark } }}
                >
                    {isEditMode ? t("Update","تحديث") : t("Book Appointment","حجز موعد")}
                </LoadingButton>
            </DialogActions>
        </Dialog>
    );
};
