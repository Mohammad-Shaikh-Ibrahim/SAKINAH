const ROLE_NAMES = {
    admin: ['Administrator', 'مدير النظام'],
    doctor: ['Doctor', 'طبيب'],
    nurse: ['Nurse', 'ممرض'],
    receptionist: ['Receptionist', 'موظف استقبال'],
    pending: ['Pending', 'قيد الموافقة'],
};

const ACTION_NAMES = {
    create: ['Create', 'إنشاء'],
    read: ['Read', 'قراءة'],
    update: ['Update', 'تحديث'],
    delete: ['Delete', 'حذف'],
    login: ['Sign in', 'تسجيل الدخول'],
    logout: ['Sign out', 'تسجيل الخروج'],
    bug_report: ['Issue report', 'بلاغ عن مشكلة'],
    password_change: ['Password change', 'تغيير كلمة المرور'],
    change_password: ['Password change', 'تغيير كلمة المرور'],
    reset_password: ['Password reset', 'إعادة تعيين كلمة المرور'],
    activate: ['Activate', 'تفعيل'],
    deactivate: ['Deactivate', 'تعطيل'],
    grant_access: ['Grant access', 'منح الوصول'],
    revoke_access: ['Revoke access', 'إلغاء الوصول'],
};

const RESOURCE_NAMES = {
    users: ['Users', 'المستخدمون'], patients: ['Patients', 'المرضى'],
    appointments: ['Appointments', 'المواعيد'], prescriptions: ['Prescriptions', 'الوصفات الطبية'],
    patientAccess: ['Patient access', 'الوصول إلى المريض'], auth: ['Authentication', 'المصادقة'],
    system: ['System', 'النظام'], documents: ['Documents', 'المستندات'],
};

const label = (labels, value, t) => labels[value] ? t(...labels[value]) : (value || '—');

export const roleName = (role, t) => label(ROLE_NAMES, role, t);
export const actionName = (action, t) => label(ACTION_NAMES, action, t);
export const resourceName = (resource, t) => label(RESOURCE_NAMES, resource, t);

export const paginationLabels = (t, locale) => ({
    labelRowsPerPage: t('Rows per page:', 'الصفوف في الصفحة:'),
    labelDisplayedRows: ({ from, to, count }) => {
        const format = new Intl.NumberFormat(locale);
        const range = `${format.format(from)}–${format.format(to)}`;
        return count === -1 ? t(`${range} of more than ${format.format(to)}`, `${range} من أكثر من ${format.format(to)}`)
            : t(`${range} of ${format.format(count)}`, `${range} من ${format.format(count)}`);
    },
    getItemAriaLabel: (type) => {
        const names = {
            first: ['Go to first page', 'انتقال إلى الصفحة الأولى'],
            last: ['Go to last page', 'انتقال إلى الصفحة الأخيرة'],
            next: ['Go to next page', 'انتقال إلى الصفحة التالية'],
            previous: ['Go to previous page', 'انتقال إلى الصفحة السابقة'],
        };
        return t(...(names[type] ?? ['Pagination', 'التنقّل بين الصفحات']));
    },
});

export function roleDescription(role, fallback, t) {
    const descriptions = {
        admin: ['Demo administration and user management', 'إدارة النظام التجريبي والمستخدمين'],
        doctor: ['Clinical workflows for assigned sample patients', 'سير العمل السريري للمرضى التجريبيين المعيّنين'],
        nurse: ['Vitals and prescriptions for shared sample patients', 'العلامات الحيوية والوصفات للمرضى التجريبيين المشتركين'],
        receptionist: ['Scheduling and basic sample patient information', 'المواعيد والمعلومات الأساسية للمرضى التجريبيين'],
    };
    const text = descriptions[role];
    return text ? t(...text) : fallback;
}

export function auditDetail(details) {
    if (details == null) return '—';
    if (typeof details === 'object') return details.description || '—';
    return String(details);
}

export function formatAuditDate(value, locale, options) {
    const date = new Date(value);
    if (!value || Number.isNaN(date.getTime())) return '—';
    return new Intl.DateTimeFormat(locale, options).format(date);
}

const ACCESS_NAMES = {
    full: ['Full access', 'وصول كامل'], read: ['Read only', 'للقراءة فقط'],
    'read-only': ['Read only', 'للقراءة فقط'], read_only: ['Read only', 'للقراءة فقط'],
    limited: ['Limited', 'محدود'],
};
export const accessName = (level, t) => label(ACCESS_NAMES, level, t);
