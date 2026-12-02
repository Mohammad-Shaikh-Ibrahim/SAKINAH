import { useState } from 'react';
import { Alert, Accordion, AccordionSummary, AccordionDetails, Box, Button, Paper, Stack, Typography } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import BugReportIcon from '@mui/icons-material/BugReport';
import { useSelector } from 'react-redux';
import { useLocale } from '@/shared/i18n';
import { selectCurrentUser } from '../../auth/store/authSlice';
import { roleName } from '../../users/model/displayLabels';
import { ReportIssueModal } from '../components/ReportIssueModal';

const FAQs = {
    common: [
        [['Can I use real clinic data?', 'هل يمكنني استخدام بيانات عيادة حقيقية؟'], ['No. This public demo is for fictional examples only. It does not provide secure authentication, shared data, or clinical services.', 'لا. هذه النسخة العامة للأمثلة الوهمية فقط. لا توفّر مصادقة آمنة أو مشاركة للبيانات أو خدمات سريرية.']],
        [['Where are changes saved?', 'أين تُحفظ التغييرات؟'], ['Changes stay in this browser. They are not synced to a server or another device.', 'تبقى التغييرات على هذا المتصفح، ولا تُزامَن مع خادم أو جهاز آخر.']],
    ],
    doctor: [
        [['How can I try the patient workflow?', 'كيف أجرّب العمل على سجلات المرضى؟'], ['From Patients, add a fictional patient or open an existing sample. Use the tabs to explore the sample record.', 'من قسم المرضى، أضف مريضًا وهميًا أو افتح سجلًا تجريبيًا. استخدم علامات التبويب لاستكشاف السجل.']],
        [['Where is my schedule?', 'أين أجد جدول مواعيدي؟'], ['Open Appointments or the Today’s Queue section of your dashboard.', 'افتح المواعيد أو قسم قائمة انتظار اليوم في لوحة التحكم.']],
    ],
    nurse: [
        [['Where is today’s schedule?', 'أين أجد جدول اليوم؟'], ['The dashboard lists today’s sample appointments. Open Appointments for the full calendar.', 'تعرض لوحة التحكم مواعيد اليوم التجريبية. افتح المواعيد لعرض التقويم الكامل.']],
        [['How can I open a shared patient record?', 'كيف أفتح سجل مريض تمت مشاركته؟'], ['Use Patients to view shared sample records. A doctor can test access sharing from the sample patient’s page.', 'استخدم قسم المرضى لعرض السجلات التجريبية المشتركة. يستطيع الطبيب تجربة مشاركة الوصول من صفحة المريض التجريبي.']],
    ],
    receptionist: [
        [['How do I try booking an appointment?', 'كيف أجرّب حجز موعد؟'], ['In Appointments, choose New Appointment and select sample information.', 'من قسم المواعيد اختر موعدًا جديدًا وحدد معلومات تجريبية.']],
        [['How do I check in a sample patient?', 'كيف أسجّل وصول مريض تجريبي؟'], ['Find the appointment in today’s schedule and use the status controls.', 'اعثر على الموعد في جدول اليوم واستخدم أدوات تغيير الحالة.']],
    ],
    admin: [
        [['How do I try approving a request?', 'كيف أجرّب الموافقة على طلب؟'], ['Create a sample signup request, reopen the Administrator role, then activate the request in User Management.', 'أنشئ طلب تسجيل تجريبيًا ثم افتح دور مدير النظام وفعّل الطلب من إدارة المستخدمين.']],
        [['Where are local issue reports?', 'أين أجد البلاغات المحلية؟'], ['Open Audit Logs and use the Issue report action filter. Reports are saved in this browser only.', 'افتح سجلات التدقيق واختر فلتر بلاغ عن مشكلة. تُحفظ البلاغات في هذا المتصفح فقط.']],
    ],
};

export const HelpPage = () => {
    const { t } = useLocale();
    const user = useSelector(selectCurrentUser);
    const [reportOpen, setReportOpen] = useState(false);
    const faqs = [...FAQs.common, ...(FAQs[user?.role] ?? [])];

    return (
        <Stack component="section" spacing={3}>
            <title>{t('Help & support | Sakinah', 'المساعدة والدعم | سكينة')}</title>
            <Box>
                <Typography component="h1" variant="h4" gutterBottom>{t('Help & support', 'المساعدة والدعم')}</Typography>
                <Typography color="text.secondary">{t('Learn how the Sakinah demo works and record sample issues.', 'تعرّف على طريقة عمل نسخة سكينة التجريبية وسجّل مشكلات تجريبية.')}</Typography>
            </Box>
            <Alert severity="info">{t('This public demo does not send reports to a clinic or administrator.', 'هذه النسخة العامة لا ترسل البلاغات إلى عيادة أو مدير نظام.')}</Alert>
            <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
                <Stack direction={{ xs: 'column', sm: 'row' }}   sx={{ alignItems: { sm: 'center' }, justifyContent: "space-between", gap: 2 }}>
                    <Box>
                        <Typography component="h2" variant="h6">{t('Report an issue', 'الإبلاغ عن مشكلة')}</Typography>
                        <Typography color="text.secondary">{t('Save a fictional report to the audit log on this device.', 'احفظ بلاغًا وهميًا في سجل التدقيق على هذا الجهاز.')}</Typography>
                    </Box>
                    <Button variant="contained" startIcon={<BugReportIcon />} onClick={() => setReportOpen(true)}>
                        {t('Open report form', 'فتح نموذج البلاغ')}
                    </Button>
                </Stack>
            </Paper>
            <Box>
                <Typography component="h2" variant="h5" gutterBottom>{t('Frequently asked questions', 'الأسئلة الشائعة')}</Typography>
                {user?.role && <Typography sx={{ mb: 2 }} color="text.secondary">{t('Current demo role:', 'الدور التجريبي الحالي:')} {roleName(user.role, t)}</Typography>}
                {faqs.map(([question, answer], i) => (
                    <Accordion key={question[0]} variant="outlined" disableGutters sx={{ mb: 1 }}>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />} id={`faq-${i}`} aria-controls={`faq-panel-${i}`}>
                            <Typography component="h3" variant="subtitle1" sx={{ fontWeight: 650 }} >{t(...question)}</Typography>
                        </AccordionSummary>
                        <AccordionDetails><Typography color="text.secondary">{t(...answer)}</Typography></AccordionDetails>
                    </Accordion>
                ))}
            </Box>
            <ReportIssueModal open={reportOpen} onClose={() => setReportOpen(false)} />
        </Stack>
    );
};
