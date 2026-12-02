import { Helmet } from 'react-helmet-async';
import { useLocale } from '@/shared/i18n';
import React, { useState } from 'react';
import {
    Box,
    Typography,
    Paper,
    Button,
    TextField,
    InputAdornment,
    Alert,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import UploadIcon from '@mui/icons-material/Upload';
import { Link as RouterLink } from 'react-router-dom';
import { usePatients, useDeletePatient } from '../api/usePatients';
import { PatientsTable } from '../components/PatientsTable';
import { PatientBulkImportDialog } from '../components/PatientBulkImportDialog';
import { useSelector, useDispatch } from 'react-redux';
import { selectCurrentUser } from '../../auth/store/authSlice';
import { showToast } from '../../../shared/ui/uiSlice';
import PermissionGuard from '../../users/components/PermissionGuard';
import { usePermissions } from '../../users/hooks/usePermissions';
import { useDebounce } from '../../../shared/hooks/useDebounce';
import { ConfirmModal } from '../../../shared/ui/ConfirmModal';

export const PatientsListPage = () => {
    const { t } = useLocale();
    const dispatch = useDispatch();
    const user = useSelector(selectCurrentUser);
    const { hasPermission } = usePermissions();
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [importOpen, setImportOpen] = useState(false);
    const limit = 10;

    const debouncedSearch = useDebounce(search, 350);

    const { data, isLoading, isError } = usePatients({
        search: debouncedSearch,
        page,
        limit,
        sort: 'desc',
    });

    const deleteMutation = useDeletePatient();

    const handleSearchChange = (e) => {
        setSearch(e.target.value);
        setPage(1);
    };

    const handlePageChange = (_, newPage) => setPage(newPage);

    const handleDeleteRequest = (patient) => setDeleteTarget(patient);

    const handleDeleteConfirm = () => {
        if (!deleteTarget) return;
        const name = `${deleteTarget.firstName} ${deleteTarget.lastName}`;
        deleteMutation.mutate(deleteTarget.id, {
            onSuccess: () => dispatch(showToast({ message: t(`${name} was deleted.`, `تم حذف ${name}.`), severity: 'success' })),
            onError: () => dispatch(showToast({ message: t("Failed to delete patient.", "تعذّر حذف المريض."), severity: 'error' })),
            onSettled: () => setDeleteTarget(null),
        });
    };

    const handleDeleteCancel = () => setDeleteTarget(null);

    return (
        <>
            <Helmet>
                <title>{t("Patients | SAKINAH", "المرضى | سكينة")}</title>
            </Helmet>

            <Alert severity="info" sx={{ mb: 3, borderRadius: 2, bgcolor: 'rgba(45, 149, 150, 0.05)', color: 'primary.main', border: '1px solid', borderColor: 'primary.light' }}>
                {user?.fullName && <><bdi>{user.fullName}</bdi>{t(", welcome back. ", "، أهلًا بعودتك. ")}</>}{t("Demo workspace. Use fictional patient data only.", "مساحة عمل تجريبية. استخدم بيانات مرضى وهمية فقط.")}
            </Alert>

            <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                <Typography variant="h4" component="h1" fontWeight="bold" color="text.primary">
                    {t("Patients", "المرضى")}
                </Typography>
                <PermissionGuard permission="patients.create">
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        <Button
                            variant="outlined"
                            startIcon={<UploadIcon />}
                            onClick={() => setImportOpen(true)}
                            sx={{ height: 48 }}
                        >
                            {t("Import CSV", "استيراد CSV")}
                        </Button>
                        <Button
                            variant="contained"
                            color="primary"
                            startIcon={<AddIcon />}
                            component={RouterLink}
                            to="/dashboard/patients/new"
                            sx={{ height: 48, px: 3 }}
                        >
                            {t("Add Patient", "إضافة مريض")}
                        </Button>
                    </Box>
                </PermissionGuard>
            </Box>

            <Paper sx={{ p: 2, mb: 3 }}>
                <TextField
                    fullWidth
                    variant="outlined"
                    placeholder={t("Search by name or phone...", "ابحث بالاسم أو رقم الهاتف…")}
                    value={search}
                    onChange={handleSearchChange}
                    slotProps={{ htmlInput: { "aria-label": t("Search patients", "البحث عن المرضى") }, input: {
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon color="action" />
                            </InputAdornment>
                        ),
                    } }}
                    size="small"
                />
            </Paper>

            {isError && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {t("Failed to load patients", "تعذّر تحميل المرضى")}
                </Alert>
            )}

            <PatientsTable
                patients={data?.data || []}
                loading={isLoading}
                total={data?.total || 0}
                page={page}
                limit={limit}
                onPageChange={handlePageChange}
                canEdit={hasPermission('patients.update')}
                onDelete={hasPermission('patients.delete') ? handleDeleteRequest : undefined}
            />

            <ConfirmModal
                open={Boolean(deleteTarget)}
                title={t("Delete Patient", "حذف المريض")}
                message={t(`Delete ${deleteTarget?.firstName ?? ""} ${deleteTarget?.lastName ?? ""}? This also removes linked prescriptions and cannot be undone.`, `حذف ${deleteTarget?.firstName ?? ""} ${deleteTarget?.lastName ?? ""}؟ ستُحذف أيضًا الوصفات المرتبطة به، ولا يمكن التراجع.`)}
                confirmText={deleteMutation.isPending ? t("Deleting…", "جارٍ الحذف…") : t("Delete", "حذف")}
                severity="error"
                onConfirm={handleDeleteConfirm}
                onCancel={handleDeleteCancel}
            />

            <PatientBulkImportDialog open={importOpen} onClose={() => setImportOpen(false)} />
        </>
    );
};
