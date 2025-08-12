import { redirect } from 'next/navigation';
import routes from '@/constants/routes';
import { axiosAPI } from '@/lib/axios';
import { AUTH } from '@/constants/api';
import { setAccessTokenCookie } from '@/lib/cookies-ssr';

const redirectHome = () => {
  return redirect(routes.INDEX);
};

// NOTE: WTF! redirect doesn't work inside try catch
// https://github.com/vercel/next.js/issues/55586
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const addToMailingList = !!searchParams.get('addToMailingList');

  if (!code) {
    return redirectHome();
  }

  let data;

  try {
    const res = await axiosAPI.post(AUTH.CONFIRM_REGISTRATION, {
      registrationCode: code,
      addToMailingList,
    });
    data = res.data;
  } catch (_) {
    //
  }

  if (data) {
    setAccessTokenCookie(data.accessToken);
    redirect(routes.DASHBOARD.INDEX);
  }

  return redirectHome();
}
