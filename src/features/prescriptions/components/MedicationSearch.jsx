import { prescriptionValue } from './prescriptionLocale';
import { useLocale } from '@/shared/i18n';
import React, { useState, useRef } from 'react';
import { Autocomplete, TextField, CircularProgress, Box, Typography, Chip } from '@mui/material';
import { useMedicationSearch } from '../hooks/usePrescriptions';
import ScienceIcon from '@mui/icons-material/Science';

export const MedicationSearch = ({ value, onSelect, error, helperText }) => {
    const { t } = useLocale();
    const [inputValue, setInputValue] = useState(value || '');

    const committedName = useRef(value || '');
    const { data: searchResults = [], isLoading } = useMedicationSearch(inputValue);

    return (
        <Autocomplete
            fullWidth
            getOptionLabel={(option) => {
                if (typeof option === 'string') return option;
                return option ? `${option.brandName} (${option.genericName})` : '';
            }}
            filterOptions={(x) => x}
            options={searchResults}
            autoComplete
            includeInputInList
            filterSelectedOptions
            freeSolo
            forcePopupIcon={false}
            inputValue={inputValue}
            value={null}
            onChange={(_event, newValue) => {
                if (typeof newValue === 'string') {
                    const name = newValue.trim();
                    committedName.current = name;
                    onSelect({ brandName: name, genericName: name });
                    setInputValue(name);
                } else if (newValue && typeof newValue === 'object') {
                    committedName.current = newValue.brandName;
                    onSelect(newValue);
                    setInputValue(newValue.brandName);
                } else {
                    committedName.current = '';
                    onSelect({ brandName: '', genericName: '' });
                    setInputValue('');
                }
            }}
            onInputChange={(_event, next, reason) => {
                if (reason === 'input') setInputValue(next);
            }}
            onBlur={() => {
                const name = inputValue.trim();
                if (name !== committedName.current) {
                    committedName.current = name;
                    onSelect({ brandName: name, genericName: name });
                    setInputValue(name);
                }
            }}
            clearText={t("Clear", "مسح")}
            closeText={t("Close", "إغلاق")}
            openText={t("Open options", "فتح الخيارات")}
            noOptionsText={t("No results found", "لم يتم العثور على نتائج")}
            renderInput={(params) => (
                <TextField
                    {...params}
                    label={t("Medication (Brand or Generic)","الدواء (الاسم التجاري أو العلمي)")}
                    error={error}
                    helperText={helperText}
                    slotProps={{
                      ...params.slotProps,
                      input: {
                        ...params.slotProps.input,
                        startAdornment: (
                            <React.Fragment>
                                <ScienceIcon color="action" sx={{ marginInlineEnd: 1 }} />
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
                // Destructure key from props to avoid React key warning if necessary, 
                // but MUI usually handles it. We'll just pass props.
                return (
                    <li key={key ?? option.id} {...props}>
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography variant="body1" sx={{
                                fontWeight: "bold"
                            }}>
                                {option.brandName}
                                <Typography
                                    component="span"
                                    variant="body2"
                                    sx={{
                                        color: "text.secondary",
                                        marginInlineStart: 1
                                    }}>
                                    ({option.genericName})
                                </Typography>
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                                <Chip label={option.category} size="small" variant="outlined" sx={{ height: 20, fontSize: '0.7rem' }} />
                                {option.commonForms && option.commonForms.slice(0, 2).map(form => (
                                    <Chip key={form} label={prescriptionValue(t, form)} size="small" sx={{ height: 20, fontSize: '0.7rem', bgcolor: 'rgba(0,0,0,0.05)' }} />
                                ))}
                            </Box>
                        </Box>
                    </li>
                );
            }}
        />
    );
};
