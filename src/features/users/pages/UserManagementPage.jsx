import { useLocale } from '@/shared/i18n';
import React, { useState } from 'react';
import {
    Box,
    Container,
    Typography,
    Button,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TablePagination,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    IconButton,
    Tooltip,
    Stack,
    Avatar,
    Alert,
    CircularProgress,
    Chip,
} from '@mui/material';
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    Block as BlockIcon,
    CheckCircle as CheckCircleIcon,
    Search as SearchIcon,
    Refresh as RefreshIcon,
    LockReset as LockResetIcon,
} from '@mui/icons-material';
import { formatAuditDate, paginationLabels, roleName } from '../model/displayLabels';
import styled from 'styled-components';
import {
    useUsers,
    useDeleteUser,
    useDeactivateUser,
    useActivateUser,
    useAdminResetPassword,
} from '../hooks/useUsers';
import RoleBadge, { StatusBadge } from '../components/RoleBadge';
import UserFormModal from '../components/UserFormModal';
import { ConfirmModal } from '../../../shared/ui/ConfirmModal';
import { ROLE_OPTIONS } from '../model/roles';
import { useDispatch } from 'react-redux';
import { showToast } from '../../../shared/ui/uiSlice';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    InputAdornment,
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';

const PageHeader = styled(Box)`
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;
    flex-wrap: wrap;
    gap: 16px;
`;

const FiltersBox = styled(Box)`
    display: flex;
    gap: 16px;
    align-items: center;
    flex-wrap: wrap;
    margin-bottom: 16px;
`;

