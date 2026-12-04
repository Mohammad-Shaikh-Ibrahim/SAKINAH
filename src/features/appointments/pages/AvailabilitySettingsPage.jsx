import { tokens } from '@/shared/theme/theme';
import { appointmentDate } from '../components/appointmentLocale';
import { useLocale } from '@/shared/i18n';
import React, { useEffect, useState } from 'react';
import { useForm, useFieldArray, useWatch } from 'react-hook-form';
import {
    Box,
    Paper,
    Typography,
    Grid,
    Button,
    Container,
    Divider,
    FormControlLabel,
    Switch,
    Alert,
    TextField,
    List,
    ListItem,
    ListItemText,
    ListItemSecondaryAction,
    IconButton,
    Chip,
    Skeleton,
} from '@mui/material';
import { Button as LoadingButton } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { Helmet } from 'react-helmet-async';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import EventBusyIcon from '@mui/icons-material/EventBusy';
import AddIcon from '@mui/icons-material/Add';
import SaveIcon from '@mui/icons-material/Save';
import { format, isAfter, isBefore, parseISO, isValid, startOfDay } from 'date-fns';
import { useDispatch } from 'react-redux';
import { ControlledTextField } from '../../../shared/ui/ControlledTextField';
import { useDoctorAvailability, useUpdateAvailability, useTimeOffBlocks, useAddTimeOffBlock, useRemoveTimeOffBlock } from '../hooks/useAppointments';
import { showToast } from '../../../shared/ui/uiSlice';

