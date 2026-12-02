import { useCallback, useEffect, useMemo, useState } from 'react';
import { LocaleContext } from './locale-context';

const preferenceKey = 'sakinah.locale';

function getInitialLocale() {
    try {
        const saved = localStorage.getItem(preferenceKey);
        if (saved === 'ar' || saved === 'en') return saved;
    } catch { /* Storage can be disabled in a browser profile. */ }
    return navigator.language?.toLowerCase().startsWith('ar') ? 'ar' : 'en';
}

export function LocaleProvider({ children }) {
    const [locale, setState] = useState(getInitialLocale);
    const isRTL = locale === 'ar';
    const t = useCallback((english, arabic) => isRTL ? (arabic ?? english) : english, [isRTL]);
    const setLocale = useCallback((next) => {
        if (next === 'ar' || next === 'en') setState(next);
    }, []);

    useEffect(() => {
        document.documentElement.lang = locale;
        document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
        try { localStorage.setItem(preferenceKey, locale); } catch { /* Work without persistence. */ }
    }, [locale, isRTL]);

    const value = useMemo(() => ({ locale, isRTL, direction: isRTL ? 'rtl' : 'ltr', t, setLocale }), [locale, isRTL, t, setLocale]);
    return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}
