import { useLocale } from '@/shared/i18n';
import React, { useState } from 'react';
import {
    Box,
    Container,
    Typography,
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
    Chip,
    Alert,
    CircularProgress,
    Switch,
    FormControlLabel,
} from '@mui/material';
import {
    Search as SearchIcon,
    Refresh as RefreshIcon,
    Download as DownloadIcon,
    Visibility as ViewIcon,
    CheckCircle as SuccessIcon,
    Error as ErrorIcon,
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { formatAuditDate, roleName, actionName, resourceName, auditDetail, paginationLabels } from '../model/displayLabels';
import styled from 'styled-components';
import { useAuditLogs, useExportAuditLogs } from '../hooks/useAuditLogs';
import AuditLogDetailsModal from '../components/AuditLogDetailsModal';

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

const actionColors = {
    create: 'success',
    read: 'info',
    update: 'warning',
    delete: 'error',
    login: 'primary',
};

const resourceOptions = [
    { value: '', label: 'All Resources' },
    { value: 'users', label: 'Users' },
    { value: 'patients', label: 'Patients' },
    { value: 'appointments', label: 'Appointments' },
    { value: 'prescriptions', label: 'Prescriptions' },
    { value: 'patientAccess', label: 'Patient Access' },
    { value: 'auth', label: 'Authentication' },
];

const actionOptions = [
    { value: '', label: 'All Actions' },
    { value: 'create', label: 'Create' },
    { value: 'read', label: 'Read' },
    { value: 'update', label: 'Update' },
    { value: 'delete', label: 'Delete' },
    { value: 'login', label: 'Login' },
    { value: 'bug_report', label: 'Issue report' },
];

const AuditLogsPage = () => {
    const { t, locale } = useLocale();
    // State
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [search, setSearch] = useState('');
    const [actionFilter, setActionFilter] = useState('');
    const [resourceFilter, setResourceFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [autoRefresh, setAutoRefresh] = useState(false);
    const [selectedLog, setSelectedLog] = useState(null);

    // Queries and mutations
    const {
        data: logsData,
        isLoading,
        error,
        refetch,
    } = useAuditLogs({
        page: page + 1,
        limit: rowsPerPage,
        search,
        action: actionFilter || undefined,
        resource: resourceFilter || undefined,
        isSuccess: statusFilter === '' ? undefined : statusFilter === 'success',
        startDate: startDate?.toISOString(),
        endDate: endDate?.toISOString(),
        autoRefresh,
    });

    const exportLogs = useExportAuditLogs();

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

    const handleExport = () => {
        if (logsData?.data) {
            exportLogs.mutate(logsData.data);
        }
    };

    const logs = logsData?.data || [];
    const total = logsData?.total || 0;

    return (
        <Container maxWidth="xl">
                <PageHeader>
                    <Box>
                        <Typography variant="h4" gutterBottom>
                            {t("Audit Logs", "سجلات التدقيق")}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            {t("View system activity and user actions", "عرض نشاط النظام وإجراءات المستخدمين")}
                        </Typography>
                    </Box>
                    <Stack direction="row" spacing={2} sx={{ alignItems: "center" }} >
                        <FormControlLabel
                            control={
                                <Switch
                                    checked={autoRefresh}
                                    onChange={(e) => setAutoRefresh(e.target.checked)}
                                />
                            }
                            label={t("Auto-refresh", "تحديث تلقائي")}
                        />
                        <Tooltip title={t("Export to CSV", "تصدير إلى CSV")}>
                            <IconButton onClick={handleExport} disabled={!logs.length}>
                                <DownloadIcon />
                            </IconButton>
                        </Tooltip>
                    </Stack>
                </PageHeader>

                {/* Filters */}
                <Paper sx={{ p: 2, mb: 2 }}>
                    <FiltersBox>
                        <TextField
                            size="small"
                            placeholder={t("Search logs...", "البحث في السجلات…")}
                            value={search}
                            onChange={handleSearchChange}
                            slotProps={{ input: {
                                startAdornment: (
                                    <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />
                                ),
                            } }}
                            sx={{ minWidth: 200 }}
                        />

                        <FormControl size="small" sx={{ minWidth: 130 }}>
                            <InputLabel>{t("Action", "الإجراء")}</InputLabel>
                            <Select
                                value={actionFilter}
                                onChange={(e) => {
                                    setActionFilter(e.target.value);
                                    setPage(0);
                                }}
                                label={t("Action", "الإجراء")}
                            >
                                {actionOptions.map((option) => (
                                    <MenuItem key={option.value} value={option.value}>
                                        {option.value ? actionName(option.value, t) : t('All actions', 'جميع الإجراءات')}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <FormControl size="small" sx={{ minWidth: 150 }}>
                            <InputLabel>{t("Resource", "المورد")}</InputLabel>
                            <Select
                                value={resourceFilter}
                                onChange={(e) => {
                                    setResourceFilter(e.target.value);
                                    setPage(0);
                                }}
                                label={t("Resource", "المورد")}
                            >
                                {resourceOptions.map((option) => (
                                    <MenuItem key={option.value} value={option.value}>
                                        {option.value ? resourceName(option.value, t) : t('All resources', 'جميع الموارد')}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <FormControl size="small" sx={{ minWidth: 120 }}>
                            <InputLabel>{t("Status", "الحالة")}</InputLabel>
                            <Select
                                value={statusFilter}
                                onChange={(e) => {
                                    setStatusFilter(e.target.value);
                                    setPage(0);
                                }}
                                label={t("Status", "الحالة")}
                            >
                                <MenuItem value="">{t("All", "الكل")}</MenuItem>
                                <MenuItem value="success">{t("Success", "نجح")}</MenuItem>
                                <MenuItem value="failed">{t("Failed", "فشل")}</MenuItem>
                            </Select>
                        </FormControl>

                        <DatePicker
                            label={t("Start Date", "تاريخ البداية")}
                            value={startDate}
                            onChange={(date) => {
                                setStartDate(date);
                                setPage(0);
                            }}
                            slotProps={{
                                textField: { size: 'small', sx: { width: 150 } },
                            }}
                        />

                        <DatePicker
                            label={t("End Date", "تاريخ النهاية")}
                            value={endDate}
                            onChange={(date) => {
                                setEndDate(date);
                                setPage(0);
                            }}
                            slotProps={{
                                textField: { size: 'small', sx: { width: 150 } },
                            }}
                        />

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
                        {error.message || t("Failed to load audit logs", "تعذّر تحميل سجلات التدقيق")}
                    </Alert>
                )}

                {/* Logs Table */}
                <TableContainer component={Paper}>
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell>{t("Timestamp", "الطابع الزمني")}</TableCell>
                                <TableCell>{t("User", "المستخدم")}</TableCell>
                                <TableCell>{t("Role", "الدور")}</TableCell>
                                <TableCell>{t("Action", "الإجراء")}</TableCell>
                                <TableCell>{t("Resource", "المورد")}</TableCell>
                                <TableCell>{t("Resource Name", "اسم المورد")}</TableCell>
                                <TableCell>{t("Details", "التفاصيل")}</TableCell>
                                <TableCell>{t("Status", "الحالة")}</TableCell>
                                <TableCell align="right">{t("View", "عرض")}</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={9} align="center">
                                        <CircularProgress size={40} />
                                    </TableCell>
                                </TableRow>
                            ) : logs.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={9} align="center">
                                        <Typography color="text.secondary">
                                            {t("No audit logs found", "لم يُعثر على سجلات تدقيق")}
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                logs.map((log) => (
                                    <TableRow
                                        key={log.id}
                                        hover
                                        sx={{
                                            bgcolor: log.isSuccess
                                                ? 'transparent'
                                                : 'error.light',
                                            '&:hover': {
                                                bgcolor: log.isSuccess
                                                    ? undefined
                                                    : 'error.light',
                                            },
                                        }}
                                    >
                                        <TableCell>
                                            <Typography variant="body2">
                                                {formatAuditDate(log.timestamp, locale, { dateStyle: 'medium' })}
                                            </Typography>
                                            <Typography
                                                variant="caption"
                                                color="text.secondary"
                                            >
                                                {formatAuditDate(log.timestamp, locale, { timeStyle: 'medium' })}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>{log.userName}</TableCell>
                                        <TableCell>
                                            <Chip
                                                label={roleName(log.userRole, t)}
                                                size="small"
                                                sx={{ textTransform: 'capitalize' }}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={actionName(log.action, t)}
                                                size="small"
                                                color={actionColors[log.action] || 'default'}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Typography
                                                variant="body2"
                                                sx={{ textTransform: 'capitalize' }}
                                            >
                                                {resourceName(log.resource, t)}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Typography
                                                variant="body2"
                                                sx={{
                                                    maxWidth: 150,
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap',
                                                }}
                                            >
                                                {log.resourceName}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Typography
                                                variant="body2"
                                                sx={{
                                                    maxWidth: 200,
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap',
                                                }}
                                            >
                                                {auditDetail(log.details)}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            {log.isSuccess ? (
                                                <SuccessIcon
                                                    color="success"
                                                    fontSize="small"
                                                />
                                            ) : (
                                                <ErrorIcon
                                                    color="error"
                                                    fontSize="small"
                                                />
                                            )}
                                        </TableCell>
                                        <TableCell align="right">
                                            <Tooltip title={t("View Details", "عرض التفاصيل")}>
                                                <IconButton
                                                    size="small"
                                                    onClick={() => setSelectedLog(log)}
                                                >
                                                    <ViewIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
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
                        rowsPerPageOptions={[10, 20, 50, 100]}
                    />
                </TableContainer>

                {/* Details Modal */}
                <AuditLogDetailsModal
                    open={!!selectedLog}
                    onClose={() => setSelectedLog(null)}
                    log={selectedLog}
                />
            </Container>
    );
};

export default AuditLogsPage;
