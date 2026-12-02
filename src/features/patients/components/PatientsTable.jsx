import { useLocale } from '@/shared/i18n';
import React, { memo } from 'react';
import PropTypes from 'prop-types';
import {
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    IconButton,
    Chip,
    Skeleton,
    Box,
    Typography,
    Pagination,
    Tooltip,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { Link as RouterLink } from 'react-router-dom';
import { patientDate, patientValue } from '../data/patientLocale';

const COLUMNS = [
    { id: 'name', label: 'Patient Name', ar: 'اسم المريض' },
    { id: 'gender', label: 'Gender', ar: 'الجنس' },
    { id: 'phone', label: 'Phone', ar: 'الهاتف' },
    { id: 'lastVisit', label: 'Last Visit', ar: 'آخر زيارة' },
    { id: 'actions', label: 'Actions', ar: 'الإجراءات' },
];

export const PatientsTable = memo(({ patients, loading, total, page, limit, onPageChange, onDelete, canEdit = false }) => {
    const { t, locale } = useLocale();
    if (loading) {
        return (
            <Box>
                {[...Array(5)].map((_, i) => (
                    <Skeleton key={i} variant="rectangular" height={60} sx={{ mb: 1, borderRadius: 1 }} />
                ))}
            </Box>
        );
    }

    if (!loading && (!patients || patients.length === 0)) {
        return (
            <Paper sx={{ p: 4, textAlign: 'center', color: 'text.secondary' }}>
                <Typography variant="h6">{t("No patients found", "لم يتم العثور على مرضى")}</Typography>
                <Typography variant="body2">{t("Try adjusting your search filters or add a new patient.", "جرّب تغيير عوامل التصفية أو أضف مريضًا جديدًا.")}</Typography>
            </Paper>
        );
    }

    return (
        <Paper sx={{ width: '100%', overflow: 'hidden', borderRadius: 2, border: '1px solid', borderColor: 'divider' }} elevation={0}>
            <TableContainer tabIndex={0} aria-label={t("Scrollable patient records", "سجلات المرضى القابلة للتمرير")}>
                <Table sx={{ minWidth: 620 }} stickyHeader aria-label={t("patients table", "جدول المرضى")}>
                    <TableHead>
                        <TableRow>
                            {COLUMNS.map((column) => (
                                <TableCell
                                    key={column.id}
                                    align={column.id === 'actions' ? 'center' : 'inherit'}
                                    sx={{
                                        fontWeight: 'bold',
                                        bgcolor: 'background.paper',
                                        borderBottom: '2px solid',
                                        borderColor: 'divider'
                                    }}
                                >
                                    {t(column.label, column.ar)}
                                </TableCell>
                            ))}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {patients.map((patient) => (
                            <TableRow hover key={patient.id}>
                                <TableCell>
                                    <Box>
                                        <Typography variant="subtitle2" fontWeight="600">
                                            {patient.firstName} {patient.lastName}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            {patient.age ? `${patient.age} ${t("years", "سنة")} | ` : ''} {t("DOB:", "تاريخ الميلاد:")} {patientDate(patient.dob, locale)}
                                        </Typography>
                                    </Box>
                                </TableCell>
                                <TableCell>
                                    <Chip
                                        label={patientValue(patient.gender, t)}
                                        size="small"
                                        color={patient.gender === 'male' ? 'info' : 'secondary'}
                                        variant="outlined"
                                        sx={{ textTransform: 'capitalize', fontWeight: 'medium' }}
                                    />
                                </TableCell>
                                <TableCell>
                                    <Typography variant="body2"><bdi>{patient.phone}</bdi></Typography>
                                </TableCell>
                                <TableCell>
                                    {patient.lastVisit
                                        ? <Typography variant="body2">{patientDate(patient.lastVisit, locale)}</Typography>
                                        : <Typography variant="caption" color="text.secondary">{t("Never visited", "لا توجد زيارات")}</Typography>}
                                </TableCell>
                                <TableCell align="center">
                                    <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
                                        <Tooltip title={t("View Details", "عرض التفاصيل")}>
                                            <IconButton
                                                size="small"
                                                color="primary"
                                                component={RouterLink}
                                                to={`/dashboard/patients/${patient.id}`}
                                                aria-label={t(`View ${patient.firstName} ${patient.lastName}`, `عرض ${patient.firstName} ${patient.lastName}`)}
                                                sx={{ bgcolor: 'primary.lighter' }}
                                            >
                                                <VisibilityIcon fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                        {canEdit && <Tooltip title={t("Edit", "تعديل")}>
                                            <IconButton
                                                size="small"
                                                color="info"
                                                component={RouterLink}
                                                to={`/dashboard/patients/${patient.id}/edit`}
                                                aria-label={t(`Edit ${patient.firstName} ${patient.lastName}`, `تعديل ${patient.firstName} ${patient.lastName}`)}
                                                sx={{ bgcolor: 'info.lighter' }}
                                            >
                                                <EditIcon fontSize="small" />
                                            </IconButton>
                                        </Tooltip>}
                                        {onDelete && (
                                            <Tooltip title={t("Delete Patient", "حذف المريض")}>
                                                <IconButton
                                                    size="small"
                                                    color="error"
                                                    aria-label={t(`Delete ${patient.firstName} ${patient.lastName}`, `حذف ${patient.firstName} ${patient.lastName}`)}
                                                    onClick={() => onDelete(patient)}
                                                    sx={{ bgcolor: 'error.lighter' }}
                                                >
                                                    <DeleteIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                        )}
                                    </Box>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
            <Box sx={{ p: 2, display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid', borderColor: 'divider' }}>
                <Pagination
                    count={Math.ceil(total / limit)}
                    page={page}
                    onChange={onPageChange}
                    aria-label={t("Patients pagination", "صفحات قائمة المرضى")}
                    getItemAriaLabel={(type, number, selected) => {
                        if (type === 'page') return selected
                            ? t(`Current page ${number}`, `الصفحة الحالية ${number}`)
                            : t(`Go to page ${number}`, `الانتقال إلى الصفحة ${number}`);
                        return type === 'next' ? t('Next page', 'الصفحة التالية') : t('Previous page', 'الصفحة السابقة');
                    }}
                    color="primary"
                    shape="rounded"
                    size="small"
                />
            </Box>
        </Paper>
    );
});

PatientsTable.displayName = 'PatientsTable';

PatientsTable.propTypes = {
    patients: PropTypes.array,
    loading: PropTypes.bool,
    total: PropTypes.number,
    page: PropTypes.number,
    limit: PropTypes.number,
    onPageChange: PropTypes.func,
    onDelete: PropTypes.func,
    canEdit: PropTypes.bool,
};
