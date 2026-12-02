const arabicValues = {
    male: 'ذكر', female: 'أنثى', other: 'أخرى',
    low: 'منخفض', medium: 'متوسط', high: 'مرتفع', critical: 'حرج',
};

export function patientValue(value, t) {
    if (!value) return t('Not recorded', 'غير مسجّل');
    const translated = arabicValues[String(value).toLowerCase()];
    return translated ? t(value, translated) : value;
}

// Dates from date inputs are calendar dates rather than UTC instants.
// The explicit UTC representation avoids a day offset in western time zones.
export function patientDate(value, locale, options = { dateStyle: 'medium' }) {
    if (!value) return '—';
    const calendarDate = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return new Intl.DateTimeFormat(locale, calendarDate ? { ...options, timeZone: 'UTC' } : options).format(date);
}
