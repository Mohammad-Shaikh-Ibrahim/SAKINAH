import { isValid, parseISO } from 'date-fns';

const statusLabels = {
    scheduled: ['Scheduled', 'مجدول'],
    completed: ['Completed', 'مكتمل'],
    cancelled: ['Cancelled', 'ملغى'],
    'no-show': ['No-show', 'لم يحضر'],
    rescheduled: ['Rescheduled', 'أُعيدت جدولته'],
};

const typeLabels = {
    consultation: ['Consultation', 'استشارة'],
    'follow-up': ['Follow-up', 'متابعة'],
    emergency: ['Emergency', 'طارئ'],
    procedure: ['Procedure', 'إجراء'],
};

const prayerLabels = {
    Fajr: ['Fajr', 'الفجر'],
    Dhuhr: ['Dhuhr', 'الظهر'],
    Asr: ['Asr', 'العصر'],
    Maghrib: ['Maghrib', 'المغرب'],
    Isha: ['Isha', 'العشاء'],
};

export const appointmentStatus = (t, value) => Object.hasOwn(statusLabels, value) ? t(...statusLabels[value]) : value || '—';
export const appointmentType = (t, value) => Object.hasOwn(typeLabels, value) ? t(...typeLabels[value]) : value || '—';
export const prayerName = (t, value) => Object.hasOwn(prayerLabels, value) ? t(...prayerLabels[value]) : value;

export function appointmentDate(locale, value, options = { dateStyle: 'medium' }) {
    if (!value) return '—';
    const date = typeof value === 'string' ? parseISO(value) : value;
    return isValid(date) ? new Intl.DateTimeFormat(locale, options).format(date) : '—';
}

export function appointmentTime(locale, value) {
    if (!/^\d{2}:\d{2}$/.test(value || '')) return '—';
    return appointmentDate(locale, '2000-01-01T' + value, { hour: 'numeric', minute: 'numeric' });
}
