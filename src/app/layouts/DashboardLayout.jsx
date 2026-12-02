import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Button } from '@mui/material';
import SpaceDashboardOutlined from '@mui/icons-material/SpaceDashboardOutlined';
import PeopleAltOutlined from '@mui/icons-material/PeopleAltOutlined';
import CalendarMonthOutlined from '@mui/icons-material/CalendarMonthOutlined';
import EventAvailableOutlined from '@mui/icons-material/EventAvailableOutlined';
import MedicationOutlined from '@mui/icons-material/MedicationOutlined';
import PendingActionsOutlined from '@mui/icons-material/PendingActionsOutlined';
import BarChartOutlined from '@mui/icons-material/BarChartOutlined';
import AdminPanelSettingsOutlined from '@mui/icons-material/AdminPanelSettingsOutlined';
import HistoryOutlined from '@mui/icons-material/HistoryOutlined';
import AccountCircleOutlined from '@mui/icons-material/AccountCircleOutlined';
import HelpOutline from '@mui/icons-material/HelpOutlined';
import { logoutAction as logout, selectCurrentUser } from '../../features/auth';
import { usePermissions } from '../../features/users';
import { ReportIssueModal } from '../../features/help/components/ReportIssueModal';
import { ConfirmModal } from '@/shared/ui/ConfirmModal';
import { Brand } from '@/shared/brand/Brand';
import { useLocale } from '@/shared/i18n';
import { LanguageSwitch } from '@/shared/i18n/LanguageSwitch';
import { WorkspaceDates } from '../providers/WorkspaceDates';
import './workspace.css';

const navigation = [
    { to: '/dashboard', en: 'Overview', ar: 'نظرة عامة', icon: SpaceDashboardOutlined },
    { to: '/dashboard/patients', en: 'Patients', ar: 'المرضى', icon: PeopleAltOutlined, permission: 'patients.read' },
    { to: '/dashboard/appointments', en: 'Appointments', ar: 'المواعيد', icon: CalendarMonthOutlined, permission: 'appointments.read' },
    { to: '/dashboard/waiting-room', en: 'Waiting room', ar: 'غرفة الانتظار', icon: EventAvailableOutlined, permission: 'appointments.read' },
    { to: '/dashboard/prescriptions', en: 'Prescriptions', ar: 'الوصفات', icon: MedicationOutlined, permission: 'prescriptions.read' },
    { to: '/dashboard/refill-queue', en: 'Refill queue', ar: 'طلبات التجديد', icon: PendingActionsOutlined, permission: 'prescriptions.update' },
    { to: '/dashboard/financial', en: 'Financial overview', ar: 'النظرة المالية', icon: BarChartOutlined, permission: 'audit.read' },
    { to: '/dashboard/users', en: 'Team', ar: 'الفريق', icon: AdminPanelSettingsOutlined, permission: 'users.read' },
    { to: '/dashboard/audit-logs', en: 'Activity log', ar: 'سجل النشاط', icon: HistoryOutlined, permission: 'audit.read' },
    { to: '/dashboard/profile', en: 'My profile', ar: 'ملفي الشخصي', icon: AccountCircleOutlined },
    { to: '/dashboard/help', en: 'Help', ar: 'المساعدة', icon: HelpOutline },
];

const roleNames = {
    admin: ['Administrator', 'مسؤول النظام'],
    doctor: ['Doctor', 'طبيب'],
    nurse: ['Nurse', 'ممرض'],
    receptionist: ['Receptionist', 'موظف استقبال'],
    patient: ['Patient', 'مريض'],
};

