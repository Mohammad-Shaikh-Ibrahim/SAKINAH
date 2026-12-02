import { tokens } from '@/shared/theme/theme';
import { documentCategory } from './documentLocale';
import { useLocale } from '@/shared/i18n';
import React, { useState, useRef, useId } from 'react';
import {
    Box, Typography, Button, LinearProgress, MenuItem, Select, FormControl,
    InputLabel, TextField, Alert, Paper, CircularProgress, IconButton,
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DeleteIcon from '@mui/icons-material/Delete';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { DOCUMENT_CATEGORIES, formatFileSize } from '../api/LocalStorageDocumentsRepository';
import { useUploadDocument } from '../hooks/useDocuments';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];

export const DocumentUpload = ({ patientId, onSuccess, onCancel }) => {
    const { t } = useLocale();
    const [files, setFiles] = useState([]);
    const [category, setCategory] = useState('lab-results');
    const [description, setDescription] = useState('');
    const [isDragOver, setIsDragOver] = useState(false);
    const [error, setError] = useState('');
    const fileInputRef = useRef(null);
    const categoryLabelId = useId();

    const uploadMutation = useUploadDocument();

    const validateAndAddFiles = (newFiles) => {
        setError('');
        const fileArray = Array.from(newFiles);
        for (const f of fileArray) {
            if (f.size > MAX_FILE_SIZE) {
                setError(t(`"${f.name}" exceeds the 10 MB file size limit.`, `يتجاوز الملف «${f.name}» الحد الأقصى وهو 10 ميغابايت.`));
                return;
            }
            if (!ALLOWED_TYPES.includes(f.type)) {
                setError(t(`"${f.name}" is not supported. Use PDF, JPEG, PNG, GIF or WebP.`, `نوع الملف «${f.name}» غير مدعوم. استخدم PDF أو JPEG أو PNG أو GIF أو WebP.`));
                return;
            }
        }
        setFiles((prev) => [...prev, ...fileArray]);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragOver(false);
        if (e.dataTransfer.files.length > 0) {
            validateAndAddFiles(e.dataTransfer.files);
        }
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = () => setIsDragOver(false);

    const handleFileInput = (e) => {
        if (e.target.files.length > 0) {
            validateAndAddFiles(e.target.files);
        }
        // Reset input so same file can be re-selected
        e.target.value = '';
    };

    const removeFile = (idx) => setFiles((prev) => prev.filter((_, i) => i !== idx));

    const handleSubmit = async () => {
        if (!files.length) {
            setError(t("Please select at least one file.", "اختر ملفًا واحدًا على الأقل."));
            return;
        }
        setError('');
        try {
            for (const file of files) {
                await uploadMutation.mutateAsync({
                    file,
                    patientId,
                    category,
                    description: description || file.name,
                });
            }
            setFiles([]);
            setDescription('');
            if (onSuccess) onSuccess();
        } catch {
            setError(t("Upload failed. Please try again.", "تعذّر رفع الملف. حاول مجددًا."));
        }
    };

    return (
        <Box>
            <Alert severity="info" sx={{ mb: 2 }}>{t("Demo only. Select a fictional or sample file, not a real patient document.", "للعرض التجريبي فقط. اختر ملفًا وهميًا أو عينة بدلًا من مستند مريض حقيقي.")}</Alert>
            {/* Drop Zone */}
            <Box
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                sx={{
                    border: '2px dashed',
                    borderColor: isDragOver ? 'primary.main' : 'divider',
                    borderRadius: 2,
                    p: { xs: 2, sm: 4 },
                    textAlign: 'center',
                    bgcolor: isDragOver ? 'action.selected' : 'background.default',
                    transition: 'all 0.2s',
                    mb: 2,
                    userSelect: 'none',
                }}
            >
                <CloudUploadIcon sx={{ fontSize: 48, color: isDragOver ? 'primary.main' : 'text.secondary', mb: 1 }} />
                <Typography variant="h6" color={isDragOver ? 'primary.main' : 'text.secondary'} fontWeight="bold">
                    {t("Drag & Drop files here", "اسحب الملفات وأفلتها هنا")}
                </Typography>
                <Button variant="outlined" onClick={() => fileInputRef.current?.click()} sx={{ mt: 1 }}>
                    {t("Browse files", "استعراض الملفات")}
                </Button>
                <Typography variant="caption" color="text.secondary" display="block" mt={1}>
                    {t("PDF, JPEG, PNG, GIF or WebP · Up to 10 MB per file", "PDF أو JPEG أو PNG أو GIF أو WebP · حتى 10 ميغابايت لكل ملف")}
                </Typography>
                <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept=".pdf,.jpg,.jpeg,.png,.gif,.webp"
                    onChange={handleFileInput}
                    style={{ display: 'none' }}
                />
            </Box>

            {/* Selected Files */}
            {files.length > 0 && (
                <Box sx={{ mb: 2 }}>
                    {files.map((f, idx) => (
                        <Paper
                            key={`${f.name}-${idx}`}
                            elevation={0}
                            sx={{
                                p: 1.5, mb: 1, display: 'flex', alignItems: 'center', gap: 1.5,
                                border: '1px solid #e0e0e0', borderRadius: 1.5,
                            }}
                        >
                            <CheckCircleIcon color="success" fontSize="small" />
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                                <Typography variant="body2" noWrap fontWeight="bold">{f.name}</Typography>
                                <Typography variant="caption" color="text.secondary">{formatFileSize(f.size)}</Typography>
                            </Box>
                            <IconButton aria-label={t(`Remove ${f.name}`, `إزالة ${f.name}`)} size="small" onClick={(e) => { e.stopPropagation(); removeFile(idx); }} color="error">
                                <DeleteIcon fontSize="small" />
                            </IconButton>
                        </Paper>
                    ))}
                </Box>
            )}

            {/* Metadata */}
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2, mb: 2 }}>
                <FormControl fullWidth size="small">
                    <InputLabel id={categoryLabelId}>{t("Category", "الفئة")}</InputLabel>
                    <Select labelId={categoryLabelId} value={category} label={t("Category", "الفئة")} onChange={(e) => setCategory(e.target.value)}>
                        {DOCUMENT_CATEGORIES.map((cat) => (
                            <MenuItem key={cat.id} value={cat.id}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: cat.color, flexShrink: 0 }} />
                                    {documentCategory(cat, t)}
                                </Box>
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
                <TextField
                    label={t("Description (optional)", "الوصف (اختياري)")}
                    size="small"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    fullWidth
                />
            </Box>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
            {uploadMutation.isPending && <LinearProgress sx={{ mb: 2 }} />}

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                {onCancel && (
                    <Button variant="outlined" color="inherit" onClick={onCancel} disabled={uploadMutation.isPending}>
                        {t("Cancel", "إلغاء")}
                    </Button>
                )}
                <Button
                    variant="contained"
                    startIcon={uploadMutation.isPending ? <CircularProgress size={16} color="inherit" /> : <CloudUploadIcon />}
                    onClick={handleSubmit}
                    disabled={!files.length || uploadMutation.isPending}
                    sx={{ bgcolor: tokens.primary.main, '&:hover': { bgcolor: tokens.primary.dark } }}
                >
                    {uploadMutation.isPending
                        ? t("Uploading...", "جارٍ الرفع…")
                        : files.length > 1 ? t(`Upload ${files.length} files`, `رفع ${files.length} ملفات`) : t("Upload File", "رفع الملف")}
                </Button>
            </Box>
        </Box>
    );
};
