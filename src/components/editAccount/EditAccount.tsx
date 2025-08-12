import { useFormContext, SubmitHandler } from 'react-hook-form';
import Link from 'next/link';
import {
  ContainedButton,
  BackLinkButton,
  OutlinedButton,
} from '@/ui-kit/buttons';
import ControlledFormInput from '@/components/hookForm/ControlledFormInput';
import { removeEqualProperties } from '@/utils/forms';
import { EditProfileData } from '@/types/user';
import { useAuthActions } from '@/hooks/auth/auth.actions';
import { showSuccessSnackbar } from '@/hooks/stores/useGlobalSnackbar';
import { ControlledNumber } from '../hookForm/ControlledNumber';
import { ProfileData } from '@/types/user';
import CustomerAvatar from '../dashboard/CustomerAvatar';
import routes from '@/constants/routes';
import { useRouter } from 'next/navigation';
import { handleRequestError } from '@/lib/request-error';
import { ReactNode } from 'react';
import { Typography } from '@/ui-kit/typography';

interface EditAccountProps {
  profile: ProfileData;
}

type FormDataType = EditProfileData;

const ContactInfoHeader = ({ children }: { children: ReactNode }) => {
  return (
    <Typography className="m-0 mb-6 text-2xl font-bold" component="h3">
      {children}
    </Typography>
  );
};

const Circle = () => {
  return <div className="h-2 w-2 rounded-full bg-primary-main" />;
};

const PasswordTip = ({ children }: { children: ReactNode }) => {
  return <li className="flex items-center gap-2">{children}</li>;
};

const EditAccount = ({ profile }: EditAccountProps): JSX.Element => {
  const {
    control,
    handleSubmit,
    reset,
    getValues,
    formState: { isDirty, isValid, defaultValues },
  } = useFormContext<FormDataType>();
  const { loading, editProfile } = useAuthActions();
  const { refresh } = useRouter();

  const onSubmit: SubmitHandler<FormDataType> = async () => {
    // avoid to submit if the form hasn't changed
    if (!isDirty || !defaultValues) {
      return;
    }

    // For some reason data from handleSubmit doesn"t return the added avatar, it's always null,
    // so here I'm using getValues to get the actual updated data
    const data = getValues();

    const updateData = removeEqualProperties(data, defaultValues, {
      removeNull: true,
    });

    if (!updateData) return;

    // remove empty properties from data
    try {
      const response = await editProfile(updateData);
      showSuccessSnackbar(response.message);
      // reset form with new values
      reset({
        ...defaultValues,
        ...response.data,
      });
      refresh();
      // updateAuth();
    } catch (error) {
      handleRequestError(error);
    }
  };

  return (
    <form
      className="fle h-fit w-full flex-col"
      onSubmit={handleSubmit(onSubmit)}
    >
      <div className="mb-5 flex flex-col gap-5 md:hidden">
        <BackLinkButton text="Edit Profile" />
        <div className="flex flex-col gap-1">
          <CustomerAvatar variant="mobile" profile={profile} />
          <Typography className="text-lg font-bold">
            {profile.firstName} {profile.lastName}
          </Typography>
        </div>
      </div>
      <ContactInfoHeader>Contact Information</ContactInfoHeader>
      <div className="mb-12 grid gap-x-2 gap-y-6 sm:grid-cols-3 sm:gap-x-7">
        <ControlledFormInput
          id="firstName"
          name="firstName"
          control={control}
          label="First Name"
          placeholder="First Name"
        />
        <ControlledFormInput
          id="lastName"
          name="lastName"
          control={control}
          label="Last Name"
          placeholder="Last Name"
        />
        <ControlledFormInput
          id="email"
          name="email"
          control={control}
          label="Email Address"
          placeholder="email@example.com"
          InputProps={{
            autoComplete: 'email',
          }}
        />
        <ControlledNumber
          id="phone"
          name="phone"
          control={control}
          label="Phone Number"
          placeholder="123 456 7890"
          international
        />
      </div>
      <ContactInfoHeader>Password Settings</ContactInfoHeader>
      <div className="mb-12 grid gap-x-2 gap-y-6 sm:grid-cols-3 sm:gap-x-7">
        <ControlledFormInput
          id="password"
          type="password"
          name="oldPassword"
          control={control}
          label="Current Password"
          placeholder="******"
          InputProps={{
            autoComplete: 'current-password',
          }}
        />

        <ControlledFormInput
          id="newPassword"
          type="password"
          name="newPassword"
          control={control}
          label="New Password"
          placeholder="******"
          InputProps={{
            autoComplete: 'new-password',
          }}
        />

        <ControlledFormInput
          id="passwordConfirmation"
          type="password"
          name="newPasswordConfirmation"
          control={control}
          label="Confirm New Password"
          placeholder="******"
          InputProps={{
            autoComplete: 'new-password',
          }}
        />
      </div>
      <ul className="m-0 mt-6 flex flex-col gap-4 p-0">
        <PasswordTip>
          <Circle />
          Your password must be 8-40 characters
        </PasswordTip>
        <PasswordTip>
          <Circle />
          Must contain at least 1 letter
        </PasswordTip>
        <PasswordTip>
          <Circle />
          Must contain at least 1 number
        </PasswordTip>
        <PasswordTip>
          <Circle />
          The new password match confirm password
        </PasswordTip>
      </ul>
      <div className="mt-12 flex flex-col gap-4 sm:flex-row sm:gap-[30px]">
        <ContainedButton
          size="large"
          className="w-full max-w-full sm:max-w-[270px]"
          type="submit"
          loading={loading}
          disabled={!isDirty || !isValid}
        >
          Save Changes
        </ContainedButton>
        <Link href={routes.DASHBOARD.INDEX} passHref legacyBehavior>
          <OutlinedButton
            size="large"
            className="w-full max-w-full sm:max-w-[270px]"
            variant="outlined"
          >
            Cancel
          </OutlinedButton>
        </Link>
      </div>
    </form>
  );
};

export default EditAccount;
