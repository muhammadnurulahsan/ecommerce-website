import { Camera } from '@phosphor-icons/react/dist/ssr';
import routes from '@/constants/routes';
import { EditProfileData, ProfileData } from '@/types/user';
import { usePathname } from 'next/navigation';
import { useFormContext } from 'react-hook-form';
import { useDropzone } from 'react-dropzone';
import { UploadFile } from '../uploaders/Upload';
import { Avatar } from '@/ui-kit/avatar';

interface CustomerAvatarProps {
  variant?: 'mobile' | 'default';
  profile: ProfileData;
}

const CustomerAvatar = ({
  variant = 'default',
  profile,
}: CustomerAvatarProps): JSX.Element => {
  const pathname = usePathname();
  const methods = useFormContext<EditProfileData>();
  const avatar = methods?.watch('avatar');

  const isInEdit = pathname.includes(routes.DASHBOARD.EDIT_PROFILE);
  const isMobile = variant === 'mobile';
  const iconSize = isMobile ? 24 : 32;

  const onChangeAvatar = (acceptedFiles: File[]) => {
    for (const file of Array.from(acceptedFiles)) {
      if (!file.type.includes('image')) {
        methods?.setError('avatar', {
          type: 'manual',
          message: 'Only images are allowed',
        });
        methods?.setValue('avatar', null);
        return;
      }
    }

    const newAvatar: UploadFile = Object.assign(acceptedFiles[0], {
      preview: URL.createObjectURL(acceptedFiles[0]),
    });

    methods?.setValue('avatar', newAvatar as File, {
      shouldDirty: true,
      shouldValidate: true,
      shouldTouch: true,
    });
  };

  const { getRootProps, getInputProps } = useDropzone({
    onDrop: onChangeAvatar,
    accept: { 'image/*': [] },
    multiple: false,
    noClick: true, //  If you use <label> as the root element, the file dialog will be opened twice; see #1107 why. To avoid this, use noClick:
  });

  const Component = isInEdit ? 'label' : 'div';

  return (
    <Component
      className={`relative flex ${isMobile ? 'h-16 w-16' : 'h-24 w-24'}`}
      {...(isInEdit
        ? getRootProps({
            htmlFor: 'avatar',
            'aria-label': 'Avatar',
          })
        : {})}
    >
      <Avatar
        className={`h-full w-full text-text-secondary ${
          isInEdit ? 'bg-primary-main [&>img]:opacity-60' : ''
        }`}
        src={
          typeof File !== 'undefined' && avatar instanceof File
            ? URL.createObjectURL(avatar)
            : profile?.avatar?.url
        }
        fallback={isInEdit ? <> </> : <Camera size={iconSize} />}
        imgProps={{
          priority: true,
          sizes: isMobile ? '64px' : '96px',
        }}
      />
      {isInEdit && (
        <>
          <span className="absolute z-10 flex h-full w-full cursor-pointer items-center justify-center overflow-hidden rounded-full p-0 text-white">
            <Camera size={iconSize} />
          </span>
          <input {...getInputProps()} id="avatar" />
        </>
      )}
    </Component>
  );
};

export default CustomerAvatar;
