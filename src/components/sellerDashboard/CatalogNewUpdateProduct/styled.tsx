import { styled } from '@mui/material/styles';

export const TopicText = styled('h2')(() => ({
  fontStyle: 'normal',
  fontWeight: '600',
  fontSize: '18px',
  marginBottom: '16px',
}));

export const StyledBox = styled('div')(({ theme }) => ({
  backgroundColor: theme.palette.common.white,
  boxShadow:
    '0px 4px 53px rgba(0, 0, 0, 0.04), 0px 0.500862px 6.63642px rgba(0, 0, 0, 0.02)',
  marginBottom: '30px',
  borderRadius: '10px',
  padding: '24px',

  [theme.breakpoints.down('sm')]: {
    marginBottom: '16px',
  },
}));
