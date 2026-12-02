import { documentCategory, documentDate } from './documentLocale';
import { useLocale } from '@/shared/i18n';
import React, { useState } from 'react';
import {
    Dialog, DialogTitle, DialogContent, Box,
    Typography, Chip, IconButton, Divider, CircularProgress, Alert,
    Tooltip, Button,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import DownloadIcon from '@mui/icons-material/Download';
import DeleteIcon from '@mui/icons-material/Delete';
import DescriptionIcon from '@mui/icons-material/Description';
import ImageIcon from '@mui/icons-material/Image';
import { DOCUMENT_CATEGORIES, downloadFile, formatFileSize } from '../api/LocalStorageDocumentsRepository';
import { useDocument, useDeleteDocument } from '../hooks/useDocuments';
import { usePermissions } from '../../users/hooks/usePermissions';
import { ConfirmModal } from '../../../shared/ui/ConfirmModal';

const getCat = (id) => DOCUMENT_CATEGORIES.find((c) => c.id === id);

export const DocumentViewerModal = ({ documentId, open, onClose, onDeleted }) => {
    const { t, locale } = useLocale();
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [deleteError, setDeleteError] = useState(false);
    const { hasPermission } = usePermissions();
    const canDelete = hasPermission('documents.delete');

    const { data: doc, isLoading, isError } = useDocument(open ? documentId : null);
    const deleteMutation = useDeleteDocument();

    const handleDownload = () => {
        if (doc?.base64Data) {
            downloadFile(doc.base64Data, doc.fileName, doc.fileType);
        }
    };

    const handleDeleteConfirm = async () => {
        setConfirmOpen(false);
        if (!canDelete) return;
        setDeleteError(false);
        try {
            await deleteMutation.mutateAsync({ id: documentId });
            onClose();
            if (onDeleted) onDeleted();
        } catch {
            setDeleteError(true);
        }
    };

    const cat = doc ? getCat(doc.category) : null;
    const isPdf = doc?.fileType === 'application/pdf';
    const isImage = doc?.isImage;

    return (
        <>
            <Dialog
                open={open}
                onClose={onClose}
                maxWidth="lg"
                fullWidth
                slotProps={{ paper: { sx: { minHeight: { xs: 'auto', sm: '80vh' }, display: 'flex', flexDirection: 'column' } } }}
            >
                <DialogTitle
                    sx={{
                        display: 'flex', alignItems: 'center', gap: 1.5,
                        borderBottom: '1px solid #e0e0e0', pb: 1.5, flexShrink: 0,
                    }}
                >
                    {isImage
                        ? <ImageIcon color="primary" />
                        : <DescriptionIcon sx={{ color: cat?.color || '#616161' }} />
                    }
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="h6" noWrap>{doc?.fileName || t("Document", "مستند")}</Typography>
                        {cat && (
                            <Chip
                                label={documentCategory(cat, t)}
                                size="small"
                                sx={{ bgcolor: cat.color + '22', color: cat.color, fontWeight: 600, fontSize: '0.7rem' }}
                            />
                        )}
                    </Box>
                    <Tooltip title={t("Download", "تنزيل")}>
                        <span>
                            <IconButton aria-label={t("Download", "تنزيل")} onClick={handleDownload} disabled={!doc?.base64Data || isLoading}>
                                <DownloadIcon />
                            </IconButton>
                        </span>
                    </Tooltip>
                    {canDelete && <Tooltip title={t("Delete Document", "حذف المستند")}>
                        <span>
                            <IconButton aria-label={t("Delete Document", "حذف المستند")} onClick={() => setConfirmOpen(true)} color="error" disabled={isLoading}>
                                <DeleteIcon />
                            </IconButton>
                        </span>
                    </Tooltip>}
                    <IconButton onClick={onClose} aria-label={t("close", "إغلاق")}><CloseIcon /></IconButton>
                </DialogTitle>

                <DialogContent sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 0, p: 0, flex: 1, overflow: 'auto' }}>
                    {/* Document Preview Area */}
                    <Box
                        sx={{
                            flex: 1, bgcolor: '#1a1a2e',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            minHeight: { xs: 220, sm: 360 }, overflow: 'auto',
                        }}
                    >
                        {deleteError && <Alert severity="error" sx={{ m: 2 }}>{t("Could not delete the document.", "تعذّر حذف المستند.")}</Alert>}
                        {isLoading && <CircularProgress sx={{ color: 'white' }} />}
                        {isError && (
                            <Alert severity="error" sx={{ m: 2 }}>
                                {t("Failed to load document. It may have been deleted.", "تعذّر تحميل المستند. ربما حُذف.")}
                            </Alert>
                        )}
                        {!isLoading && doc && isPdf && (
                            <iframe
                                src={doc.base64Data}
                                title={doc.fileName}
                                style={{ width: '100%', height: '100%', minHeight: '70vh', border: 'none' }}
                            />
                        )}
                        {!isLoading && doc && isImage && (
                            <img
                                src={doc.base64Data}
                                alt={doc.fileName}
                                style={{ maxWidth: '100%', maxHeight: '70vh', objectFit: 'contain', padding: '16px' }}
                            />
                        )}
                        {!isLoading && doc && !isPdf && !isImage && (
                            <Box sx={{ textAlign: 'center', color: 'white', p: 4 }}>
                                <DescriptionIcon sx={{ fontSize: 80, opacity: 0.4, mb: 2 }} />
                                <Typography variant="h6" sx={{ opacity: 0.7 }}>
                                    {t("Preview not available", "المعاينة غير متاحة")}
                                </Typography>
                                <Typography variant="body2" sx={{ opacity: 0.5, mb: 3 }}>
                                    {t("This file type cannot be previewed in the browser.", "لا يمكن معاينة هذا النوع من الملفات في المتصفح.")}
                                </Typography>
                                <Button
                                    variant="outlined"
                                    sx={{ color: 'white', borderColor: 'rgba(255,255,255,0.5)' }}
                                    startIcon={<DownloadIcon />}
                                    onClick={handleDownload}
                                >
                                    {t("Download to View", "نزّل الملف لعرضه")}
                                </Button>
                            </Box>
                        )}
                    </Box>

                    {/* Metadata Side Panel */}
                    {doc && (
                        <Box
                            sx={{
                                width: { xs: '100%', md: 260 }, p: 2.5, borderInlineStart: { md: '1px solid' }, borderColor: 'divider',
                                flexShrink: 0, overflowY: 'auto', bgcolor: 'background.paper',
                            }}
                        >
                            <Typography variant="subtitle2" fontWeight="bold" color="text.secondary" gutterBottom>
                                {t("Document Info", "معلومات المستند")}
                            </Typography>
                            <Divider sx={{ mb: 1.5 }} />
                            <InfoRow label={t("Category", "الفئة")} value={documentCategory(cat, t, doc.category)} />
                            <InfoRow label={t("File Name", "اسم الملف")} value={doc.fileName} />
                            <InfoRow label={t("File Size", "حجم الملف")} value={formatFileSize(doc.fileSize)} />
                            <InfoRow
                                label={t("Uploaded", "تاريخ الرفع")}
                                value={doc.uploadDate ? documentDate(doc.uploadDate, locale) : t("N/A", "غير متاح")}
                            />
                            <InfoRow label={t("Views", "المشاهدات")} value={String(doc.viewCount || 0)} />
                            {doc.description && doc.description !== doc.fileName && (
                                <>
                                    <Divider sx={{ my: 1.5 }} />
                                    <Typography variant="caption" color="text.secondary" display="block">{t("Description", "الوصف")}</Typography>
                                    <Typography variant="body2" sx={{ mt: 0.5 }}>{doc.description}</Typography>
                                </>
                            )}
                            {doc.notes && (
                                <>
                                    <Divider sx={{ my: 1.5 }} />
                                    <Typography variant="caption" color="text.secondary" display="block">{t("Notes", "الملاحظات")}</Typography>
                                    <Typography variant="body2" sx={{ mt: 0.5 }}>{doc.notes}</Typography>
                                </>
                            )}
                        </Box>
                    )}
                </DialogContent>
            </Dialog>

            <ConfirmModal
                open={confirmOpen}
                title={t("Delete Document", "حذف المستند")}
                message={t(`Permanently delete "${doc?.fileName ?? ""}"? This cannot be undone.`, `حذف «${doc?.fileName ?? ""}» نهائيًا؟ لا يمكن التراجع.`)}
                onConfirm={handleDeleteConfirm}
                onCancel={() => setConfirmOpen(false)}
                confirmText={t("Delete", "حذف")}
                severity="error"
            />
        </>
    );
};

const InfoRow = ({ label, value }) => (
    <Box sx={{ mb: 1.5 }}>
        <Typography variant="caption" color="text.secondary" display="block">{label}</Typography>
        <Typography variant="body2" fontWeight="500" sx={{ wordBreak: 'break-word' }}>{value}</Typography>
    </Box>
);
