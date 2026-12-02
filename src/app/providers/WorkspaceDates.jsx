import { arSA, enUS } from 'date-fns/locale';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { useLocale } from '@/shared/i18n';

const arabicPickerText = {
    cancelButtonLabel: 'إلغاء', clearButtonLabel: 'مسح', okButtonLabel: 'موافق', todayButtonLabel: 'اليوم',
    datePickerToolbarTitle: 'اختر التاريخ', timePickerToolbarTitle: 'اختر الوقت',
    dateTimePickerToolbarTitle: 'اختر التاريخ والوقت',
    previousMonth: 'الشهر السابق', nextMonth: 'الشهر التالي',
    calendarViewSwitchingButtonAriaLabel: (view) => view === 'year' ? 'انتقل إلى عرض الأيام' : 'انتقل إلى عرض السنوات',
    openDatePickerDialogue: () => 'افتح التقويم', openTimePickerDialogue: () => 'افتح منتقي الوقت',
    hours: 'الساعات', minutes: 'الدقائق', seconds: 'الثواني',
    fieldYearPlaceholder: () => 'سنة', fieldMonthPlaceholder: () => 'شهر', fieldDayPlaceholder: () => 'يوم',
};

export function WorkspaceDates({ children }) {
    const { isRTL } = useLocale();
    return <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={isRTL ? arSA : enUS} localeText={isRTL ? arabicPickerText : undefined}>
        {children}
    </LocalizationProvider>;
}
