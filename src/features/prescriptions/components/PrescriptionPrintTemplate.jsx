import { tokens } from '@/shared/theme/theme';
import { prescriptionDate, prescriptionValue } from './prescriptionLocale';
import { useLocale } from '@/shared/i18n';
import React from 'react';
import { Box, Typography, Grid } from '@mui/material';
export const PrescriptionPrintTemplate = React.forwardRef(({ prescription, patient, doctor }, ref) => {
    const { t, locale } = useLocale();
    if (!prescription) return null;

    return (
        <Box ref={ref} sx={{ p: { xs: 2, sm: 5 }, bgcolor: 'white', color: 'black', width: '100%', maxWidth: '210mm', minHeight: '297mm', margin: '0 auto' }}>
            <Typography
                variant="h6"
                align="center"
                sx={{
                    fontWeight: "bold",
                    color: "error.dark",
                    mb: 2
                }}>
                {t('DEMO ONLY — NOT A VALID PRESCRIPTION', 'نموذج تجريبي فقط — غير صالح كوصفة طبية')}
            </Typography>
            {/* Header */}
            <Box sx={{ borderBottom: '2px solid var(--sk-primary)', pb: 2, mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                    <Typography
                        variant="h4"
                        sx={{
                            fontWeight: "bold",
                            color: "var(--sk-primary)"
                        }}>{t("SAKINAH CLINIC","عيادة سكينة")}</Typography>
                </Box>
                <Box sx={{ textAlign: 'end' }}>
                    <Typography variant="h6" sx={{
                        fontWeight: "bold"
                    }}>{t("Dr.","د.")} {doctor?.firstName || t("Doctor","الطبيب")} {doctor?.lastName || t("Name","الاسم")}</Typography>
                </Box>
            </Box>

            {/* Patient Info */}
            <Grid container spacing={2} sx={{ mb: 4, border: '1px solid #eee', p: 2, borderRadius: 1 }}>
                <Grid size={6}>
                    <Typography variant="caption" sx={{
                        color: "text.secondary"
                    }}>{t("PATIENT NAME","اسم المريض")}</Typography>
                    <Typography variant="body1" sx={{
                        fontWeight: "bold"
                    }}>{prescription.patientName || `${patient?.firstName || ''} ${patient?.lastName || ''}`.trim() || t("N/A","غير متاح")}</Typography>
                </Grid>
                <Grid size={3}>
                    <Typography variant="caption" sx={{
                        color: "text.secondary"
                    }}>{t("DATE","التاريخ")}</Typography>
                    <Typography variant="body1">{prescriptionDate(locale, prescription.prescriptionDate)}</Typography>
                </Grid>
                <Grid size={3}>
                    <Typography variant="caption" sx={{
                        color: "text.secondary"
                    }}>{t("RX ID","معرّف الوصفة")}</Typography>
                    <Typography variant="body1" sx={{ fontFamily: 'monospace' }}>#{String(prescription.id || '').slice(0, 8)}</Typography>
                </Grid>
            </Grid>

            {/* Rx Body */}
            <Box sx={{ minHeight: '400px' }}>
                <Typography variant="h3" sx={{ fontFamily: 'serif', fontStyle: 'italic', color: tokens.primary.main, mb: 2 }}>{t("Rx","وصفة")}</Typography>

                {(prescription.medications || []).map((med, index) => (
                    <Box key={med.id || index} sx={{ mb: 4, borderInlineStart: '4px solid #eee', paddingInlineStart: 2 }}>
                        <Typography variant="h6" sx={{
                            fontWeight: "bold"
                        }}>
                            {med.medicationName} {med.dosage}
                        </Typography>
                        <Typography variant="body1" sx={{ mt: 0.5 }}>{t("Sig:","التعليمات:")} {med.instructions || t("Not specified", "غير محدد")}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 4, mt: 1, color: '#555' }}>
                            <Typography variant="body2">{t("Qty:","الكمية:")} {med.quantity}</Typography>
                            <Typography variant="body2">{t("Refills:","مرات إعادة الصرف:")} {med.refills}</Typography>
                            <Typography variant="body2">{t("Route:","طريقة الإعطاء:")} {prescriptionValue(t, med.route)}</Typography>
                        </Box>
                    </Box>
                ))}
            </Box>

            {/* Footer */}
            <Box sx={{ mt: 'auto', pt: 8 }}>
                <Grid container spacing={4}>
                    <Grid size={8}>
                        <Typography variant="caption" sx={{
                            display: "block"
                        }}>{t("Diagnosis/Indication:","التشخيص أو دواعي الاستخدام:")}</Typography>
                        <Typography variant="body2">{prescription.diagnosis || t("N/A","غير متاح")}</Typography>
                    </Grid>
                </Grid>

                <Box sx={{ mt: 4, pt: 2, borderTop: '1px solid #eee', textAlign: 'center' }}>
                    <Typography variant="caption" sx={{
                        color: "text.secondary"
                    }}>{t("Generated by the SAKINAH demonstration on","نموذج تجريبي غير صالح للاستخدام الطبي. تاريخ الإنشاء:")} {prescriptionDate(locale, new Date(), { dateStyle: 'medium', timeStyle: 'short' })}.
                    </Typography>
                </Box>
            </Box>
        </Box>
    );
});
