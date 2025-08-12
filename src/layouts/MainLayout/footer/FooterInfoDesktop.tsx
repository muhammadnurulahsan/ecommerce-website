import { FC } from 'react';
import FooterLink from './FooterLink';
import FooterSocialIcons from './FooterSocialIcons';
import Logo from '@/assets/icons/Logo';
import { PageFooter } from '@/types/page-section';
import FooterSubscribe from './FooterSubscribe';
import { Typography } from '@/ui-kit/typography';
import { CustomContainer } from '@/ui-kit/containers';
import Copyright from './Copyright';

interface FooterInfoDesktopProps {
  data: PageFooter | null;
}

const FooterInfoDesktop: FC<FooterInfoDesktopProps> = ({ data }) => (
  <div className="hidden flex-col sm:flex">
    <CustomContainer>
      <div className="flex flex-wrap gap-[60px] pb-8 pt-16">
        <div className="flex flex-col">
          <div className="mb-6">
            <Logo variant="full-white" height={30} width={180} />
          </div>
          <FooterSubscribe />

          <div className="mt-4 flex gap-6">
            <FooterSocialIcons />
          </div>
        </div>
        <div className="grid gap-x-8 gap-y-4 sm:grid-cols-4 md:flex-1 lg:justify-end">
          {data?.map(({ name, links }) => (
            <div className="flex flex-col gap-7" key={name}>
              <Typography className="text-base font-semibold" component="h5">
                {name}
              </Typography>
              <div className="flex flex-col gap-4">
                {links.map((link, i) => (
                  <FooterLink
                    key={`${link.name}-${link.href}-${i}`}
                    sx={{
                      color: 'common.white',
                      fontSize: '14px',
                    }}
                    href={link.href}
                  >
                    {link.name}
                  </FooterLink>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </CustomContainer>

    <div className="border-t-[#8884FF] py-4 text-[12px]">
      <CustomContainer>
        <Copyright />
      </CustomContainer>
    </div>
  </div>
);

export default FooterInfoDesktop;
