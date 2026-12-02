import React, { useEffect, useMemo } from 'react';
import PropTypes from 'prop-types';
import { Provider as ReduxProvider, useDispatch } from 'react-redux';
import { QueryClientProvider } from '@tanstack/react-query';
import { CacheProvider } from '@emotion/react';
import createCache from '@emotion/cache';
import { prefixer } from 'stylis';
import rtlPlugin from '@mui/stylis-plugin-rtl';

import { useLocale } from '../../shared/i18n';
import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import { HelmetProvider } from 'react-helmet-async';
import { ThemeProvider as StyledThemeProvider, StyleSheetManager } from 'styled-components';

import { store } from '../store';
import { queryClient } from '../../shared/lib/queryClient';
import { createAppTheme } from '../../shared/theme/theme';
import { GlobalStyles } from '../../shared/theme/GlobalStyles';
import { initializeAuth } from '../../features/auth/store/authSlice';
import { GlobalSnackbar } from '../../shared/ui/GlobalSnackbar';


const AuthInitializer = ({ children }) => {
    const dispatch = useDispatch();
    useEffect(() => { dispatch(initializeAuth()); }, [dispatch]);
    return children;
};

const rtlCache = createCache({ key: 'sk-rtl', stylisPlugins: [prefixer, rtlPlugin] });
const ltrCache = createCache({ key: 'sk-ltr' });
const mirrorStyles = [rtlPlugin];
const normalStyles = [];

const ThemedApp = ({ children }) => {
    const { direction, isRTL } = useLocale();
    const dynamicTheme = useMemo(() => createAppTheme('light', direction), [direction]);
    return (
        <CacheProvider value={isRTL ? rtlCache : ltrCache}>
        <ThemeProvider theme={dynamicTheme}>
            <StyleSheetManager stylisPlugins={isRTL ? mirrorStyles : normalStyles}>
            <StyledThemeProvider theme={dynamicTheme}>
                    <CssBaseline />
                    <GlobalStyles />
                    {children}
                    <GlobalSnackbar />
            </StyledThemeProvider>
            </StyleSheetManager>
        </ThemeProvider>
        </CacheProvider>
    );
};

export const AppProviders = ({ children }) => {
    return (
        <HelmetProvider>
            <ReduxProvider store={store}>
                <AuthInitializer>
                    <QueryClientProvider client={queryClient}>
                        <ThemedApp>
                            {children}
                        </ThemedApp>
                    </QueryClientProvider>
                </AuthInitializer>
            </ReduxProvider>
        </HelmetProvider>
    );
};

AppProviders.propTypes = {
    children: PropTypes.node,
};
