import { FC, Fragment } from 'react';
import { CaretDown } from '@phosphor-icons/react/dist/ssr';
import FooterLink from './FooterLink';
import { CustomContainer } from '@/ui-kit/containers';
import FooterSocialIcons from './FooterSocialIcons';
import Logo from '@/assets/icons/Logo';
import { PageFooter } from '@/types/page-section';
import {
  Accordion,
  AccordionSummary,
  AccordionItem,
  AccordionDetails,
} from '@/ui-kit/accordions';
import { Typography } from '@/ui-kit/typography';
import FooterSubscribe from './FooterSubscribe';
import Copyright from './Copyright';

interface FooterInfoMobileProps {
  data: PageFooter | null;
}

const FooterInfoMobile: FC<FooterInfoMobileProps> = ({ data }) => (
  <CustomContainer className="block sm:hidden">
    <div className="flex flex-col items-center justify-center gap-5 bg-primary-main py-12">
      <Accordion type="single" className="w-full">
        {data?.map(({ name, links }) => {
          const replacedTitle = name.replace(/\s/g, '-');
          return (
            <Fragment key={name}>
              <AccordionItem value={replacedTitle} className="border-0">
                <AccordionSummary
                  expandIcon={<CaretDown size={16} className="text-white" />}
                  expandRotation="right-to-down"
                  className="text-white"
                >
                  <Typography component="h5" className="text-sm font-semibold">
                    {name}
                  </Typography>
                </AccordionSummary>
                <AccordionDetails disablePadding>
                  <Typography className="flex flex-col gap-4 px-0 pb-2 pt-1">
                    {links.map((link, i) => (
                      <FooterLink
                        key={`${link.name}-${link.href}-${i}-mobile`}
                        href={link.href}
                      >
                        {link.name}
                      </FooterLink>
                    ))}
                  </Typography>
                </AccordionDetails>
              </AccordionItem>
            </Fragment>
          );
        })}
      </Accordion>

      {/* logo */}
      <div className="grid justify-center">
        <div>
          <FooterSubscribe />
        </div>
        <div className="flex justify-center pb-2 pt-10">
          <Logo variant="full-white" height={30} width={180} />
        </div>
        {/* copy right */}
        <div className="pb-8 pt-4 text-center text-[12px]">
          <CustomContainer>
            <div className="flex justify-center gap-4 pb-5">
              <FooterSocialIcons />
            </div>

            <Copyright />
          </CustomContainer>
        </div>
      </div>
    </div>
  </CustomContainer>
);

export default FooterInfoMobile;
