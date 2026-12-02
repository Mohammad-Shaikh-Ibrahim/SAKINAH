import { useLocale } from '@/shared/i18n';
import React, { useState, useRef } from 'react';
import PropTypes from 'prop-types';
import { useDispatch } from 'react-redux';
import { useSelector } from 'react-redux';
import {
    Box,
    Typography,
    Button,
    Card,
    CardContent,
    TextField,
    MenuItem,
    Divider,
    Chip,
    Collapse,
    Stack,
    Tooltip,
    IconButton,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ArticleIcon from '@mui/icons-material/Article';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { patientDate } from '../data/patientLocale';
import { v4 as uuidv4 } from 'uuid';
import { useUpdatePatient } from '../api/usePatients';
import { showToast } from '../../../shared/ui/uiSlice';
import { selectCurrentUser } from '../../auth/store/authSlice';
import { CLINICAL_NOTE_TEMPLATES, CLINICAL_TEMPLATES_AR } from '../data/clinicalNoteTemplates';
import { PermissionGuard } from '../../users';

const NoteCard = ({ note }) => {
    const { t, locale } = useLocale();
    const dispatch = useDispatch();

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(note.content);
            dispatch(showToast({ message: t("Note copied to clipboard", "تم نسخ الملاحظة إلى الحافظة"), severity: 'success' }));
        } catch {
            dispatch(showToast({ message: t('Could not copy this note', 'تعذّر نسخ هذه الملاحظة'), severity: 'error' }));
        }
    };

    return (
        <Card variant="outlined" sx={{ mb: 2 }}>
            <CardContent sx={{ pb: '12px !important' }}>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, mb: 1 }}>
                    <Box sx={{ flex: 1 }}>
                        <Typography variant="subtitle2" fontWeight="bold">{note.title || t("Clinical Note", "ملاحظة سريرية")}</Typography>
                        <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.25 }}>
                            <Typography variant="caption" color="text.secondary">
                                {patientDate(note.timestamp, locale, { dateStyle: 'medium', timeStyle: 'short' })}
                            </Typography>
                            {note.authorName && (
                                <Typography variant="caption" color="text.secondary">
                                    · {note.authorName}
                                </Typography>
                            )}
                            {note.templateUsed && (
                                <Chip
                                    label={t(CLINICAL_NOTE_TEMPLATES.find(template => template.key === note.templateUsed)?.label ?? note.templateUsed, CLINICAL_TEMPLATES_AR[note.templateUsed]?.label ?? note.templateUsed)}
                                    size="small"
                                    sx={{ height: 18, fontSize: '0.6rem' }}
                                    variant="outlined"
                                    color="primary"
                                />
                            )}
                        </Stack>
                    </Box>
                    <Tooltip title={t("Copy note content", "نسخ محتوى الملاحظة")}>
                        <IconButton aria-label={t("Copy note content", "نسخ محتوى الملاحظة")} size="small" onClick={handleCopy}>
                            <ContentCopyIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                </Box>
                <Typography
                    variant="body2"
                    sx={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace', fontSize: '0.8rem', color: 'text.primary', mt: 1 }}
                >
                    {note.content}
                </Typography>
            </CardContent>
        </Card>
    );
};

NoteCard.propTypes = {
    note: PropTypes.shape({
        title: PropTypes.string,
        content: PropTypes.string.isRequired,
        timestamp: PropTypes.string.isRequired,
        authorName: PropTypes.string,
        templateUsed: PropTypes.string,
    }).isRequired,
};

