const APPOINTMENT_STATUS = {
    scheduled: ['Scheduled', 'مجدول'], completed: ['Completed', 'مكتمل'],
    cancelled: ['Cancelled', 'ملغى'], canceled: ['Canceled', 'ملغى'],
    checked_in: ['Checked in', 'تم تسجيل الوصول'], confirmed: ['Confirmed', 'مؤكد'],
    in_progress: ['In progress', 'قيد التنفيذ'], no_show: ['No-show', 'لم يحضر'],
    waitlisted: ['Waitlisted', 'في قائمة الانتظار'],
};

export function appointmentStatus(status, t) {
    return APPOINTMENT_STATUS[status] ? t(...APPOINTMENT_STATUS[status]) : (status || '—');
}

const DATE_PRESET = {
    Today: ['Today', 'اليوم'],
    '7 days': ['7 days', '٧ أيام'],
    '30 days': ['30 days', '٣٠ يومًا'],
    '90 days': ['90 days', '٩٠ يومًا'],
};

export function datePreset(preset, t) {
    return DATE_PRESET[preset] ? t(...DATE_PRESET[preset]) : preset;
}

export const displayDate = (date, locale, options = { dateStyle: 'medium' }) =>
    new Intl.DateTimeFormat(locale, options).format(date);

export function appointmentType(type, t) {
    const types = {
        consultation: ['Consultation', 'استشارة'],
        'follow-up': ['Follow-up', 'متابعة'],
        procedure: ['Procedure', 'إجراء'],
        emergency: ['Emergency', 'طارئ'],
    };
    return types[type] ? t(...types[type]) : (type || '—');
}
