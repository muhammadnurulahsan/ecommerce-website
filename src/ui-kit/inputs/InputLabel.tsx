import { styled } from '@mui/material/styles';
import { FormLabel } from '@mui/material';

export const InputLabel = styled(FormLabel)(({ theme }) => ({
  margin: '0 0 8px 0',
  fontSize: 12,
  lineHeight: 1.333,
  fontWeight: 500,
  color: theme.palette.text.primary,
}));