const NoteForm = ({ patientId, existingNotes, onSuccess }) => {
    const { t } = useLocale();
    const dispatch = useDispatch();
    const currentUser = useSelector(selectCurrentUser);
    const updateMutation = useUpdatePatient();

    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [selectedTemplate, setSelectedTemplate] = useState('');
    const contentRef = useRef(null);

    const handleTemplateChange = (e) => {
        const key = e.target.value;
        setSelectedTemplate(key);
        if (key) {
            const template = CLINICAL_NOTE_TEMPLATES.find(t => t.key === key);
            if (template) {
                setContent(t(template.content, CLINICAL_TEMPLATES_AR[key]?.content ?? template.content));
                if (!title) setTitle(t(template.label, CLINICAL_TEMPLATES_AR[key]?.label ?? template.label));
                // Focus textarea after update
                setTimeout(() => contentRef.current?.focus(), 0);
            }
        }
    };

    const handleSubmit = async () => {
        if (!content.trim()) {
            dispatch(showToast({ message: t("Note content cannot be empty", "لا يمكن ترك محتوى الملاحظة فارغًا"), severity: 'warning' }));
            return;
        }

        const newNote = {
            id: `note-${uuidv4().slice(0, 8)}`,
            timestamp: new Date().toISOString(),
            authorId: currentUser?.id ?? null,
            authorName: currentUser?.fullName ?? null,
            title: title.trim() || t("Clinical Note", "ملاحظة سريرية"),
            content: content.trim(),
            templateUsed: selectedTemplate || null,
        };

        try {
            await updateMutation.mutateAsync({
                id: patientId,
                updates: { clinicalNotes: [newNote, ...(existingNotes ?? [])] },
            });
            dispatch(showToast({ message: t("Clinical note saved", "تم حفظ الملاحظة السريرية"), severity: 'success' }));
            setTitle('');
            setContent('');
            setSelectedTemplate('');
            onSuccess?.();
        } catch {
            dispatch(showToast({ message: t("Failed to save note", "تعذّر حفظ الملاحظة"), severity: 'error' }));
        }
    };

    return (
        <Card variant="outlined" sx={{ mb: 3, border: '1px solid', borderColor: 'primary.light' }}>
            <CardContent>
                <Typography variant="subtitle1" fontWeight="bold" color="primary" gutterBottom>
                    {t("New Clinical Note", "ملاحظة سريرية جديدة")}
                </Typography>

                <Stack spacing={2}>
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                        <TextField
                            label={t("Note Title", "عنوان الملاحظة")}
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            size="small"
                            placeholder={t("e.g. Follow-up Visit", "مثل: زيارة متابعة")}
                            sx={{ flex: 1 }}
                        />
                        <TextField
                            select
                            label={t("Insert Template", "إدراج قالب")}
                            value={selectedTemplate}
                            onChange={handleTemplateChange}
                            size="small"
                            sx={{ minWidth: 200 }}
                            slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }}
                        >
                            <MenuItem value=""><em>{t("— Choose template —", "— اختر قالبًا —")}</em></MenuItem>
                            {CLINICAL_NOTE_TEMPLATES.map(template => (
                                <MenuItem key={template.key} value={template.key}>{t(template.label, CLINICAL_TEMPLATES_AR[template.key]?.label ?? template.label)}</MenuItem>
                            ))}
                        </TextField>
                    </Stack>

                    <TextField
                        inputRef={contentRef}
                        label={t("Note Content", "محتوى الملاحظة")}
                        value={content}
                        onChange={e => setContent(e.target.value)}
                        multiline
                        minRows={8}
                        fullWidth
                        placeholder={t("Enter clinical note or choose a template above to pre-fill…", "أدخل ملاحظة سريرية أو اختر قالبًا من القائمة…")}
                        slotProps={{ htmlInput: { style: { fontSize: '0.9rem' } } }}
                    />

                    <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <Button
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={handleSubmit}
                            disabled={updateMutation.isPending}
                            sx={{ bgcolor: 'primary.main' }}
                        >
                            {updateMutation.isPending ? t("Saving…", "جارٍ الحفظ…") : t("Save Note", "حفظ الملاحظة")}
                        </Button>
                    </Box>
                </Stack>
            </CardContent>
        </Card>
    );
};

NoteForm.propTypes = {
    patientId: PropTypes.string.isRequired,
    existingNotes: PropTypes.array,
    onSuccess: PropTypes.func,
};

export const PatientClinicalNotesTab = ({ patientId, patient }) => {
    const { t } = useLocale();
    const [showForm, setShowForm] = useState(false);
    const notes = patient?.clinicalNotes ?? [];

    return (
        <Box>
            <PermissionGuard permission="patients.update">
                <Button
                    variant="outlined"
                    startIcon={<AddIcon />}
                    onClick={() => setShowForm(v => !v)}
                    sx={{ mb: 2 }}
                >
                    {showForm ? t("Hide Form", "إخفاء النموذج") : t("Add Clinical Note", "إضافة ملاحظة سريرية")}
                </Button>
                <Collapse in={showForm}>
                    <NoteForm
                        patientId={patientId}
                        existingNotes={notes}
                        onSuccess={() => setShowForm(false)}
                    />
                </Collapse>
            </PermissionGuard>

            {notes.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 5, color: 'text.secondary' }}>
                    <ArticleIcon sx={{ fontSize: 48, opacity: 0.3, mb: 1, display: 'block', mx: 'auto' }} />
                    <Typography variant="body2">{t("No clinical notes recorded yet.", "لا توجد ملاحظات سريرية بعد.")}</Typography>
                </Box>
            ) : (
                <>
                    <Divider sx={{ mb: 2 }} />
                    <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                        {notes.length} note{notes.length !== 1 ? 's' : ''}
                    </Typography>
                    {notes.map((note, i) => (
                        <NoteCard key={note.id ?? i} note={note} />
                    ))}
                </>
            )}
        </Box>
    );
};

PatientClinicalNotesTab.propTypes = {
    patientId: PropTypes.string.isRequired,
    patient: PropTypes.shape({
        clinicalNotes: PropTypes.array,
    }),
};
