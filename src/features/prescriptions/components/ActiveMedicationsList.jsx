import { prescriptionValue } from './prescriptionLocale';
import { useLocale } from '@/shared/i18n';
import React, { useState } from 'react';
import {
    Box,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
    IconButton,
    Menu,
    MenuItem,
    Paper,
    CircularProgress
} from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import RefreshIcon from '@mui/icons-material/Refresh';
import StopCircleIcon from '@mui/icons-material/StopCircle';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import { useSelector } from 'react-redux';
import { useActiveMedications, useDiscontinueMedication, useRefillMedication, useCreateRefillRequest } from '../hooks/usePrescriptions';
import { ConfirmModal } from '../../../shared/ui/ConfirmModal';
import { selectCurrentUser } from '../../auth/store/authSlice';

export const ActiveMedicationsList = ({ patientId, patientName }) => {
    const { t } = useLocale();
    const currentUser = useSelector(selectCurrentUser);
    const { data: activeMeds = [], isLoading } = useActiveMedications(patientId);

    // Actions
    const discontinueMutation = useDiscontinueMedication();
    const refillMutation = useRefillMedication();
    const refillRequestMutation = useCreateRefillRequest();

    const [anchorEl, setAnchorEl] = useState(null);
    const [selectedMed, setSelectedMed] = useState(null);
    const [confirmOpen, setConfirmOpen] = useState(false);

    const handleMenuOpen = (event, med) => {
        setAnchorEl(event.currentTarget);
        setSelectedMed(med);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
        setSelectedMed(null);
    };

    const handleRefill = async () => {
        if (!selectedMed) return;
        try {
            await refillMutation.mutateAsync({
                prescriptionId: selectedMed.prescriptionId,
                medicationId: selectedMed.id
            });
            handleMenuClose();
        } catch (error) {
            console.error('Refills failed', error);
            alert('Cannot refill: ' + error.message);
        }
    };

    const handleRequestRefill = async () => {
        if (!selectedMed) return;
        try {
            await refillRequestMutation.mutateAsync({
                prescriptionId: selectedMed.prescriptionId,
                medicationId: selectedMed.id,
                patientId,
                patientName: patientName ?? patientId,
                medicationName: selectedMed.medicationName,
                requestedBy: currentUser?.fullName ?? null,
            });
            handleMenuClose();
        } catch (error) {
            alert(error.message ?? 'Failed to submit refill request');
        }
    };

    const handleDiscontinueClick = () => {
        setConfirmOpen(true);
        setAnchorEl(null); // Keep selectedMed
    };

    const handleDiscontinueConfirm = async () => {
        if (!selectedMed) return;
        try {
            await discontinueMutation.mutateAsync({
                prescriptionId: selectedMed.prescriptionId,
                medicationId: selectedMed.id,
                reason: 'Discontinued by doctor' // Should be an input in real app
            });
            setConfirmOpen(false);
            setSelectedMed(null);
        } catch (error) {
            console.error('Discontinue failed', error);
        }
    };

    if (isLoading) return <CircularProgress size={20} />;

    /* 
       ActiveMeds is an array of flat medication objects with prescription context injected by the repo.
    */

    return (
        <Box>
            <Typography variant="h6" gutterBottom>{t("Active Medications","الأدوية النشطة")}</Typography>
            <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                    <TableHead sx={{ bgcolor: 'action.hover' }}>
                        <TableRow>
                            <TableCell>{t("Medication","الدواء")}</TableCell>
                            <TableCell>{t("Dosage","الجرعة")}</TableCell>
                            <TableCell>{t("Frequency","التكرار")}</TableCell>
                            <TableCell>{t("Refills","مرات إعادة الصرف")}</TableCell>
                            <TableCell sx={{ textAlign: 'end' }}>{t("Actions","الإجراءات")}</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {activeMeds.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} align="center" sx={{ py: 2 }}>
                                    <Typography variant="caption" sx={{
                                        color: "text.secondary"
                                    }}>{t("No active medications.","لا توجد أدوية نشطة.")}</Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            activeMeds.map((med) => (
                                <TableRow key={med.id}>
                                    <TableCell>
                                        <Typography variant="body2" sx={{
                                            fontWeight: "bold"
                                        }}>
                                            {med.medicationName}
                                        </Typography>
                                        <Typography variant="caption" sx={{
                                            color: "text.secondary"
                                        }}>
                                            {med.genericName}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>{med.dosage}</TableCell>
                                    <TableCell>{prescriptionValue(t, med.frequency)}</TableCell>
                                    <TableCell>
                                        <Chip
                                            label={`${med.refills - med.refillsUsed} left`}
                                            size="small"
                                            color={med.refills - med.refillsUsed <= 0 ? 'error' : 'default'}
                                            variant="outlined"
                                        />
                                    </TableCell>
                                    <TableCell sx={{ textAlign: 'end' }}>
                                        <IconButton size="small" onClick={(e) => handleMenuOpen(e, med)}>
                                            <MoreVertIcon />
                                        </IconButton>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleMenuClose}
            >
                <MenuItem onClick={handleRefill} disabled={selectedMed && selectedMed.refillsUsed >= selectedMed.refills}>
                    <RefreshIcon fontSize="small" sx={{ marginInlineEnd: 1 }} /> {t("Refill Now","إعادة الصرف الآن")} </MenuItem>
                <MenuItem onClick={handleRequestRefill} disabled={!!(selectedMed && selectedMed.refillsUsed >= selectedMed.refills)}>
                    <HourglassEmptyIcon fontSize="small" sx={{ marginInlineEnd: 1 }} /> {t("Request Refill","طلب إعادة الصرف")} </MenuItem>
                <MenuItem onClick={handleDiscontinueClick} sx={{ color: 'error.main' }}>
                    <StopCircleIcon fontSize="small" sx={{ marginInlineEnd: 1 }} /> {t("Discontinue","إيقاف الدواء")} </MenuItem>
            </Menu>

            <ConfirmModal
                open={confirmOpen}
                title={t("Discontinue Medication?","إيقاف الدواء؟")}
                message={`Are you sure you want to discontinue ${selectedMed?.medicationName}?`}
                confirmText="Discontinue"
                severity="error"
                onConfirm={handleDiscontinueConfirm}
                onCancel={() => setConfirmOpen(false)}
            />
        </Box>
    );
};
