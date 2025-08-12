'use client';
import { styled } from '@mui/material/styles';
import { Button } from '@mui/material';

export const HeaderButton = styled(Button)(({ theme }) => ({
  fontWeight: 400,

  [theme.breakpoints.down('sm')]: {
    fontSize: '16px',
    minWidth: 'auto',
  },
}));
