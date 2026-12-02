import { tokens } from '@/shared/theme/theme';
import { useLocale } from '@/shared/i18n';
import React, { useState } from 'react';
import {
    Box, Typography, Button, Dialog, DialogTitle, DialogContent, Divider,
} from '@mui/material';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import {
    DocumentsList,
    DocumentUpload,
    DocumentViewerModal,
    documentsRepository
} from '../../documents';
import { PermissionGuard } from '../../users';
import { useSelector } from 'react-redux';

export const PatientDocumentsTab = ({ patientId }) => {
    const { t } = useLocale();
    const [uploadOpen, setUploadOpen] = useState(false);
    const [viewingDocId, setViewingDocId] = useState(null);
    const { user } = useSelector((state) => state.auth);

    const handleView = async (docId) => {
        // Increment view count in background
        documentsRepository.incrementViewCount(docId, user?.id);
        setViewingDocId(docId);
    };

    const handleUploadSuccess = () => {
        setUploadOpen(false);
    };

    return (
        <Box>
            {/* Tab Header */}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="h6" fontWeight="bold">{t("Patient Documents", "مستندات المريض")}</Typography>
                <PermissionGuard permission="documents.create">
                    <Button
                        variant="contained"
                        startIcon={<UploadFileIcon />}
                        onClick={() => setUploadOpen(true)}
                        sx={{ bgcolor: tokens.primary.main, '&:hover': { bgcolor: tokens.primary.dark } }}
                    >
                        {t("Upload Document", "رفع مستند")}
                    </Button>
                </PermissionGuard>
            </Box>
            <Divider sx={{ mb: 2 }} />

            {/* Documents List */}
            <DocumentsList patientId={patientId} onView={handleView} />

            {/* Upload Dialog */}
            <Dialog open={uploadOpen} onClose={() => setUploadOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ fontWeight: 'bold', pb: 1 }}>{t("Upload Document", "رفع مستند")}</DialogTitle>
                <DialogContent>
                    <DocumentUpload
                        patientId={patientId}
                        onSuccess={handleUploadSuccess}
                        onCancel={() => setUploadOpen(false)}
                    />
                </DialogContent>
            </Dialog>

            {/* Document Viewer Modal */}
            {viewingDocId && (
                <DocumentViewerModal
                    documentId={viewingDocId}
                    open={!!viewingDocId}
                    onClose={() => setViewingDocId(null)}
                    onDeleted={() => setViewingDocId(null)}
                />
            )}
        </Box>
    );
};
