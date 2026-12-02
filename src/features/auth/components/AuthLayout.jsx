import { Box, Paper, Typography, Container, Stack } from '@mui/material';
import { LanguageSwitch } from '@/shared/i18n/LanguageSwitch';
import { Brand } from '@/shared/brand/Brand';

export const AuthLayout = ({ children, title, subtitle }) => {
    return (
        <Box component="main" sx={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', py: { xs: 3, sm: 7 }, bgcolor: 'background.default' }}>
            <Container maxWidth="sm">
                <Paper variant="outlined" sx={{ borderRadius: 5, p: { xs: 3, sm: 5 } }}>
                    <Stack spacing={3}>
                        <Stack direction="row"   sx={{ alignItems: "center", justifyContent: "space-between", gap: 1.5, flexWrap: 'wrap' }}>
                            <Brand compact />
                            <LanguageSwitch />
                        </Stack>
                        <Box>
                            <Typography component="h1" variant="h4" sx={{ fontWeight: 750 }}  gutterBottom>{title}</Typography>
                            {subtitle && <Typography color="text.secondary">{subtitle}</Typography>}
                        </Box>
                        {children}
                    </Stack>
                </Paper>
            </Container>
        </Box>
    );
};
