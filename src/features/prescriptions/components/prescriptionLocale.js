import { isValid, parseISO } from 'date-fns';

const values = {
    active: ['Active', 'نشطة'],
    discontinued: ['Discontinued', 'موقوفة'],
    expired: ['Expired', 'منتهية'],
    completed: ['Completed', 'مكتملة'],
    draft: ['Draft', 'مسوّدة'],
    cancelled: ['Cancelled', 'ملغاة'],
    pending: ['Pending', 'قيد الانتظار'],
    approved: ['Approved', 'تمت الموافقة'],
    denied: ['Denied', 'مرفوض'],
    tablet: ['Tablet', 'قرص'],
    capsule: ['Capsule', 'كبسولة'],
    syrup: ['Syrup', 'شراب'],
    injection: ['Injection', 'حقنة'],
    cream: ['Cream', 'كريم'],
    inhaler: ['Inhaler', 'بخّاخ'],
    drops: ['Drops', 'قطرات'],
    other: ['Other', 'أخرى'],
    oral: ['Oral', 'عن طريق الفم'],
    topical: ['Topical', 'موضعي'],
    intravenous: ['Intravenous', 'وريدي'],
    intramuscular: ['Intramuscular', 'عضلي'],
    subcutaneous: ['Subcutaneous', 'تحت الجلد'],
    inhalation: ['Inhalation', 'استنشاق'],
    opthalmic: ['Ophthalmic', 'عيني'],
    ophthalmic: ['Ophthalmic', 'عيني'],
    otic: ['Otic', 'أذني'],
    'Once daily': ['Once daily', 'مرة يوميًا'],
    'Twice daily': ['Twice daily', 'مرتين يوميًا'],
    'Three times daily': ['Three times daily', 'ثلاث مرات يوميًا'],
    'Four times daily': ['Four times daily', 'أربع مرات يوميًا'],
    'Every 4 hours': ['Every 4 hours', 'كل ٤ ساعات'],
    'Every 6 hours': ['Every 6 hours', 'كل ٦ ساعات'],
    'Every 8 hours': ['Every 8 hours', 'كل ٨ ساعات'],
    'at bedtime': ['At bedtime', 'عند النوم'],
    'as needed': ['As needed', 'عند الحاجة'],
    Custom: ['Custom', 'مخصص'],
};

export function prescriptionValue(t, value) {
    return value && Object.hasOwn(values, value) ? t(...values[value]) : value || '—';
}

export function prescriptionDate(locale, value, options = { dateStyle: 'medium' }) {
    if (!value) return '—';
    const date = typeof value === 'string' ? parseISO(value) : value;
    return isValid(date) ? new Intl.DateTimeFormat(locale, options).format(date) : '—';
}
