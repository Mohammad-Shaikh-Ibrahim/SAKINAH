import { createContext, useContext } from 'react';

export const LocaleContext = createContext(null);

export function useLocale() {
    const value = useContext(LocaleContext);
    if (value === null) throw new Error('LocaleProvider is missing');
    return value;
}
