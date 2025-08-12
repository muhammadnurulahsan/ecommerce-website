import { AUTH } from '@/constants/api';
import routes from '@/constants/routes';
import { axiosAPI } from '@/lib/axios';
import { removeAccessTokenCookie } from '@/lib/cookies-ssr';
import { redirect } from 'next/navigation';

const redirectHome = () => {
  return redirect(routes.INDEX);
};

// NOTE: WTF! redirect doesn't work inside try catch
// https://github.com/vercel/next.js/issues/55586
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const code = searchParams.get('code');
  const email = searchParams.get('email');

  if (!code || !email) {
    return redirectHome();
  }

  try {
    await axiosAPI.post(AUTH.CONFIRM_EMAIL, {
      token: code,
      email: email,
    });
  } catch (e) {
    console.error('error', e);

    return redirectHome();
  }

  removeAccessTokenCookie();

  return redirect(`${routes.INDEX satisfies string}?login=${code || email}`);
}
