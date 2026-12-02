import { useLocale } from '@/shared/i18n';
import React, { useState, useRef } from 'react';
import PropTypes from 'prop-types';
import { useDispatch } from 'react-redux';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
    Box,
    Alert,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    TableContainer,
    Paper,
    Chip,
    LinearProgress,
    IconButton,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import DownloadIcon from '@mui/icons-material/Download';
import { Button as LoadingButton } from '@mui/material';
import { useCreatePatient } from '../api/usePatients';
import { showToast } from '../../../shared/ui/uiSlice';

const REQUIRED_COLUMNS = ['firstName', 'lastName', 'dob', 'gender', 'phone'];
const ALL_COLUMNS = [...REQUIRED_COLUMNS, 'email', 'address'];

const CSV_TEMPLATE = [
    ALL_COLUMNS.join(','),
    'John,Doe,1985-03-15,male,+1-555-0100,john@example.com,"123 Main St"',
    'Jane,Smith,1992-07-22,female,+1-555-0101,jane@example.com,"456 Oak Ave"',
].join('\n');

const AR_COLUMNS = {
    firstName: 'الاسم الأول', lastName: 'اسم العائلة', dob: 'تاريخ الميلاد',
    gender: 'الجنس', phone: 'الهاتف', email: 'البريد الإلكتروني', address: 'العنوان',
};
const MAX_CSV_SIZE = 1024 * 1024;

function parseCSV(text, t) {
    const input = String(text).replace(/^\uFEFF/, '');
    const records = [];
    let fields = [];
    let field = '';
    let quoted = false;

    const pushField = () => { fields.push(field.trim()); field = ''; };
    const pushRecord = () => {
        pushField();
        if (fields.some(Boolean)) records.push(fields);
        fields = [];
    };

    for (let i = 0; i < input.length; i++) {
        const ch = input[i];
        if (ch === '"') {
            if (quoted && input[i + 1] === '"') { field += '"'; i++; }
            else quoted = !quoted;
        } else if (ch === ',' && !quoted) {
            pushField();
        } else if ((ch === '\r' || ch === '\n') && !quoted) {
            if (ch === '\r' && input[i + 1] === '\n') i++;
            pushRecord();
        } else {
            field += ch;
        }
    }

    if (quoted) return { rows: [], errors: [t('A quoted CSV field was not closed.', 'يوجد حقل مقتبس لم يُغلق في ملف CSV.')] };
    pushRecord();
    if (records.length < 2) return { rows: [], errors: [t('The file has no data rows.', 'لا توجد صفوف بيانات في الملف.')] };

    const [headers, ...data] = records;
    const missing = REQUIRED_COLUMNS.filter(column => !headers.includes(column));
    if (missing.length) {
        return { rows: [], errors: [t(`Missing required columns: ${missing.join(', ')}`, `الأعمدة المطلوبة غير موجودة: ${missing.join('، ')}`)] };
    }
    const errors = [];
    const rows = data.map((values, index) => {
        const row = Object.fromEntries(ALL_COLUMNS.map(name => [name, values[headers.indexOf(name)] ?? '']));
        const rowErrors = [];
        const missingFields = REQUIRED_COLUMNS.filter(name => !row[name]);
        for (const name of missingFields) rowErrors.push(t(`${name} is required`, `حقل ${AR_COLUMNS[name]} مطلوب`));
        row.gender = row.gender.toLowerCase();
        if (row.gender && !['male', 'female', 'other'].includes(row.gender)) {
            rowErrors.push(t('gender must be male, female or other', 'يجب أن تكون قيمة gender إحدى: male أو female أو other'));
        }
        if (row.dob) {
            const validFormat = /^\d{4}-\d{2}-\d{2}$/.test(row.dob);
            const date = validFormat ? new Date(row.dob) : null;
            if (!date || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== row.dob) {
                rowErrors.push(t('dob must be a valid date in YYYY-MM-DD format', 'يجب أن يكون تاريخ الميلاد صالحًا بالصيغة YYYY-MM-DD'));
            }
        }
        const number = index + 2;
        if (rowErrors.length) errors.push(t(`Row ${number}: ${rowErrors.join(', ')}`, `الصف ${number}: ${rowErrors.join('، ')}`));
        return { ...row, _row: number, _errors: rowErrors };
    });
    return { rows, errors };
}

