import { useLocale } from '@/shared/i18n';
import PropTypes from 'prop-types';
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Divider, Typography } from '@mui/material';

// A static demo cannot verify a clinician, perform an examination, or issue
// a certificate. The preview is deliberately not an attestable document.
export const HajjLetterDialog = ({ open, onClose, letterType = 'hajj' }) => {
    const { t } = useLocale();
    const title = letterType === 'hajj'
        ? t('Hajj fitness letter preview', 'معاينة خطاب اللياقة للحج')
        : t('Umrah fitness letter preview', 'معاينة خطاب اللياقة للعمرة');

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth aria-labelledby="fitness-preview-title">
            <DialogTitle id="fitness-preview-title">{title}</DialogTitle>
            <DialogContent dividers>
                <Alert severity="info" sx={{ mb: 2 }}>
                    {t('Demo only. This preview is not a medical certificate and does not confirm fitness to travel.',
                       'للعرض التجريبي فقط. هذه المعاينة ليست شهادة طبية ولا تؤكد اللياقة للسفر.')}
                </Alert>
                <Box sx={{ p: { xs: 2, sm: 3 }, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                    <Typography variant="overline" color="primary.main">{t('Sakinah · Demo', 'سكينة · نسخة تجريبية')}</Typography>
                    <Typography variant="h6" component="h3" gutterBottom>{title}</Typography>
                    <Divider sx={{ my: 2 }} />
                    <Typography variant="body2" color="text.secondary">
                        {t('An authorized clinician must complete and issue any official document after an independent assessment.',
                           'يجب أن يُكمل ممارس صحي مخوّل أي مستند رسمي ويُصدره بعد تقييم مستقل.')}
                    </Typography>
                </Box>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>{t('Close', 'إغلاق')}</Button>
            </DialogActions>
        </Dialog>
    );
};

HajjLetterDialog.propTypes = {
    open: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
    letterType: PropTypes.oneOf(['hajj', 'umrah']),
};