const TimeOffSection = () => {
    const { t, locale } = useLocale();
    const dispatch = useDispatch();
    const { data: blocks = [], isLoading } = useTimeOffBlocks();
    const addMutation = useAddTimeOffBlock();
    const removeMutation = useRemoveTimeOffBlock();

    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [reason, setReason] = useState('');

    const handleAdd = async () => {
        if (!isValid(startDate) || !isValid(endDate)) {
            dispatch(showToast({ message: t("Please select start and end dates","يرجى اختيار تاريخ البداية والنهاية"), severity: 'warning' }));
            return;
        }
        if (isAfter(startDate, endDate)) {
            dispatch(showToast({ message: t("Start date must be before end date","يجب ألّا يسبق تاريخ النهاية تاريخ البداية"), severity: 'warning' }));
            return;
        }
        try {
            await addMutation.mutateAsync({
                startDate: format(startDate, 'yyyy-MM-dd'),
                endDate: format(endDate, 'yyyy-MM-dd'),
                reason: reason.trim() || 'Time off',
            });
            dispatch(showToast({ message: t("Time-off block added","تمت إضافة الإجازة"), severity: 'success' }));
            setStartDate(null);
            setEndDate(null);
            setReason('');
        } catch {
            dispatch(showToast({ message: t("Failed to add time-off block","تعذّرت إضافة الإجازة"), severity: 'error' }));
        }
    };

    const handleRemove = async (blockId) => {
        try {
            await removeMutation.mutateAsync(blockId);
            dispatch(showToast({ message: t("Time-off block removed","تم حذف الإجازة"), severity: 'success' }));
        } catch {
            dispatch(showToast({ message: t("Failed to remove block","تعذّر حذف الإجازة"), severity: 'error' }));
        }
    };

    const now = startOfDay(new Date());
    const upcoming = blocks.filter(b => !isBefore(parseISO(b.endDate), now));
    const past = blocks.filter(b => isBefore(parseISO(b.endDate), now));

    return (
        <Paper sx={{ p: 3, mt: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <EventBusyIcon color="warning" />
                <Typography variant="h6">{t("Time-Off Management","إدارة الإجازات")}</Typography>
            </Box>
            <Divider sx={{ mb: 2 }} />

            {/* Add new block */}
            <Typography variant="subtitle2" gutterBottom sx={{
                fontWeight: "bold"
            }}>{t("Add Time Off","إضافة إجازة")}</Typography>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start', flexWrap: 'wrap', mb: 3 }}>
                <DatePicker
                    label={t("Start Date","تاريخ البداية")}
                    value={startDate}
                    onChange={setStartDate}
                    slotProps={{ textField: { size: 'small', sx: { width: 160 } } }}
                />
                <DatePicker
                    label={t("End Date","تاريخ الانتهاء")}
                    value={endDate}
                    onChange={setEndDate}
                    minDate={startDate}
                    slotProps={{ textField: { size: 'small', sx: { width: 160 } } }}
                />
                <TextField
                    label={t("Reason (optional)","السبب (اختياري)")}
                    value={reason}
                    onChange={e => setReason(e.target.value)}
                    size="small"
                    sx={{ width: 220 }}
                    placeholder={t("Vacation, conference, sick leave…","عطلة، مؤتمر، إجازة مرضية…")}
                />
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={handleAdd}
                    disabled={addMutation.isPending}
                    sx={{ alignSelf: 'center', bgcolor: tokens.primary.main, '&:hover': { bgcolor: tokens.primary.dark } }}
                >{t("Add","إضافة")} </Button>
            </Box>

            {/* Upcoming blocks */}
            <Typography variant="subtitle2" gutterBottom sx={{
                fontWeight: "bold"
            }}>{t("Upcoming / Active","القادمة والنشطة")}</Typography>
            {isLoading ? (
                <Skeleton height={60} />
            ) : upcoming.length === 0 ? (
                <Alert severity="success" sx={{ mb: 2 }}>{t("No upcoming time-off blocks.","لا توجد إجازات قادمة.")}</Alert>
            ) : (
                <List dense sx={{ mb: 2 }}>
                    {upcoming.map(block => (
                        <ListItem key={block.id} sx={{ bgcolor: 'warning.50', borderRadius: 1, mb: 0.5 }}>
                            <ListItemText
                                primary={
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <Typography variant="body2" sx={{
                                            fontWeight: "bold"
                                        }}>
                                            {appointmentDate(locale, block.startDate, { month: 'short', day: 'numeric' })} – {appointmentDate(locale, block.endDate)}
                                        </Typography>
                                        <Chip label={block.reason === 'Time off' ? t('Time off', 'إجازة') : block.reason} size="small" color="warning" variant="outlined" sx={{ fontSize: '0.65rem' }} />
                                    </Box>
                                }
                            />
                            <ListItemSecondaryAction>
                                <IconButton
                                    edge="end"
                                    size="small"
                                    color="error"
                                    onClick={() => handleRemove(block.id)}
                                    disabled={removeMutation.isPending}
                                    aria-label={t("remove time-off block","حذف الإجازة")}
                                >
                                    <DeleteOutlineIcon fontSize="small" />
                                </IconButton>
                            </ListItemSecondaryAction>
                        </ListItem>
                    ))}
                </List>
            )}

            {/* Past blocks */}
            {past.length > 0 && (
                <>
                    <Typography
                        variant="subtitle2"
                        gutterBottom
                        sx={{
                            fontWeight: "bold",
                            color: "text.secondary"
                        }}>{t("Past","السابقة")}</Typography>
                    <List dense>
                        {past.slice(0, 5).map(block => (
                            <ListItem key={block.id} sx={{ opacity: 0.6 }}>
                                <ListItemText
                                    primary={
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <Typography variant="body2">
                                                {appointmentDate(locale, block.startDate, { month: 'short', day: 'numeric' })} – {appointmentDate(locale, block.endDate)}
                                            </Typography>
                                            <Chip label={block.reason === 'Time off' ? t('Time off', 'إجازة') : block.reason} size="small" variant="outlined" sx={{ fontSize: '0.65rem' }} />
                                        </Box>
                                    }
                                />
                            </ListItem>
                        ))}
                    </List>
                </>
            )}
        </Paper>
    );
};

const DAYS_OF_WEEK = [
    { id: 0, label: 'Sunday' },
    { id: 1, label: 'Monday' },
    { id: 2, label: 'Tuesday' },
    { id: 3, label: 'Wednesday' },
    { id: 4, label: 'Thursday' },
    { id: 5, label: 'Friday' },
    { id: 6, label: 'Saturday' },
];

export const AvailabilitySettingsPage = () => {
    const { t, locale } = useLocale();
    const { data: availability = [] } = useDoctorAvailability();
    const updateMutation = useUpdateAvailability();

    const { control, handleSubmit, reset, register } = useForm({
        defaultValues: {
            schedule: DAYS_OF_WEEK.map(day => ({
                dayOfWeek: day.id,
                label: day.label,
                isActive: true,
                startTime: '09:00',
                endTime: '17:00',
                breakStartTime: '13:00',
                breakEndTime: '14:00',
            }))
        }
    });

    const { fields } = useFieldArray({
        control,
        name: 'schedule'
    });

    const schedule = useWatch({ control, name: 'schedule' });

    useEffect(() => {
        if (availability.length > 0) {
            const mergedSchedule = DAYS_OF_WEEK.map(day => {
                const navail = availability.find(a => a.dayOfWeek === day.id);
                return {
                    dayOfWeek: day.id,
                    label: day.label,
                    isActive: navail ? navail.isActive : false, // Default to false if not found? Or true? Let's say false if explicit, true if new.
                    startTime: navail?.startTime || '09:00',
                    endTime: navail?.endTime || '17:00',
                    breakStartTime: navail?.breakStartTime || '13:00',
                    breakEndTime: navail?.breakEndTime || '14:00',
                };
            });
            reset({ schedule: mergedSchedule });
        }
    }, [availability, reset]);

    const onSubmit = async (data) => {
        try {
            // Only send active days or all with isActive flag
            await updateMutation.mutateAsync(data.schedule);
        } catch (error) {
            console.error('Failed to update availability', error);
        }
    };

    return (
        <Container maxWidth="lg">
            <Helmet>
                <title>{t("Availability Settings | Sakinah","إعدادات التوافر ｜ سكينة")}</title>
            </Helmet>

            <Box sx={{ mb: 4 }}>
                <Typography variant="h4" sx={{
                    fontWeight: "bold"
                }}>{t("Availability Settings","إعدادات التوافر")}</Typography>
                <Typography variant="body2" sx={{
                    color: "text.secondary"
                }}>{t("Configure your weekly working hours and break times.","اضبط ساعات العمل الأسبوعية وأوقات الاستراحة.")} </Typography>
            </Box>

            <form onSubmit={handleSubmit(onSubmit)}>
                <Paper sx={{ p: 3, mb: 3 }}>
                    <Typography variant="h6" gutterBottom>{t('Weekly Schedule', 'الجدول الأسبوعي')}</Typography>
                    <Divider sx={{ mb: 3 }} />

                    <Grid container spacing={2}>
                        {fields.map((field, index) => {
                            const isActive = Boolean(schedule?.[index]?.isActive);

                            return (
                                <React.Fragment key={field.id}>
                                    <Grid size={{ xs: 12, md: 2 }} sx={{ display: 'flex', alignItems: 'center' }}>
                                        <FormControlLabel
                                            control={
                                                <Switch
                                                    {...register(`schedule.${index}.isActive`)}
                                                    checked={isActive}
                                                />
                                            }
                                            label={<Typography sx={{
                                                fontWeight: "bold"
                                            }}>{appointmentDate(locale, new Date(2026, 0, 4 + field.dayOfWeek), { weekday: 'long' })}</Typography>}
                                        />
                                    </Grid>

                                    <Grid size={{ xs: 12, md: 10 }}>
                                        <Box sx={{
                                            display: 'flex',
                                            gap: 2,
                                            flexWrap: 'wrap',
                                            opacity: isActive ? 1 : 0.5,
                                            pointerEvents: isActive ? 'auto' : 'none',
                                            transition: 'opacity 0.2s'
                                        }}>
                                            <ControlledTextField
                                                name={`schedule.${index}.startTime`}
                                                control={control}
                                                label={t("Start Time","وقت البداية")}
                                                disabled={!isActive}
                                                type="time"
                                                slotProps={{ inputLabel: { shrink: true } }}
                                                sx={{ width: { xs: '100%', sm: 148 } }}
                                            />
                                            <ControlledTextField
                                                name={`schedule.${index}.endTime`}
                                                control={control}
                                                label={t("End Time","وقت الانتهاء")}
                                                disabled={!isActive}
                                                type="time"
                                                slotProps={{ inputLabel: { shrink: true } }}
                                                sx={{ width: { xs: '100%', sm: 148 } }}
                                            />
                                            <Divider orientation="vertical" flexItem />
                                            <ControlledTextField
                                                name={`schedule.${index}.breakStartTime`}
                                                control={control}
                                                label={t("Break Start","بداية الاستراحة")}
                                                disabled={!isActive}
                                                type="time"
                                                slotProps={{ inputLabel: { shrink: true } }}
                                                sx={{ width: { xs: '100%', sm: 148 } }}
                                            />
                                            <ControlledTextField
                                                name={`schedule.${index}.breakEndTime`}
                                                control={control}
                                                label={t("Break End","نهاية الاستراحة")}
                                                disabled={!isActive}
                                                type="time"
                                                slotProps={{ inputLabel: { shrink: true } }}
                                                sx={{ width: { xs: '100%', sm: 148 } }}
                                            />
                                        </Box>
                                    </Grid>
                                    <Grid size={12}>
                                        <Divider sx={{ my: 1 }} />
                                    </Grid>
                                </React.Fragment>
                            );
                        })}
                    </Grid>

                    <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
                        <LoadingButton
                            variant="contained"
                            type="submit"
                            startIcon={<SaveIcon />}
                            loading={updateMutation.isPending}
                            sx={{ bgcolor: tokens.primary.main, '&:hover': { bgcolor: tokens.primary.dark } }}
                        >{t("Save Changes","حفظ التعديلات")} </LoadingButton>
                    </Box>
                </Paper>
            </form>

            <TimeOffSection />
        </Container>
    );
};
