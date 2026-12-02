import { tokens } from '@/shared/theme/theme';
import { useLocale } from '@/shared/i18n';
import React, { useState } from 'react';
import { Autocomplete, TextField, CircularProgress, Box, Typography, Avatar } from '@mui/material';
import { usePatients } from '../../patients/api/usePatients';
import SearchIcon from '@mui/icons-material/Search';

export const PatientSelect = ({ onSelect }) => {
    const { t } = useLocale();
    const [inputValue, setInputValue] = useState('');
    const { data: patientsData, isLoading } = usePatients({ search: inputValue });

    const patients = patientsData?.patients || [];

    return (
        <Autocomplete
            fullWidth
            options={patients}
            getOptionLabel={(option) => `${option.firstName} ${option.lastName} (${option.phone})`}
            filterOptions={(x) => x} // Server-side filtering primarily
            autoComplete
            includeInputInList
            filterSelectedOptions
            value={null}
            onChange={(event, newValue) => {
                if (newValue) {
                    onSelect(newValue);
                    setInputValue('');
                }
            }}
            onInputChange={(event, newInputValue) => {
                setInputValue(newInputValue);
            }}
            clearText={t("Clear", "مسح")}
            closeText={t("Close", "إغلاق")}
            openText={t("Open options", "فتح الخيارات")}
            noOptionsText={t("No results found", "لم يتم العثور على نتائج")}
            renderInput={(params) => (
                <TextField
                    {...params}
                    label={t("Search Patient by Name or Phone","ابحث عن مريض بالاسم أو الهاتف")}
                    slotProps={{
                      ...params.slotProps,
                      input: {
                        ...params.slotProps.input,
                        startAdornment: (
                            <React.Fragment>
                                <SearchIcon color="action" sx={{ marginInlineEnd: 1 }} />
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
            renderOption={({ key, ...props }, option) => {
                return (
                    <li key={key ?? option.id} {...props}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                            <Avatar sx={{ width: 32, height: 32, bgcolor: tokens.primary.main, fontSize: '0.875rem' }}>
                                {option.firstName?.charAt(0)}{option.lastName?.charAt(0)}
                            </Avatar>
                            <Box>
                                <Typography variant="body1" sx={{
                                    fontWeight: "bold"
                                }}>
                                    {option.firstName} {option.lastName}
                                </Typography>
                                <Typography variant="caption" sx={{
                                    color: "text.secondary"
                                }}>{t("Phone:","الهاتف:")} {option.phone} {t("• DOB:","• تاريخ الميلاد:")} {option.dob}
                                </Typography>
                            </Box>
                        </Box>
                    </li>
                );
            }}
        />
    );
};
