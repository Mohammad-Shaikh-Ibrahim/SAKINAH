const labels = {
    all: 'الكل',
    'lab-results': 'نتائج المختبر',
    imaging: 'التصوير الطبي (الأشعة السينية، الرنين، الأشعة المقطعية)',
    prescription: 'الوصفات الطبية',
    insurance: 'مستندات التأمين',
    consent: 'نماذج الموافقة',
    referral: 'خطابات الإحالة',
    other: 'مستندات أخرى',
};

export function documentCategory(category, t, fallback = '—') {
    if (!category) return fallback;
    return t(category.name, labels[category.id] ?? category.name);
}

export function documentDate(value, locale) {
    if (!value) return '—';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '—' : new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(date);
}
