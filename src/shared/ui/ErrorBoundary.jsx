import { Component } from 'react';
import { Typography, Button, Container, Paper } from '@mui/material';
import ErrorOutline from '@mui/icons-material/ErrorOutlined';
import { LocaleContext } from '../i18n/locale-context';

export class ErrorBoundary extends Component {
    static contextType = LocaleContext;
    state = { failed: false };

    static getDerivedStateFromError() {
        return { failed: true };
    }

    render() {
        if (!this.state.failed) return this.props.children;
        const t = this.context?.t || ((english) => english);
        if (this.props.inline) {
            return <Paper sx={{ p: 2 }} role="alert">
                <Typography color="error">{this.props.label || t('This section could not load.', 'تعذّر تحميل هذا القسم.')}</Typography>
                <Button onClick={() => this.setState({ failed: false })}>{t('Try again', 'حاول مرة أخرى')}</Button>
            </Paper>;
        }
        return <Container component="main" maxWidth="sm" sx={{ mt: 8 }}>
            <Paper sx={{ p: 4, textAlign: 'center' }} role="alert">
                <ErrorOutline color="error" aria-hidden="true" />
                <Typography variant="h5" component="h1">{t('The workspace could not load.', 'تعذّر تحميل مساحة العمل.')}</Typography>
                <Typography sx={{ my: 2 }}>{t('Reload the page to try again.', 'أعد تحميل الصفحة للمحاولة مرة أخرى.')}</Typography>
                <Button variant="contained" onClick={() => window.location.reload()}>{t('Reload', 'إعادة التحميل')}</Button>
            </Paper>
        </Container>;
    }
}
