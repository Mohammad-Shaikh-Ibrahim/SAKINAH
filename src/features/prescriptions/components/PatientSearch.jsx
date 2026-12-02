import { tokens } from '@/shared/theme/theme';
import { useLocale } from '@/shared/i18n';
import React, { useState } from 'react';
import { Autocomplete, TextField, CircularProgress, Box, Typography, Avatar } from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';
import { usePatients } from '../../patients/api/usePatients';

export const PatientSearch = ({ onSelect, error, helperText, disabled }) => {
    const { t } = useLocale();
    const [inputValue, setInputValue] = useState('');

    const { data, isLoading } = usePatients({ search: inputValue });
    const patients = data?.data || [];

    return (
        <Autocomplete
            fullWidth
            disabled={disabled}
            getOptionLabel={(option) => option ? `${option.firstName || ''} ${option.lastName || ''}`.trim() || t("Unnamed patient", "مريض بلا اسم") : ''}
            isOptionEqualToValue={(option, value) => option?.id === value?.id}
            options={patients}
            loading={isLoading}
            autoComplete
            includeInputInList
            filterSelectedOptions
            value={null}
            noOptionsText={isLoading ? t("Loading...","جارٍ التحميل…") : (inputValue.length > 0 ? t("No patients found","لم يتم العثور على مرضى") : t("Type to search patients...","اكتب للبحث عن المرضى…"))}
            onChange={(event, newValue) => {
                onSelect(newValue);
                if (newValue) {
                    setInputValue('');
                }
            }}
            onInputChange={(event, newInputValue) => {
                setInputValue(newInputValue);
            }}
            clearText={t("Clear", "مسح")}
            closeText={t("Close", "إغلاق")}
            openText={t("Open options", "فتح الخيارات")}
            renderInput={(params) => (
                <TextField
                    {...params}
                    label={t("Search Patient (Name or Phone)","ابحث عن مريض بالاسم أو الهاتف")}
                    error={error}
                    helperText={helperText || t("Search by first name, last name or phone number","ابحث بالاسم الأول أو اسم العائلة أو رقم الهاتف")}
                    placeholder={t("Start typing to find a patient...","ابدأ الكتابة للعثور على مريض…")}
                    slotProps={{
                      ...params.slotProps,
                      input: {
                        ...params.slotProps.input,
                        startAdornment: (
                            <React.Fragment>
                                <PersonIcon color="action" sx={{ mr: 1, ml: 1 }} />
                                {params.slotProps.input.startAdornment}
                            </React.Fragment>
                        ),
                        endAdornment: (
                            <React.Fragment>
                                {isLoading ? <CircularProgress color="inherit" size={20} /> : null}
                                {params.slotProps.input.endAdornment}
                            </React.Fragment>
                        ),
                      },
                    }}
                />
            )}
            renderOption={({ key, ...props }, option) => (
                <li key={key ?? option.id} {...props}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 0.5 }}>
                        <Avatar sx={{ width: 32, height: 32, bgcolor: tokens.primary.main, fontSize: '0.875rem' }}>
                            {String(option.firstName || '').charAt(0)}{String(option.lastName || '').charAt(0)}
                        </Avatar>
                        <Box>
                            <Typography variant="body1" sx={{
                                fontWeight: "bold"
                            }}>
                                {String(option.firstName || '')} {String(option.lastName || '')}
                            </Typography>
                            <Typography
                                variant="caption"
                                sx={{
                                    color: "text.secondary",
                                    display: 'block'
                                }}>
                                {String(option.phone || t("No Phone","لا يوجد رقم هاتف"))} {t("• DOB:","• تاريخ الميلاد:")} {String(option.dob || t("N/A","غير متاح"))}
                            </Typography>
                        </Box>
                    </Box>
                </li>
            )}
        />
    );
};
