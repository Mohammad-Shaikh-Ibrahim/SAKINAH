import styled from 'styled-components';
import { Box, Paper } from '@mui/material';

// Main Grid Container: 2 columns on desktop, 1 on mobile
export const FormGrid = styled(Box)`
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
  width: 100%;

  @media (min-width: 600px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

// Wrapper for individual fields to ensure they take full cell width
export const FormField = styled(Box)`
  width: 100%;
  display: flex;
  flex-direction: column;
`;

// Span 2 columns on desktop (for Notes, Address, etc.)
export const FullWidthField = styled(FormField)`
  @media (min-width: 600px) {
    grid-column: span 2;
  }
`;

// Section Card Wrapper
export const FormSection = styled(Paper)`
  padding: clamp(16px, 4vw, 24px);
  margin-bottom: 24px;
  border-radius: 12px;
  border: 1px solid ${props => props.theme.palette.divider};
  box-shadow: none;
  background-color: ${props => props.theme.palette.background.paper};
`;

// Sticky Footer Wrapper
export const FormFooter = styled(Box)`
  position: sticky;
  bottom: 0;
  padding: 12px clamp(10px, 3vw, 24px);
  background-color: ${props => props.theme.palette.background.paper};
  border-top: 1px solid ${props => props.theme.palette.divider};
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 8px;
  box-shadow: 0 -4px 20px rgba(0,0,0,0.05);
  z-index: 1;
  border-radius: 8px;
`;
