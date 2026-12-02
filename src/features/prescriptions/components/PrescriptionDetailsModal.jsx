import { tokens } from '@/shared/theme/theme';
import { prescriptionDate, prescriptionValue } from './prescriptionLocale';
import { useLocale } from '@/shared/i18n';
import React, { useRef } from 'react';
import { Dialog, DialogContent, DialogActions, Button, Box, Typography, Grid, Chip, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import PrintIcon from '@mui/icons-material/LocalPrintshop';
import ReactToPrint from 'react-to-print';
import { PrescriptionPrintTemplate } from './PrescriptionPrintTemplate';
import { ModalContentWrapper, FormGrid, FormFieldWrapper } from '../../../shared/ui/FormLayouts'; // Reusing layout consistency if applicable, but viewing is different
import { InfoGrid, InfoItem, DetailLabel, DetailValue, StatusBadge, SectionHeader } from '../../../shared/ui/DetailsLayout';

export const PrescriptionDetailsModal = ({ open, onClose, prescription, patient }) => {
    const { t, locale } = useLocale();
    const componentRef = useRef();

    if (!prescription) return null;

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogContent sx={{ p: 0, position: 'relative' }}>
                <IconButton onClick={onClose} sx={{ position: 'absolute', right: 8, top: 8 }}>
                    <CloseIcon />
                </IconButton>

                <Box sx={{ p: 3, bgcolor: 'action.hover', borderBottom: '1px solid', borderColor: 'divider' }}>
                    <Typography variant="h5" gutterBottom sx={{
                        fontWeight: "bold"
                    }}>{t("Prescription Details","تفاصيل الوصفة")}</Typography>
                    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                        <StatusBadge label={prescriptionValue(t, prescription.status)} color={prescription.status === 'active' ? 'success' : 'default'} />
                        <Typography variant="caption" sx={{
                            color: "text.secondary"
                        }}>{t("ID:","المعرّف:")} {prescription.id}</Typography>
                    </Box>
                </Box>

                <Box sx={{ p: 3 }}>
                    <InfoGrid>
                        <InfoItem>
                            <DetailLabel>{t("Patient","المريض")}</DetailLabel>
                            <DetailValue fontWeight="bold">{prescription.patientName || (patient ? `${patient.firstName} ${patient.lastName}` : t("Unknown","غير معروف"))}</DetailValue>
                        </InfoItem>
                        <InfoItem>
                            <DetailLabel>{t("Date","التاريخ")}</DetailLabel>
                            <DetailValue>{prescriptionDate(locale, prescription.prescriptionDate)}</DetailValue>
                        </InfoItem>

                        <InfoItem fullWidth>
                            <DetailLabel>{t("Diagnosis / Indication","التشخيص أو دواعي الاستخدام")}</DetailLabel>
                            <DetailValue>{prescription.diagnosis}</DetailValue>
                        </InfoItem>

                        <InfoItem fullWidth>
                            <SectionHeader>
                                <Typography
                                    variant="caption"
                                    sx={{
                                        fontWeight: "bold",
                                        color: "text.secondary"
                                    }}>{t("MEDICATIONS","الأدوية")}</Typography>
                            </SectionHeader>
                        </InfoItem>

                        {prescription.medications.map((med, idx) => (
                            <InfoItem fullWidth key={med.id || idx} sx={{ mb: 2, p: 2, bgcolor: 'action.hover', borderRadius: 2 }}>
                                <Grid container spacing={2}>
                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <Typography variant="subtitle1" color="primary" sx={{
                                            fontWeight: "bold"
                                        }}>{med.medicationName}</Typography>
                                        <Typography variant="caption" sx={{
                                            display: "block"
                                        }}>{med.genericName} | {med.dosage} | {med.form}</Typography>
                                    </Grid>
                                    <Grid size={{ xs: 12, sm: 6 }} sx={{ textAlign: 'end' }}>
                                        <Typography variant="body2"><strong>{t("Qty:","الكمية:")}</strong> {med.quantity} • <strong>{t("Refills:","مرات إعادة الصرف:")}</strong> {med.refills}</Typography>
                                    </Grid>
                                    <Grid size={12}>
                                        <Typography variant="body2" sx={{ fontStyle: 'italic', color: 'text.secondary' }}>{t("Sig:","التعليمات:")} {med.instructions}</Typography>
                                    </Grid>
                                </Grid>
                            </InfoItem>
                        ))}

                    </InfoGrid>
                </Box>

                {/* Hidden template for printing */}
                <div style={{ display: 'none' }}>
                    <PrescriptionPrintTemplate
                        ref={componentRef}
                        prescription={prescription}
                        patient={patient}
                        // Doctor would be current user context, mocking for now
                        doctor={{ firstName: 'Admin', lastName: 'User' }}
                    />
                </div>
            </DialogContent>
            <DialogActions sx={{ p: 2, borderTop: '1px solid #eee' }}>
                <Button onClick={onClose} color="inherit">{t("Close","إغلاق")}</Button>

                <ReactToPrint
                    trigger={() => (
                        <Button variant="contained" startIcon={<PrintIcon />} sx={{ bgcolor: tokens.primary.main }}>{t("Print Prescription","طباعة الوصفة")} </Button>
                    )}
                    content={() => componentRef.current}
                />
            </DialogActions>
        </Dialog>
    );
};
