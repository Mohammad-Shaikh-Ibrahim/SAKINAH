import React, { useId } from 'react';
import { useLocale } from '@/shared/i18n';
import PropTypes from 'prop-types';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    Button,
} from '@mui/material';

export const ConfirmModal = ({
    open,
    title,
    message,
    onConfirm,
    onCancel,
    confirmText,
    cancelText,
    severity = 'primary',
}) => {
    const { t } = useLocale();
    const titleId = useId();
    const descriptionId = useId();
    return (
        <Dialog
            open={open}
            onClose={onCancel}
            aria-labelledby={titleId}
            aria-describedby={descriptionId}
        >
            <DialogTitle id={titleId}>
                {title}
            </DialogTitle>
            <DialogContent>
                <DialogContentText id={descriptionId}>
                    {message}
                </DialogContentText>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
                <Button onClick={onCancel} color="inherit">
                    {cancelText ?? t('Cancel', 'إلغاء')}
                </Button>
                <Button
                    onClick={onConfirm}
                    color={severity}
                    variant="contained"
                    autoFocus
                    disableElevation
                >
                    {confirmText ?? t('Confirm', 'تأكيد')}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

ConfirmModal.propTypes = {
    open: PropTypes.bool.isRequired,
    title: PropTypes.string.isRequired,
    message: PropTypes.string.isRequired,
    onConfirm: PropTypes.func.isRequired,
    onCancel: PropTypes.func.isRequired,
    confirmText: PropTypes.string,
    cancelText: PropTypes.string,
    severity: PropTypes.oneOf(['primary', 'secondary', 'error', 'info', 'success', 'warning']),
};
