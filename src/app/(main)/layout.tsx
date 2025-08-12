import SSRLayout from './SSRLayout';

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <SSRLayout>{children}</SSRLayout>;
}