export const PatientBulkImportDialog = ({ open, onClose }) => {
    const { t } = useLocale();
    const dispatch = useDispatch();
    const fileInputRef = useRef();
    const createPatient = useCreatePatient();

    const [parsed, setParsed] = useState(null);
    const [parseErrors, setParseErrors] = useState([]);
    const [importing, setImporting] = useState(false);
    const [progress, setProgress] = useState(0);
    const [results, setResults] = useState(null);

    const readFile = async (file) => {
        if (!file || importing) return;
        setParsed(null);
        setResults(null);
        setParseErrors([]);
        if (!file.name.toLowerCase().endsWith('.csv') || file.size > MAX_CSV_SIZE) {
            setParseErrors([t('Choose a CSV file up to 1 MB.', 'اختر ملف CSV لا يزيد حجمه عن 1 ميغابايت.')]);
            return;
        }
        try {
            const { rows, errors } = parseCSV(await file.text(), t);
            setParsed(rows);
            setParseErrors(errors);
        } catch {
            setParseErrors([t('Could not read this file.', 'تعذّرت قراءة الملف.')]);
        }
    };

    const handleFileChange = (event) => {
        readFile(event.target.files?.[0]);
        event.target.value = '';
    };

    const handleImport = async () => {
        const validRows = parsed.filter(r => r._errors.length === 0);
        if (validRows.length === 0) {
            dispatch(showToast({ message: t("No valid rows to import", "لا توجد صفوف صالحة للاستيراد"), severity: 'warning' }));
            return;
        }

        setImporting(true);
        setProgress(0);
        let successCount = 0;
        let failCount = 0;

        for (let i = 0; i < validRows.length; i++) {
            const { _row, _errors, ...patientData } = validRows[i];
            try {
                await createPatient.mutateAsync(patientData);
                successCount++;
            } catch {
                failCount++;
            }
            setProgress(Math.round(((i + 1) / validRows.length) * 100));
        }

        setImporting(false);
        setResults({ successCount, failCount });
        dispatch(showToast({
            message: t(`Import complete: ${successCount} added, ${failCount} failed`, `اكتمل الاستيراد: أُضيف ${successCount}، وتعذّر ${failCount}`),
            severity: failCount === 0 ? 'success' : 'warning',
        }));
    };

    const handleDownloadTemplate = () => {
        const blob = new Blob([CSV_TEMPLATE], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'patient_import_template.csv';
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleClose = () => {
        if (importing) return;
        setParsed(null);
        setParseErrors([]);
        setResults(null);
        setProgress(0);
        onClose();
    };

    const validCount = parsed?.filter(r => r._errors.length === 0).length ?? 0;
    const invalidCount = parsed?.filter(r => r._errors.length > 0).length ?? 0;

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
            <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Typography variant="h6" fontWeight="bold">{t("Bulk Import Patients", "استيراد المرضى دفعة واحدة")}</Typography>
                <IconButton disabled={importing} aria-label={t("Close", "إغلاق")} size="small" onClick={handleClose}><CloseIcon /></IconButton>
            </DialogTitle>

            <DialogContent dividers>
                <Alert severity="info" sx={{ mb: 2 }}>{t("Demo only. Import fictional patient records only.", "للعرض التجريبي فقط. استورد سجلات مرضى وهمية فقط.")}</Alert>
                <Box sx={{ mb: 3 }}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                        {t("Upload a CSV file to add multiple patients at once. Required columns:", "ارفع ملف CSV لإضافة عدة مرضى دفعة واحدة. الأعمدة المطلوبة:")}
                        {REQUIRED_COLUMNS.map(c => <Chip key={c} label={c} size="small" sx={{ ml: 0.5 }} />)}
                    </Typography>
                    <Button
                        size="small"
                        startIcon={<DownloadIcon />}
                        onClick={handleDownloadTemplate}
                        sx={{ mt: 1 }}
                    >
                        {t("Download Template", "تنزيل القالب")}
                    </Button>
                </Box>

                {/* Upload area */}
                {!parsed && (
                    <Box
                        onDragOver={event => event.preventDefault()}
                        onDrop={event => { event.preventDefault(); readFile(event.dataTransfer.files?.[0]); }}
                        sx={{
                            border: '2px dashed',
                            borderColor: 'primary.light',
                            borderRadius: 2,
                            p: 5,
                            textAlign: 'center',
                            bgcolor: 'action.hover',
                            '&:hover': { bgcolor: 'primary.50', borderColor: 'primary.main' },
                        }}
                    >
                        <UploadFileIcon sx={{ fontSize: 48, color: 'primary.main', mb: 1 }} />
                        <Box><Button onClick={() => fileInputRef.current?.click()}>{t("Choose a CSV file", "اختر ملف CSV")}</Button></Box>
                        <Typography variant="caption" color="text.secondary">{t("or drag and drop", "أو اسحب الملف وأفلته")}</Typography>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".csv,text/csv"
                            hidden
                            onChange={handleFileChange}
                        />
                    </Box>
                )}

                {/* Parse errors */}
                {parseErrors.length > 0 && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        <Typography variant="subtitle2" fontWeight="bold">{t("Validation Issues", "أخطاء التحقق")}</Typography>
                        {parseErrors.slice(0, 5).map((e, i) => (
                            <Typography key={i} variant="body2">• {e}</Typography>
                        ))}
                        {parseErrors.length > 5 && (
                            <Typography variant="caption">{t("...and", "… بالإضافة إلى")} {parseErrors.length - 5} {t("more", "أخرى")}</Typography>
                        )}
                    </Alert>
                )}

                {/* Preview table */}
                {parsed && parsed.length > 0 && (
                    <>
                        <Box sx={{ display: 'flex', gap: 2, mb: 1.5, flexWrap: 'wrap', alignItems: 'center' }}>
                            <Typography variant="body2" fontWeight="bold">{parsed.length} {t("rows detected", "صفوف مكتشفة")}</Typography>
                            <Chip label={t(`${validCount} valid`, `صفوف صالحة: ${validCount}`)} color="success" size="small" />
                            {invalidCount > 0 && <Chip label={t(`${invalidCount} invalid`, `صفوف غير صالحة: ${invalidCount}`)} color="error" size="small" />}
                            <Button size="small" disabled={importing} onClick={() => { setParsed(null); setParseErrors([]); }} sx={{ marginInlineStart: 'auto' }}>
                                {t("Change File", "تغيير الملف")}
                            </Button>
                        </Box>

                        <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 280 }}>
                            <Table size="small" stickyHeader>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>#</TableCell>
                                        {ALL_COLUMNS.map(c => <TableCell key={c}>{c}</TableCell>)}
                                        <TableCell>{t("Status", "الحالة")}</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {parsed.slice(0, 50).map((row) => (
                                        <TableRow key={row._row} sx={{ bgcolor: row._errors.length > 0 ? 'error.lighter' : 'transparent' }}>
                                            <TableCell>{row._row}</TableCell>
                                            {ALL_COLUMNS.map(c => <TableCell key={c}>{row[c] || '—'}</TableCell>)}
                                            <TableCell>
                                                {row._errors.length === 0
                                                    ? <Chip label={t("OK", "صالح")} color="success" size="small" />
                                                    : <Chip label={row._errors[0]} color="error" size="small" />}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                        {parsed.length > 50 && (
                            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                                {t("Showing first 50 of", "عرض أول 50 من")} {parsed.length} {t("rows", "صفوف")}
                            </Typography>
                        )}
                    </>
                )}

                {/* Import progress */}
                {importing && (
                    <Box sx={{ mt: 2 }}>
                        <Typography variant="body2" gutterBottom>{t("Importing...", "جارٍ الاستيراد…")} {progress}%</Typography>
                        <LinearProgress variant="determinate" value={progress} />
                    </Box>
                )}

                {/* Results */}
                {results && (
                    <Alert severity={results.failCount === 0 ? 'success' : 'warning'} sx={{ mt: 2 }}>
                        {t(`Import complete: ${results.successCount} added, ${results.failCount} failed.`, `اكتمل الاستيراد: أُضيف ${results.successCount} وتعذّر ${results.failCount}.`)}
                    </Alert>
                )}
            </DialogContent>

            <DialogActions sx={{ px: 3, py: 2 }}>
                <Button onClick={handleClose} disabled={importing} color="inherit">
                    {results ? t("Close", "إغلاق") : t("Cancel", "إلغاء")}
                </Button>
                {parsed && !results && (
                    <LoadingButton
                        variant="contained"
                        loading={importing}
                        disabled={validCount === 0}
                        onClick={handleImport}
                        startIcon={<UploadFileIcon />}
                    >
                        {t(`Import ${validCount} ${validCount === 1 ? "patient" : "patients"}`, `استيراد سجلات المرضى (${validCount})`)}
                    </LoadingButton>
                )}
            </DialogActions>
        </Dialog>
    );
};

PatientBulkImportDialog.propTypes = {
    open: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
};