const UserManagementPage = () => {
    const { t, locale } = useLocale();
    const dispatch = useDispatch();
    // State
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [formOpen, setFormOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [confirmAction, setConfirmAction] = useState(null);
    const [resetTarget, setResetTarget] = useState(null);
    const [newPassword, setNewPassword] = useState('');
    const [showPwd, setShowPwd] = useState(false);

    // Queries and mutations
    const {
        data: usersData,
        isLoading,
        error,
        refetch,
    } = useUsers({
        page: page + 1,
        limit: rowsPerPage,
        search,
        role: roleFilter || undefined,
        isActive:
            statusFilter === '' ? undefined : statusFilter === 'active',
    });

    const deleteUser = useDeleteUser();
    const deactivateUser = useDeactivateUser();
    const activateUser = useActivateUser();
    const resetPassword = useAdminResetPassword();

    // Handlers
    const handlePageChange = (event, newPage) => {
        setPage(newPage);
    };

    const handleRowsPerPageChange = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const handleSearchChange = (event) => {
        setSearch(event.target.value);
        setPage(0);
    };

    const handleOpenForm = (user = null) => {
        setSelectedUser(user);
        setFormOpen(true);
    };

    const handleCloseForm = () => {
        setSelectedUser(null);
        setFormOpen(false);
    };

    const handleFormSuccess = () => {
        refetch();
    };

    const handleConfirmAction = async () => {
        if (!confirmAction) return;

        try {
            switch (confirmAction.type) {
                case 'delete':
                    await deleteUser.mutateAsync(confirmAction.userId);
                    break;
                case 'deactivate':
                    await deactivateUser.mutateAsync(confirmAction.userId);
                    break;
                case 'activate':
                    await activateUser.mutateAsync(confirmAction.userId);
                    break;
            }
            refetch();
        } catch (error) {
            console.error('Action error:', error);
        }
        setConfirmAction(null);
    };

    const handleResetPassword = async () => {
        if (!newPassword || newPassword.length < 6) {
            dispatch(showToast({ message: t("Password must be at least 6 characters", "يجب ألّا تقل كلمة المرور عن ٦ أحرف"), severity: 'warning' }));
            return;
        }
        try {
            await resetPassword.mutateAsync({ userId: resetTarget.id, newPassword });
            dispatch(showToast({ message: t(`Sample password reset for ${resetTarget.fullName}.`, `تمت إعادة تعيين كلمة المرور التجريبية لـ ${resetTarget.fullName}.`), severity: 'success' }));
            setResetTarget(null);
            setNewPassword('');
        } catch {
            dispatch(showToast({ message: t('Sample password reset failed', 'تعذّرت إعادة تعيين كلمة المرور التجريبية'), severity: 'error' }));
        }
    };

    const users = usersData?.data || [];
    const total = usersData?.total || 0;

    return (
        <Container maxWidth="xl">
            <PageHeader>
                <Box>
                    <Typography variant="h4" gutterBottom>
                        {t("User Management", "إدارة المستخدمين")}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        {t("Manage staff accounts and permissions", "إدارة حسابات الموظفين وصلاحياتهم")}
                    </Typography>
                </Box>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => handleOpenForm()}
                >
                    {t("Add User", "إضافة مستخدم")}
                </Button>
            </PageHeader>

            {/* Filters */}
            <Paper sx={{ p: 2, mb: 2 }}>
                <FiltersBox>
                    <TextField
                        size="small"
                        placeholder={t("Search by name or email...", "البحث بالاسم أو البريد الإلكتروني…")}
                        value={search}
                        onChange={handleSearchChange}
                        slotProps={{ input: {
                            startAdornment: (
                                <SearchIcon
                                    sx={{ mr: 1, color: 'text.secondary' }}
                                />
                            ),
                        } }}
                        sx={{ minWidth: 250 }}
                    />

                    <FormControl size="small" sx={{ minWidth: 150 }}>
                        <InputLabel>{t("Role", "الدور")}</InputLabel>
                        <Select
                            value={roleFilter}
                            onChange={(e) => {
                                setRoleFilter(e.target.value);
                                setPage(0);
                            }}
                            label={t("Role", "الدور")}
                        >
                            <MenuItem value="">{t("All Roles", "جميع الأدوار")}</MenuItem>
                            {ROLE_OPTIONS.map((option) => (
                                <MenuItem key={option.value} value={option.value}>
                                    {roleName(option.value, t)}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    <FormControl size="small" sx={{ minWidth: 150 }}>
                        <InputLabel>{t("Status", "الحالة")}</InputLabel>
                        <Select
                            value={statusFilter}
                            onChange={(e) => {
                                setStatusFilter(e.target.value);
                                setPage(0);
                            }}
                            label={t("Status", "الحالة")}
                        >
                            <MenuItem value="">{t("All Status", "جميع الحالات")}</MenuItem>
                            <MenuItem value="active">{t("Active", "نشط")}</MenuItem>
                            <MenuItem value="inactive">{t("Inactive", "غير نشط")}</MenuItem>
                        </Select>
                    </FormControl>

                    <Tooltip title={t("Refresh", "تحديث")}>
                        <IconButton onClick={() => refetch()}>
                            <RefreshIcon />
                        </IconButton>
                    </Tooltip>
                </FiltersBox>
            </Paper>

            {/* Error display */}
            {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error.message || t("Failed to load users", "تعذّر تحميل المستخدمين")}
                </Alert>
            )}

            {/* Users Table */}
            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>{t("User", "المستخدم")}</TableCell>
                            <TableCell>{t("Email", "البريد الإلكتروني")}</TableCell>
                            <TableCell>{t("Role", "الدور")}</TableCell>
                            <TableCell>{t("Status", "الحالة")}</TableCell>
                            <TableCell>{t("Last Login", "آخر تسجيل دخول")}</TableCell>
                            <TableCell align="right">{t("Actions", "الإجراءات")}</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={6} align="center">
                                    <CircularProgress size={40} />
                                </TableCell>
                            </TableRow>
                        ) : users.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} align="center">
                                    <Typography color="text.secondary">
                                        {t("No users found", "لم يُعثر على مستخدمين")}
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            users.map((user) => (
                                <TableRow key={user.id} hover>
                                    <TableCell>
                                        <Stack
                                            direction="row"
                                            sx={{ alignItems: "center" }}
                                            spacing={2}
                                        >
                                            <Avatar
                                                src={user.profile?.avatar}
                                                alt={user.fullName}
                                                sx={{
                                                    width: 40,
                                                    height: 40,
                                                    bgcolor: 'primary.main',
                                                }}
                                            >
                                                {user.fullName?.charAt(0)}
                                            </Avatar>
                                            <Box>
                                                <Typography variant="body2">
                                                    {user.fullName}
                                                </Typography>
                                                {user.profile?.title && (
                                                    <Typography
                                                        variant="caption"
                                                        color="text.secondary"
                                                    >
                                                        {user.profile.title}
                                                        {user.profile
                                                            .specialization &&
                                                            ` - ${user.profile.specialization}`}
                                                    </Typography>
                                                )}
                                            </Box>
                                        </Stack>
                                    </TableCell>
                                    <TableCell>{user.email}</TableCell>
                                    <TableCell>
                                        <RoleBadge
                                            role={user.role}
                                            size="small"
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <StatusBadge isActive={user.isActive} />
                                    </TableCell>
                                    <TableCell>
                                        {user.lastLogin
                                            ? formatAuditDate(user.lastLogin, locale, { dateStyle: 'medium', timeStyle: 'short' })
                                            : t("Never", "أبدًا")}
                                    </TableCell>
                                    <TableCell align="right">
                                        <Stack
                                            direction="row"
                                            spacing={1}
                                            sx={{ justifyContent: "flex-end" }}
                                        >
                                            <Tooltip title={t("Edit", "تعديل")}>
                                                <IconButton
                                                    size="small"
                                                    onClick={() => handleOpenForm(user)}
                                                >
                                                    <EditIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>

                                            <Tooltip title={t("Reset Password", "إعادة تعيين كلمة المرور")}>
                                                <IconButton
                                                    size="small"
                                                    color="info"
                                                    aria-label={t("reset password", "إعادة تعيين كلمة المرور")}
                                                    onClick={() => { setResetTarget(user); setNewPassword(''); }}
                                                >
                                                    <LockResetIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>

                                            {user.isActive ? (
                                                <Tooltip title={t("Deactivate", "تعطيل")}>
                                                    <IconButton
                                                        size="small"
                                                        color="warning"
                                                        onClick={() =>
                                                            setConfirmAction({
                                                                type: 'deactivate',
                                                                userId: user.id,
                                                                userName:
                                                                    user.fullName,
                                                            })
                                                        }
                                                    >
                                                        <BlockIcon fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                            ) : (
                                                <Tooltip title={t("Activate", "تفعيل")}>
                                                    <IconButton
                                                        size="small"
                                                        color="success"
                                                        onClick={() =>
                                                            setConfirmAction({
                                                                type: 'activate',
                                                                userId: user.id,
                                                                userName:
                                                                    user.fullName,
                                                            })
                                                        }
                                                    >
                                                        <CheckCircleIcon fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                            )}

                                            <Tooltip title={t("Delete", "حذف")}>
                                                <IconButton
                                                    size="small"
                                                    color="error"
                                                    onClick={() =>
                                                        setConfirmAction({
                                                            type: 'delete',
                                                            userId: user.id,
                                                            userName:
                                                                user.fullName,
                                                        })
                                                    }
                                                >
                                                    <DeleteIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                        </Stack>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>

                <TablePagination
                            {...paginationLabels(t, locale)}
                    component="div"
                    count={total}
                    page={page}
                    onPageChange={handlePageChange}
                    rowsPerPage={rowsPerPage}
                    onRowsPerPageChange={handleRowsPerPageChange}
                    rowsPerPageOptions={[5, 10, 25, 50]}
                />
            </TableContainer>

            {/* User Form Modal */}
            <UserFormModal
                open={formOpen}
                onClose={handleCloseForm}
                user={selectedUser}
                onSuccess={handleFormSuccess}
            />

            {/* Reset Password Dialog */}
            <Dialog open={!!resetTarget} onClose={() => setResetTarget(null)} maxWidth="xs" fullWidth>
                <DialogTitle sx={{ fontWeight: "bold" }} >{t("Reset Password", "إعادة تعيين كلمة المرور")}</DialogTitle>
                <DialogContent>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        {t("Set a new temporary password for", "تعيين كلمة مرور مؤقتة لـ")} <strong>{resetTarget?.fullName}</strong>{t(". Use a fictional password only.", ". استخدم كلمة مرور وهمية فقط.")}
                    </Typography>
                    <TextField
                        autoFocus
                        fullWidth
                        label={t("New Password", "كلمة المرور الجديدة")}
                        type={showPwd ? 'text' : 'password'}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        slotProps={{ input: {
                            endAdornment: (
                                <InputAdornment position="end">
                                    <IconButton aria-label={showPwd ? t("Hide sample password", "إخفاء كلمة المرور التجريبية") : t("Show sample password", "إظهار كلمة المرور التجريبية")} size="small" onClick={() => setShowPwd(p => !p)}>
                                        {showPwd ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                                    </IconButton>
                                </InputAdornment>
                            )
                        } }}
                        helperText={t("Minimum 6 characters", "٦ أحرف على الأقل")}
                    />
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button onClick={() => setResetTarget(null)} color="inherit">{t("Cancel", "إلغاء")}</Button>
                    <Button
                        variant="contained"
                        onClick={handleResetPassword}
                        disabled={resetPassword.isPending || newPassword.length < 6}
                    >
                        {t("Reset Password", "إعادة تعيين كلمة المرور")}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Confirm Action Modal */}
            <ConfirmModal
                open={!!confirmAction}
                onCancel={() => setConfirmAction(null)}
                onConfirm={handleConfirmAction}
                title={
                    confirmAction?.type === 'delete'
                        ? t("Delete User", "حذف المستخدم")
                        : confirmAction?.type === 'deactivate'
                        ? t("Deactivate User", "تعطيل المستخدم")
                        : t("Activate User", "تفعيل المستخدم")
                }
                message={
                    confirmAction?.type === 'delete'
                        ? t(`Delete “${confirmAction?.userName}”? This cannot be undone.`, `هل تريد حذف «${confirmAction?.userName}»؟ لا يمكن التراجع عن ذلك.`)
                        : confirmAction?.type === 'deactivate'
                        ? t(`Deactivate “${confirmAction?.userName}” in this browser?`, `هل تريد تعطيل «${confirmAction?.userName}» على هذا المتصفح؟`)
                        : t(`Activate “${confirmAction?.userName}” in this browser?`, `هل تريد تفعيل «${confirmAction?.userName}» على هذا المتصفح؟`)
                }
                confirmText={
                    confirmAction?.type === 'delete'
                        ? t("Delete", "حذف")
                        : confirmAction?.type === 'deactivate'
                        ? t("Deactivate", "تعطيل")
                        : t("Activate", "تفعيل")
                }
                severity={
                    confirmAction?.type === 'activate' ? 'success' : 'error'
                }
            />
        </Container>
    );
};

export default UserManagementPage;
