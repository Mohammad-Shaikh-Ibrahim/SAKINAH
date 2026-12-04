import { Helmet } from 'react-helmet-async';
import { useLocale } from '@/shared/i18n';
import React, { useState } from 'react';
import { useParams, Link as RouterLink, useNavigate } from 'react-router-dom';
import {
    Box,
    Typography,
    Paper,
    Button,
    Menu,
    MenuItem,
    Grid,
    Chip,
    Divider,
    Tabs,
    Tab,
    Card,
    CardContent,
    IconButton,
    CircularProgress,
    Alert,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ArticleIcon from '@mui/icons-material/Article';
import { usePatient, useDeletePatient } from '../api/usePatients';
import { patientDate, patientValue } from '../data/patientLocale';
import { ConfirmModal } from '../../../shared/ui/ConfirmModal';
import { PrescriptionsListPage } from '../../prescriptions';
import { PatientDocumentsTab } from '../components/PatientDocumentsTab';
import { PatientVitalsTab } from '../components/PatientVitalsTab';
import { PatientAccessManagement, PermissionGuard, usePermissions } from '../../users';
import { PatientCommunicationTab } from '../components/PatientCommunicationTab';
import { PatientClinicalNotesTab } from '../components/PatientClinicalNotesTab';
import { HajjLetterDialog } from '../components/HajjLetterDialog';
import { PatientLabResultsTab } from '../components/PatientLabResultsTab';

function TabPanel(props) {
    const { children, value, index, ...other } = props;

    return (
        <div
            role="tabpanel"
            hidden={value !== index}
            id={`patient-tabpanel-${index}`}
            aria-labelledby={`patient-tab-${index}`}
            {...other}
        >
            {value === index && (
                <Box sx={{ p: { xs: 1.5, sm: 3 } }}>
                    {children}
                </Box>
            )}
        </div>
    );
}

export const PatientDetailsPage = () => {
    const { t, locale, isRTL } = useLocale();
    const { id } = useParams();
    const navigate = useNavigate();
    const [tabValue, setTabValue] = useState('overview');
    const { isAdmin, isDoctor, hasPermission } = usePermissions();
    const [letterMenuAnchor, setLetterMenuAnchor] = useState(null);
    const [letterDialogType, setLetterDialogType] = useState(null);

    const { data: patient, isLoading, isError } = usePatient(id);
    const deleteMutation = useDeletePatient();

    const [isConfirmOpen, setIsConfirmOpen] = useState(false);

    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    };

    const handleDeleteClick = () => {
        setIsConfirmOpen(true);
    };

    const handleDeleteConfirm = async () => {
        setIsConfirmOpen(false);
        await deleteMutation.mutateAsync(id);
        navigate('/dashboard/patients');
    };

    const handleDeleteCancel = () => {
        setIsConfirmOpen(false);
    };

    if (isLoading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;
    if (isError || !patient) return <Alert severity="error">{t("Patient not found", "تعذّر العثور على المريض")}</Alert>;

    return (
        <>
            <Helmet>
                <title>{t("Patient Record | Sakinah", "سجل المريض | سكينة")}</title>
            </Helmet>

            {/* Header */}
            <Box sx={{ mb: 3, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: { xs: 1, sm: 2 } }}>
                <IconButton component={RouterLink} to="/dashboard/patients" aria-label={t("Back to patients", "العودة إلى المرضى")}>
                    <ArrowBackIcon sx={{ transform: isRTL ? "scaleX(-1)" : undefined }} />
                </IconButton>
                <Typography variant="h4" component="h1" fontWeight="bold" sx={{ fontSize: { xs: "1.5rem", md: "2rem" }, overflowWrap: "anywhere" }}>
                    {patient.firstName} {patient.lastName}
                </Typography>
                <Chip
                    label={patientValue(patient.gender, t)}
                    color={patient.gender === 'male' ? 'info' : 'secondary'}
                    sx={{ textTransform: 'capitalize' }}
                />
                <Box sx={{ marginInlineStart: { sm: 'auto' }, display: 'flex', flexWrap: 'wrap', gap: 1, width: { xs: '100%', sm: 'auto' } }}>
                    {(isAdmin || isDoctor) && (
                        <>
                            <Button
                                variant="outlined"
                                startIcon={<ArticleIcon />}
                                onClick={e => setLetterMenuAnchor(e.currentTarget)}
                            >
                                {t("Generate Letter", "إنشاء خطاب")}
                            </Button>
                            <Menu
                                anchorEl={letterMenuAnchor}
                                open={Boolean(letterMenuAnchor)}
                                onClose={() => setLetterMenuAnchor(null)}
                            >
                                <MenuItem onClick={() => { setLetterDialogType('hajj');  setLetterMenuAnchor(null); }}>{t("Hajj Fitness Letter", "مسودة خطاب اللياقة للحج")}</MenuItem>
                                <MenuItem onClick={() => { setLetterDialogType('umrah'); setLetterMenuAnchor(null); }}>{t("Umrah Fitness Letter", "مسودة خطاب اللياقة للعمرة")}</MenuItem>
                            </Menu>
                        </>
                    )}
                    <PermissionGuard permission="patients.update">
                        <Button
                            variant="outlined"
                            startIcon={<EditIcon />}
                            component={RouterLink}
                            to={`/dashboard/patients/${id}/edit`}
                        >
                            {t("Edit", "تعديل")}
                        </Button>
                    </PermissionGuard>
                    <PermissionGuard permission="patients.delete">
                        <Button
                            variant="outlined"
                            color="error"
                            startIcon={<DeleteIcon />}
                            onClick={handleDeleteClick}
                        >
                            {t("Delete", "حذف")}
                        </Button>
                    </PermissionGuard>
                </Box>
            </Box>

            {/* Main Content */}
            <Paper sx={{ width: '100%', mb: 4 }}>
                <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                    <Tabs value={tabValue} onChange={handleTabChange} variant="scrollable" scrollButtons="auto" allowScrollButtonsMobile aria-label={t("patient tabs", "أقسام سجل المريض")}>
                        <Tab id="patient-tab-overview" aria-controls="patient-tabpanel-overview" value="overview" label={t("Overview", "نظرة عامة")} />
                        {hasPermission('patients.read') && <Tab id="patient-tab-history" aria-controls="patient-tabpanel-history" value="history" label={t("Medical History", "السجل الطبي")} />}
                        {hasPermission('prescriptions.read') && <Tab id="patient-tab-prescriptions" aria-controls="patient-tabpanel-prescriptions" value="prescriptions" label={t("Prescriptions", "الوصفات الطبية")} />}
                        {hasPermission('patients.update.vitals') && <Tab id="patient-tab-vitals" aria-controls="patient-tabpanel-vitals" value="vitals" label={t("Vitals", "العلامات الحيوية")} />}
                        {(hasPermission('documents.read') || hasPermission('documents.read.insurance')) && <Tab id="patient-tab-documents" aria-controls="patient-tabpanel-documents" value="documents" label={t("Documents", "المستندات")} />}
                        {hasPermission('patients.read') && <Tab id="patient-tab-communication" aria-controls="patient-tabpanel-communication" value="communication" label={t("Communication", "التواصل")} />}
                        {hasPermission('patients.update') && <Tab id="patient-tab-notes" aria-controls="patient-tabpanel-notes" value="notes" label={t("Clinical Notes", "الملاحظات السريرية")} />}
                        {hasPermission('patients.read') && <Tab id="patient-tab-labs" aria-controls="patient-tabpanel-labs" value="labs" label={t("Lab Results", "نتائج المختبر")} />}
                        {(isAdmin || isDoctor) && <Tab id="patient-tab-access" aria-controls="patient-tabpanel-access" value="access" label={t("Access", "صلاحيات الوصول")} />}
                    </Tabs>
                </Box>

                {/* Overview Tab */}
                <TabPanel value={tabValue} index="overview">
                    <Grid container spacing={4}>
                        <Grid size={{ xs: 12, md: 4 }}>
                            <Card variant="outlined" sx={{ bgcolor: 'background.default' }}>
                                <CardContent>
                                    <Typography variant="h6" gutterBottom>{t("Demographics", "البيانات الشخصية")}</Typography>
                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                        <Typography variant="body2" color="text.secondary">{t("Phone", "الهاتف")}</Typography>
                                        <Typography variant="body1">{patient.phone}</Typography>
                                        <Divider sx={{ my: 1 }} />

                                        <Typography variant="body2" color="text.secondary">{t("Email", "البريد الإلكتروني")}</Typography>
                                        <Typography variant="body1">{patient.email || t("N/A", "غير متاح")}</Typography>
                                        <Divider sx={{ my: 1 }} />

                                        <Typography variant="body2" color="text.secondary">{t("DOB", "تاريخ الميلاد")}</Typography>
                                        <Typography variant="body1">
                                            {patientDate(patient.dob, locale)}
                                        </Typography>
                                        <Divider sx={{ my: 1 }} />

                                        <Typography variant="body2" color="text.secondary">{t("Address", "العنوان")}</Typography>
                                        <Typography variant="body1">{patient.address || t("N/A", "غير متاح")}</Typography>
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid size={{ xs: 12, md: 8 }}>
                            <Typography variant="h6" gutterBottom>{t("Recent Activity", "النشاط الأخير")}</Typography>
                            <Alert severity="info" sx={{ mb: 2 }}>
                                {t("Last visit recorded on", "تاريخ آخر زيارة مسجّلة:")} {patientDate(patient.updatedAt, locale)}
                            </Alert>

                            {/* Display Latest Vitals if available (Clinical users only) */}
                            {hasPermission('patients.read') && patient.complaints && patient.complaints.length > 0 && (
                                <Card variant="outlined">
                                    <CardContent>
                                        <Typography variant="subtitle1" fontWeight="bold">{t("Latest Vitals", "أحدث العلامات الحيوية")}</Typography>
                                        <Grid container spacing={2} sx={{ mt: 1 }}>
                                            <Grid size={{ xs: 3 }}>
                                                <Typography variant="caption" color="text.secondary">{t("BP", "الضغط")}</Typography>
                                                <Typography variant="h6">{patient.complaints[0].vitals?.bp || '-'}</Typography>
                                            </Grid>
                                            <Grid size={{ xs: 3 }}>
                                                <Typography variant="caption" color="text.secondary">{t("HR", "النبض")}</Typography>
                                                <Typography variant="h6">{patient.complaints[0].vitals?.hr || '-'} {t("bpm", "نبضة/دقيقة")}</Typography>
                                            </Grid>
                                            <Grid size={{ xs: 3 }}>
                                                <Typography variant="caption" color="text.secondary">{t("Temp", "الحرارة")}</Typography>
                                                <Typography variant="h6">{patient.complaints[0].vitals?.temp || '-'} °C</Typography>
                                            </Grid>
                                        </Grid>
                                    </CardContent>
                                </Card>
                            )}
                        </Grid>
                    </Grid>
                </TabPanel>

                {/* Medical History Tab */}
                {hasPermission('patients.read') && (
                    <TabPanel value={tabValue} index="history">
                        {(!patient.complaints || patient.complaints.length === 0) ? (
                            <Typography color="text.secondary">{t("No medical history recorded.", "لا يوجد سجل طبي بعد.")}</Typography>
                        ) : (
                            <Box>
                                {patient.complaints.map((c, i) => (
                                    <Card key={c.id || i} sx={{ mb: 2 }}>
                                        <CardContent>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                <Typography variant="h6" color="primary">{c.chiefComplaint}</Typography>
                                                <Typography variant="caption">{patientDate(c.visitDate, locale)}</Typography>
                                            </Box>
                                            <Typography variant="body2" sx={{ mt: 1 }}><strong>{t("Severity:", "الشدة:")}</strong> {patientValue(c.severity, t)} | <strong>{t("Duration:", "المدة:")}</strong> {c.duration}</Typography>
                                            <Typography variant="body2" sx={{ mt: 1 }}>{c.notes}</Typography>

                                            {c.symptoms && c.symptoms.length > 0 && (
                                                <Box sx={{ mt: 2 }}>
                                                    <Typography variant="subtitle2">{t("Symptoms:", "الأعراض:")}</Typography>
                                                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 0.5 }}>
                                                        {c.symptoms.map((s, idx) => (
                                                            <Chip key={idx} label={`${s.name} (${patientValue(s.severity, t)})`} size="small" variant="outlined" />
                                                        ))}
                                                    </Box>
                                                </Box>
                                            )}
                                        </CardContent>
                                    </Card>
                                ))}
                            </Box>
                        )}
                    </TabPanel>
                )}

                {/* Prescriptions Tab */}
                {hasPermission('prescriptions.read') && (
                    <TabPanel value={tabValue} index="prescriptions">
                        <PrescriptionsListPage />
                    </TabPanel>
                )}

                {/* Vitals Tab */}
                {hasPermission('patients.update.vitals') && (
                    <TabPanel value={tabValue} index="vitals">
                        <PatientVitalsTab patientId={id} patient={patient} />
                    </TabPanel>
                )}

                {/* Documents Tab */}
                {(hasPermission('documents.read') || hasPermission('documents.read.insurance')) && (
                    <TabPanel value={tabValue} index="documents">
                        <PatientDocumentsTab patientId={id} />
                    </TabPanel>
                )}

                {/* Communication Tab */}
                {hasPermission('patients.read') && (
                    <TabPanel value={tabValue} index="communication">
                        <PatientCommunicationTab patientId={id} patient={patient} />
                    </TabPanel>
                )}

                {/* Clinical Notes Tab */}
                {hasPermission('patients.update') && (
                    <TabPanel value={tabValue} index="notes">
                        <PatientClinicalNotesTab patientId={id} patient={patient} />
                    </TabPanel>
                )}

                {/* Lab Results Tab */}
                {hasPermission('patients.read') && (
                    <TabPanel value={tabValue} index="labs">
                        <PatientLabResultsTab patientId={id} patient={patient} />
                    </TabPanel>
                )}

                {/* Access Tab (Admin/Doctor Only) */}
                {(isAdmin || isDoctor) && (
                    <TabPanel value={tabValue} index="access">
                        <PatientAccessManagement
                            patientId={id}
                            patientName={`${patient.firstName} ${patient.lastName}`}
                        />
                    </TabPanel>
                )}
            </Paper>

            <ConfirmModal
                open={isConfirmOpen}
                title={t("Delete Patient", "حذف المريض")}
                message={t(`Delete ${patient.firstName} ${patient.lastName}? This action cannot be undone.`, `حذف ${patient.firstName} ${patient.lastName}؟ لا يمكن التراجع عن هذا الإجراء.`)}
                onConfirm={handleDeleteConfirm}
                onCancel={handleDeleteCancel}
                confirmText={t("Delete", "حذف")}
                severity="error"
            />

            {letterDialogType && (
                <HajjLetterDialog
                    open={!!letterDialogType}
                    onClose={() => setLetterDialogType(null)}
                    letterType={letterDialogType}
                />
            )}
        </>
    );
};
