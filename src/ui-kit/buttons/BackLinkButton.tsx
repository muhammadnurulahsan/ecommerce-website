'use client';
import { useBackButton } from '@/hooks/useBackButton';
import { Typography, Button, SxProps, Theme } from '@mui/material';
import { ArrowLeft } from '@phosphor-icons/react/dist/ssr';
import Link from 'next/link';

interface BackLinkButtonProps {
  text?: string;
  backUrl?: string;
  mode?: 'history' | 'before-last';
  sx?: SxProps<Theme>;
}

const BUTTON_STYLED = {
  margin: '0',
  color: 'text.secondary',
  display: { xs: 'inline-flex', md: 'none' },
  pl: 0,
  /* ml: '1rem', */
  justifyContent: 'flex-start',
};

const BUTTON_SPAN = {
  fontWeight: '600',
  fontSize: '16px',
  lineHeight: '18px',
  fontStyle: 'normal',
  paddingLeft: '8px',
  color: 'text.primary',
};

export const BackLinkButton = ({
  text = 'Back',
  backUrl,
  mode = 'before-last',
  sx,
}: BackLinkButtonProps) => {
  const { onClick, href, isLink } = useBackButton({ backUrl, mode });

  return (
    <Button
      sx={{
        ...BUTTON_STYLED,
        ...sx,
      }}
      component={isLink ? Link : 'button'}
      href={href}
      onClick={onClick}
    >
      <span className="flex items-center">
        <ArrowLeft size={18} />
        <Typography sx={BUTTON_SPAN} component="span">
          {text}
        </Typography>
      </span>
    </Button>
  );
};