export function DashboardLayout() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const { t } = useLocale();
    const { hasPermission, userRole } = usePermissions();
    const user = useSelector(selectCurrentUser);
    const [logoutOpen, setLogoutOpen] = useState(false);
    const [reportOpen, setReportOpen] = useState(false);
    const drawer = useRef(null);
    const main = useRef(null);
    const previous = useRef(pathname);
    const items = navigation.filter(item => !item.permission || hasPermission(item.permission) ||
        (item.permission === 'patients.read' && hasPermission('patients.read.demographics')));
    const current = [...items].reverse().find(item => pathname === item.to || pathname.startsWith(item.to + '/'));
    const role = roleNames[userRole] ?? ['Demo user', 'مستخدم تجريبي'];

    useEffect(() => {
        if (previous.current === pathname) return;
        previous.current = pathname;
        if (drawer.current) drawer.current.open = false;
        main.current?.focus({ preventScroll: true });
        window.scrollTo(0, 0);
    }, [pathname]);

    const links = items.map(({ to, en, ar, icon: Icon }) =>
        <NavLink key={to} end={to === '/dashboard'} to={to}><Icon fontSize="small" aria-hidden="true" />{t(en, ar)}</NavLink>);
    const signOut = () => {
        setLogoutOpen(false);
        dispatch(logout());
        navigate('/signin');
    };

    return <div className="sk-workspace">
        <a className="sk-skip" href="#workspace-main">{t('Skip to content', 'انتقل إلى المحتوى')}</a>
        <aside className="sk-sidebar no-print">
            <Brand />
            <p className="sk-sidebar-label">{t('WORKSPACE', 'مساحة العمل')}</p>
            <nav aria-label={t('Workspace navigation', 'التنقّل في مساحة العمل')}>{links}</nav>
            <button type="button" className="sk-side-action" onClick={() => setReportOpen(true)}>{t('Report a demo issue', 'أبلغ عن مشكلة في النسخة التجريبية')}</button>
        </aside>
        <div className="sk-desk">
            <header className="sk-topbar no-print">
                <div className="sk-topbar-line">
                    <span className="sk-desktop-location">{t('Workspace', 'مساحة العمل')} <span aria-hidden="true">/</span> <strong>{current ? t(current.en, current.ar) : t('Overview', 'نظرة عامة')}</strong></span>
                    <div className="sk-mobile-brand"><Brand compact /></div>
                    <div className="sk-top-actions">
                        <span className="sk-session-role" title={user?.fullName || undefined}>{t(...role)}</span>
                        <LanguageSwitch />
                        <Button size="small" color="inherit" onClick={() => setLogoutOpen(true)}>{t('Exit demo', 'إنهاء التجربة')}</Button>
                    </div>
                </div>
                <details className="sk-mobile-nav" ref={drawer}>
                    <summary>{t('Workspace menu', 'قائمة مساحة العمل')}</summary>
                    <nav aria-label={t('Workspace navigation', 'التنقّل في مساحة العمل')}>{links}</nav>
                    <button type="button" className="sk-side-action" onClick={() => setReportOpen(true)}>{t('Report a demo issue', 'أبلغ عن مشكلة في النسخة التجريبية')}</button>
                </details>
            </header>
            <main className="sk-desk-content" id="workspace-main" tabIndex={-1} ref={main}>
                <p className="sk-demo-banner no-print" role="note"><strong>{t('Demo only', 'نسخة تجريبية فقط')}</strong><span>{t('Use fictional data only. Do not enter real patient information.', 'استخدم بيانات افتراضية فقط. لا تُدخل معلومات مرضى حقيقية.')}</span></p>
                <WorkspaceDates><Outlet /></WorkspaceDates>
            </main>
        </div>
        <ConfirmModal open={logoutOpen} title={t('Exit the demo?', 'هل تريد إنهاء التجربة؟')} message={t('You will return to the demo role picker.', 'ستعود إلى شاشة اختيار الدور التجريبي.')} onConfirm={signOut} onCancel={() => setLogoutOpen(false)} confirmText={t('Exit demo', 'إنهاء التجربة')} />
        <ReportIssueModal open={reportOpen} onClose={() => setReportOpen(false)} />
    </div>;
}
