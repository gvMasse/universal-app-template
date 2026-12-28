import SiteFooter from '@/commons/site-footer/component';
import { readTheme } from '@/services/theme';

export default async function SiteLayout({ children }: LayoutProps<'/'>) {
  return (
    <>
      <div className="flex flex-1 flex-col">{children}</div>
      <SiteFooter theme={await readTheme()} />
    </>
  );
}
