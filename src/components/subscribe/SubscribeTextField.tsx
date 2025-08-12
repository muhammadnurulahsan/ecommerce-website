'use client';
import InputBase from '@mui/material/InputBase';
import { styled } from '@mui/material/styles';
import { ContainedButton } from '@/ui-kit/buttons';
import { ButtonType } from '@/ui-kit/buttons/Button';
import { FormEvent, useRef, useState } from 'react';
import { subscribeContactToMailList } from '@/services/API/mail-subscription';
import { string, email, parse } from 'valibot';
import { showSuccessSnackbar } from '@/hooks/stores/useGlobalSnackbar';
import { handleRequestError } from '@/lib/request-error';

const SubscribeInput = styled(InputBase)(({ theme }) => ({
  padding: '16px',
  borderRadius: '6px 0 0 6px',
  transition: 'all 0.3s ease',
  backgroundColor: '#403ADC',
  color: theme.palette.common.white,
  width: '100%',

  '& > input::placeholder': {
    // TODO: Add your placeholder styles here
    color: '#96A2C1',
  },

  ':focus-within': {
    outline: `1px solid ${theme.palette.common.white}`,
  },
}));

const SubscribeButton = ({
  children,
  variant = 'semiRounded',
  ...props
}: Omit<ButtonType, 'variant'> & {
  variant?: 'rounded' | 'semiRounded';
}) => {
  return (
    <ContainedButton
      className={`bg-white py-[13px] text-lg text-primary-main aria-disabled:bg-grey-main aria-disabled:text-grey-dark ${
        variant === 'rounded' ? 'rounded-md' : 'rounded-none rounded-r-md'
      }`}
      {...props}
    >
      {children}
    </ContainedButton>
  );
};

const emailSchema = string([email()]);

export const SubscribeForm = ({ variant }: { variant: 'row' | 'column' }) => {
  const [status, setStatus] = useState<'idle' | 'loading' | 'sucess'>('idle');
  const emailInputRef = useRef<HTMLInputElement>(null);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (status === 'loading' || status === 'sucess') return;

    let email = '';

    try {
      email = parse(emailSchema, emailInputRef.current?.value);
    } catch (error) {
      //
    }

    if (!email) return;

    try {
      setStatus('loading');

      await subscribeContactToMailList(email);
      emailInputRef.current!.value = '';
      showSuccessSnackbar('Subscribed successfully!');
      setStatus('sucess');
    } catch (error) {
      handleRequestError(error);
      setStatus('idle');
    }
  };

  return (
    <form
      className={`w-full ${
        variant === 'column' ? 'flex flex-col gap-3' : 'flex'
      }`}
      onSubmit={onSubmit}
    >
      <SubscribeInput
        inputRef={emailInputRef}
        placeholder="Enter your email"
        className={variant === 'column' ? 'rounded-md' : ''}
        name="email"
        disabled={status === 'loading' || status === 'sucess'}
        inputProps={{
          'aria-label': 'Enter your email',
        }}
      />
      <SubscribeButton
        variant={variant === 'row' ? 'semiRounded' : 'rounded'}
        type="submit"
        loading={status === 'loading'}
      >
        {status === 'sucess' ? 'Subscribed!' : 'Subscribe'}
      </SubscribeButton>
    </form>
  );
};
