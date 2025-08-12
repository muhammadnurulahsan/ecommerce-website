import PageEditor from '@/components/editor/Editor';
import Layout from '../(main)/SSRLayout';
import { cookies } from 'next/headers';
import { cookiesKeys } from '@/lib/cookies';
import { redirect } from 'next/navigation';
import routes from '@/constants/routes';
import { getProfile } from '@/services/API/auth/profile';
import { USER_ROLES } from '@/constants/auth';

const EditorPage = async () => {
  try {
    const token = cookies().get(cookiesKeys.TOKEN)?.value;

    if (!token) {
      return redirect(routes.INDEX);
    }

    const profile = await getProfile(token);

    if (
      !profile ||
      Boolean(
        profile.role !== USER_ROLES.SUPER_ADMIN &&
          profile.role !== USER_ROLES.ADMIN,
      )
    ) {
      return redirect(routes.INDEX);
    }

    return (
      <div className="flex max-h-screen overflow-hidden">
        <div id="editor-sidebar-left"></div>
        <div className="flex min-w-0 max-w-full flex-1 flex-col">
          <div id="editor-header" className="z-20 bg-white"></div>
          <div className="overflow-auto">
            <Layout hideMainLayout>
              <PageEditor />
            </Layout>
          </div>
        </div>
        <div id="editor-sidebar-right"></div>
      </div>
    );
  } catch (e) {
    return redirect(routes.INDEX);
  }
};

export default EditorPage;
