'use client';
import React, { ReactNode } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import routes from '@/constants/routes';
import { useRouter } from 'next/navigation';
import { ContainedButton } from '@/ui-kit/buttons';
import useProfile from '@/hooks/queries/useProfile';
import {
  Typography as MuiTypography,
  Grid,
  TypographyProps,
} from '@mui/material';
import { CustomContainer } from '@/ui-kit/containers';
import useAuthModalStore from '@/hooks/stores/useAuthModalStore';
import SellerAdCarousel from './SellerAdCarousel';
import dynamic from 'next/dynamic';
import { styled } from '@mui/material/styles';

// icons
const Logo = dynamic(() => import('@/assets/icons/Logo'));
const UserCirclePlus = dynamic(() =>
  import('@/assets/icons/UserCirclePlus').then((m) => m.UserCirclePlus),
);
const CurrencyCircleDollar = dynamic(() =>
  import('@/assets/icons/CurrencyCircleDollar').then(
    (m) => m.CurrencyCircleDollar,
  ),
);
const CurvedLine = dynamic(() =>
  import('@/assets/icons/CurvedLine').then((m) => m.CurvedLine),
);
const MobilePayment = dynamic(() =>
  import('@/assets/icons/MobilePayment').then((m) => m.MobilePayment),
);
const ShoppingBasket = dynamic(() =>
  import('@/assets/icons/ShoppingBasket').then((m) => m.ShoppingBasket),
);
const HotSale = dynamic(() =>
  import('@/assets/icons/HotSale').then((m) => m.HotSale),
);

// Images
import HeroImg from '@/assets/images/sell-with/hero.png';
import Card1 from '@/assets/images/sell-with/card01.png';
import Card2 from '@/assets/images/sell-with/card02.png';
import Card3 from '@/assets/images/sell-with/card03.png';
import Card4 from '@/assets/images/sell-with/card04.png';
import UserImg1 from '@/assets/images/sell-with/Image1.png';
import UserImg2 from '@/assets/images/sell-with/Image2.png';
import UserImg3 from '@/assets/images/sell-with/Image3.png';
import UserImg4 from '@/assets/images/sell-with/Image4.png';
import UserImg5 from '@/assets/images/sell-with/Image5.png';
import ProductCardImg from '@/assets/images/sell-with/productCard.png';
import SmallCardImg1 from '@/assets/images/sell-with/smallCard01.png';
import SmallCardImg2 from '@/assets/images/sell-with/smallCard02.png';

const cardData = [
  {
    id: 1,
    title: 'Become part of a community',
    imageSrc: Card1,
    imageAlt: 'Women using a laptop',
    content:
      'Join us at Only Latest and unleash your creativity, be inspired by extraordinary talent, and become part of a vibrant community that celebrates innovation',
  },
  {
    id: 2,
    title: 'A world without borders',
    imageSrc: Card2,
    imageAlt: 'Person preparing their package',
    content:
      "Whether you're a seller ready to showcase your latest masterpiece or a shopper seeking the next big trend, Only Latest welcomes you to a world where creativity knows no bounds",
  },
  {
    id: 3,
    title: 'The latest trends',
    imageSrc: Card3,
    imageAlt: 'Woman looking for clothes',
    content:
      'Get ready to explore, connect, and experience the excitement of being on the cutting edge of the latest trends',
  },
  {
    id: 4,
    title: 'Convenience & quality & creativity',
    imageSrc: Card4,
    imageAlt: 'Woman buying products online',
    content:
      'Join us at Only Latest and unleash your creativity, be inspired by extraordinary talent, and become part of a vibrant community that celebrates innovation',
  },
];

const iconData = [
  {
    id: 1,
    icon: ShoppingBasket,
    title: 'Exceptional products',
  },
  {
    id: 2,
    icon: MobilePayment,
    title: 'Cutting-edge designs',
  },
  {
    id: 3,
    icon: HotSale,
    title: 'The latest trends',
  },
];

const userImg = [
  {
    id: 1,
    imageSrc: UserImg1,
  },
  {
    id: 2,
    imageSrc: UserImg2,
  },
  {
    id: 3,
    imageSrc: UserImg3,
  },
  {
    id: 4,
    imageSrc: UserImg4,
  },
  {
    id: 5,
    imageSrc: UserImg5,
  },
];

const Heading = styled((props: TypographyProps<'h1'>) => (
  <MuiTypography component="h1" {...props} />
))<TypographyProps<'h1'>>(({ theme }) => ({
  fontSize: '60px',
  fontWeight: 600,
  lineHeight: '64px',
  textAlign: 'start',
  color: theme.palette.grey[800],

  [theme.breakpoints.down('sm')]: {
    fontSize: '32px',
    lineHeight: '38px',
    textAlign: 'center',
  },
}));

const HeadingParagraph = styled(MuiTypography)(({ theme }) => ({
  fontSize: '20px',
  fontWeight: 400,
  lineHeight: '28px',
  textAlign: 'start',
  color: '#96A2C1',

  [theme.breakpoints.down('sm')]: {
    fontSize: '16px',
    fontWeight: 400,
    lineHeight: '26px',
    textAlign: 'center',
  },
}));

const BlueBorderBox = styled('div')(({ theme }) => ({
  position: 'absolute',
  display: 'inline-flex',
  alignItems: 'center',
  borderRadius: '53px',
  justifyContent: 'center',
  padding: '12px 16px 11px 16px',
  border: `2px solid ${theme.palette.primary.main}`,

  [theme.breakpoints.down('sm')]: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '7px 9px 6px 9px',
    border: `1px solid ${theme.palette.primary.main}`,
  },
}));

const WhiteBorderBox = styled('div')(({ theme }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  borderRadius: '53px',
  justifyContent: 'center',
  padding: '12px 16px 11px 16px',
  border: `2px solid ${theme.palette.common.white}`,

  [theme.breakpoints.down('sm')]: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'start',
    padding: '7px 9px 6px 9px',
    border: `1px solid ${theme.palette.common.white}`,
  },
}));

const WhiteBorderBoxText = styled(MuiTypography)(({ theme }) => ({
  fontSize: '18px',
  fontWeight: 500,
  lineHeight: '28px',
  color: theme.palette.common.white,

  [theme.breakpoints.down('sm')]: {
    fontSize: '12px',
    lineHeight: '22px',
  },
}));

const WhiteTitleText = styled((props: TypographyProps<'h2'>) => (
  <MuiTypography component="h2" {...props} />
))<TypographyProps<'h2'>>(({ theme }) => ({
  fontSize: '32px',
  fontWeight: 600,
  lineHeight: '28px',
  color: theme.palette.common.white,

  [theme.breakpoints.down('sm')]: {
    fontSize: '18px',
    lineHeight: '22px',
  },
}));

const WhiteSubTitleText = styled(MuiTypography)(({ theme }) => ({
  fontSize: '14px',
  fontWeight: 400,
  lineHeight: '28px',
  color: theme.palette.common.white,

  [theme.breakpoints.down('sm')]: {
    fontSize: '8px',
    fontWeight: 400,
    lineHeight: '22px',
  },
}));

const BlueBorderBoxText = styled(MuiTypography)(({ theme }) => ({
  fontSize: '18px',
  fontWeight: 400,
  lineHeight: '28px',
  color: theme.palette.primary.main,

  [theme.breakpoints.down('sm')]: {
    fontSize: '12px',
    fontWeight: 400,
    lineHeight: '22px',
  },
}));

const CurvedLineBox = styled('div')(({ theme }) => ({
  position: 'absolute',
  top: '55px',
  left: '70px',

  [theme.breakpoints.down('sm')]: {
    top: '35px',
    left: '45px',
    '& svg': {
      width: '39px',
      height: '58px',
    },
  },
}));

const SmallDarkTextBox = styled((props: TypographyProps<'h2'>) => (
  <MuiTypography component="h2" {...props} />
))<TypographyProps<'h2'>>(({ theme }) => ({
  position: 'absolute',
  bottom: '0',
  left: 0,
  padding: 'inherit',
  paddingTop: 0,
  paddingRight: 0,
  width: '100%',
  display: 'flex',
  fontSize: '24px',
  fontWeight: 600,
  color: 'white',

  [theme.breakpoints.down('sm')]: {
    fontSize: '14px',
    paddingRight: 'inherit',
  },
}));

const SmallBlueBox = styled('div')(({ theme }) => ({
  gap: '24px',
  padding: '24px',
  borderRadius: '10px',
  display: 'inline-flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  backgroundColor: theme.palette.primary.main,
  flex: 1,

  [theme.breakpoints.up('md')]: {
    maxWidth: '366px',
  },

  [theme.breakpoints.down('sm')]: {
    gap: '16px',
    padding: '14px',
    maxWidth: 'none',
  },
}));

const ProductFlexibleBox = styled('div')(({ theme }) => ({
  width: '100%',
  display: 'flex',
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: '150px',
  borderRadius: '10px',

  [theme.breakpoints.down('xs')]: {
    gap: '30px',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    flexDirection: 'column-reverse',
  },

  [theme.breakpoints.down('lg')]: {
    gap: '60px',
  },

  [theme.breakpoints.down('md')]: {
    gap: '30px',
    alignItems: 'center',
    flexDirection: 'column',
  },
}));

const ProductSubHeading = styled((props: TypographyProps<'h2'>) => (
  <MuiTypography component="h2" {...props} />
))<TypographyProps<'h2'>>(({ theme }) => ({
  fontSize: '44px',
  fontWeight: 600,
  lineHeight: '44px',
  color: theme.palette.primary.contrastText,

  [theme.breakpoints.down('sm')]: {
    width: '100%',
    fontSize: '28px',
    lineHeight: '32px',
  },
}));

const BlueCard = styled('div')(({ theme }) => ({
  width: '100%',
  minHeight: '440px',
  height: '100%',
  padding: '34px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: '24px',
  borderRadius: '10px',
  backgroundColor: theme.palette.primary.main,

  [theme.breakpoints.down('sm')]: {
    width: '100%',
    padding: '16px 16px 24px 16px',
  },
}));

const BlackCard = styled('div')(({ theme }) => ({
  width: '100%',
  minHeight: '440px',
  padding: '34px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: '24px',
  borderRadius: '10px',
  backgroundColor: theme.palette.grey[800],

  [theme.breakpoints.down('sm')]: {
    width: '100%',
    minHeight: '100%',
    padding: '16px 16px 24px 16px',
  },
}));

const SmallImageContainer = styled('div')(({ theme }) => ({
  width: '100%',
  minHeight: '240px',
  overflow: 'hidden',
  position: 'relative',
  borderRadius: '10px',

  [theme.breakpoints.down('sm')]: {
    width: '100%',
    minHeight: '240px',
  },
}));

const SmallCardContent = ({ children }: { children: ReactNode }) => {
  return <div className="flex flex-col items-start gap-2">{children}</div>;
};

const SubHeading = styled((props: TypographyProps<'h2'>) => (
  <MuiTypography component="h2" {...props} />
))<TypographyProps<'h2'>>(({ theme }) => ({
  fontSize: '44px',
  fontWeight: 600,
  lineHeight: '40px',
  textAlign: 'center',
  color: theme.palette.primary.contrastText,

  [theme.breakpoints.down('sm')]: {
    fontSize: '28px',
    lineHeight: '32px',
  },
}));

const BlackSubHeading = styled((props: TypographyProps<'h2'>) => (
  <MuiTypography component="h2" {...props} />
))<TypographyProps<'h2'>>(({ theme }) => ({
  fontSize: '44px',
  fontWeight: 600,
  lineHeight: '44px',
  textAlign: 'center',
  color: theme.palette.grey[800],

  [theme.breakpoints.down('sm')]: {
    fontSize: '28px',
    lineHeight: '32px',
  },
}));

const BlueText = ({ children }: { children: ReactNode }) => {
  return <span className="text-primary-main">{children}</span>;
};

const DarkSection = ({ children }: { children: ReactNode }) => {
  return (
    <section className="bg-grey-black py-[60px] sm:px-0 sm:py-28">
      {children}
    </section>
  );
};

const WhiteSection = ({ children }: { children: ReactNode }) => {
  return (
    <section className="bg-white py-[60px] sm:px-0 sm:py-28">
      {children}
    </section>
  );
};

const IconBox = ({ children }: { children: ReactNode }) => {
  return (
    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-main text-[18px] sm:h-[60px] sm:w-[60px] sm:text-[28px] [&_svg]:w-[18px] sm:[&_svg]:w-7">
      {children}
    </div>
  );
};

const FlexibleContainer = ({ children }: { children: ReactNode }) => {
  return (
    <div className="flex flex-col items-center justify-center gap-6 sm:gap-[34px]">
      {children}
    </div>
  );
};

const CardTitle = styled((props: TypographyProps<'h3'>) => (
  <MuiTypography component="h3" {...props} />
))<TypographyProps<'h3'>>(({ theme }) => ({
  fontSize: '25px',
  fontWeight: 600,
  lineHeight: '40px',
  color: theme.palette.common.white,

  [theme.breakpoints.down('sm')]: {
    fontSize: '22px',
    lineHeight: '26px',
  },
}));

const Paragraph = styled(MuiTypography)(({ theme }) => ({
  fontSize: '16px',
  fontWeight: 200,
  lineHeight: '24px',
  color: theme.palette.primary.contrastText,

  [theme.breakpoints.down('sm')]: {
    fontSize: '16px',
    fontWeight: 200,
    lineHeight: '24px',
  },
}));

const BlackParagraph = styled(MuiTypography)(({ theme }) => ({
  fontSize: '24px',
  fontWeight: 600,
  lineHeight: '24px',
  textAlign: 'center',
  color: theme.palette.grey[800],

  [theme.breakpoints.down('sm')]: {
    fontSize: '18px',
    lineHeight: '24px',
  },
}));

const BlueBorderBoxStyle = {
  top: {
    xs: '12px',
    md: '20px',
    sm: '20px',
  },
  left: {
    xs: '12px',
    md: '20px',
    sm: '20px',
  },
};

const BlueBorderBoxTextStyle = {
  top: {
    xs: '50px',
    md: '80px',
    sm: '80px',
  },
  left: {
    xs: '50px',
    md: '80px',
    sm: '80px',
  },
};

const SellWithOnlyLatest = () => {
  const { profile } = useProfile();
  const { push } = useRouter();
  const openAuthModal = useAuthModalStore((state) => state.open);

  const openSignUpModal = () => {
    if (profile) {
      return push(routes.SELLER_DASHBOARD.INDEX);
    }

    openAuthModal('register');
  };
  return (
    <div>
      <CustomContainer>
        <div className="mb-[30px] mt-5 flex items-center justify-between sm:mb-[50px] sm:mt-8">
          <Link href="/" aria-label="Go Home">
            <Logo variant="original" height={24} width={144} />
          </Link>
          <ContainedButton
            onClick={() =>
              !profile && useAuthModalStore.getState().open('login')
            }
            className="h-[35px] w-[92px] sm:h-[40px] sm:w-[170px]"
            href={profile ? routes.DASHBOARD.INDEX : undefined}
          >
            Sign In
          </ContainedButton>
        </div>
      </CustomContainer>
      <div className="mb-[60px] mt-[30px] bg-white sm:mb-[112px] sm:mt-0">
        <CustomContainer>
          <div className="flex flex-col flex-wrap items-center justify-between gap-[30px] bg-white md:flex-row md:gap-[60px]">
            <div className="flex w-full flex-col items-start gap-6 sm:gap-[60px] md:w-[530px]">
              <div className="flex flex-col gap-3">
                <Heading>
                  Welcome to <BlueText>Only Latest,</BlueText> the premier
                  online marketplace
                </Heading>
                <HeadingParagraph>
                  A place where innovation meets style and shopping becomes an
                  extraordinary journey
                </HeadingParagraph>
              </div>
              <ContainedButton
                className="h-[60px] w-full md:h-[68px] md:w-[270px]"
                onClick={openSignUpModal}
              >
                Get Started
              </ContainedButton>
            </div>
            <div className="flex w-full flex-col items-start gap-2 sm:gap-3.5 md:w-auto">
              <div className="relative h-[190px] w-full overflow-hidden rounded-[10px] sm:h-[310px] sm:max-w-[570px] md:max-w-none">
                <Image
                  src={HeroImg}
                  fill
                  className="object-cover"
                  alt="woman buying a product online"
                  priority
                />

                <BlueBorderBox sx={BlueBorderBoxStyle}>
                  <BlueBorderBoxText>shopping</BlueBorderBoxText>
                </BlueBorderBox>
                <BlueBorderBox sx={BlueBorderBoxTextStyle}>
                  <BlueBorderBoxText>innovations</BlueBorderBoxText>
                </BlueBorderBox>
              </div>

              <div className="flex w-full gap-2 md:gap-3.5">
                <div className="relative min-w-[114px] rounded-[10px] bg-grey-black p-3.5 sm:w-[190px] sm:p-6">
                  <IconBox>
                    <UserCirclePlus />
                  </IconBox>
                  <CurvedLineBox>
                    <CurvedLine />
                  </CurvedLineBox>
                  <div className="absolute left-[65px] top-[65px] sm:left-[106px] sm:top-[110px]">
                    <IconBox>
                      <CurrencyCircleDollar />
                    </IconBox>
                  </div>
                  <SmallDarkTextBox>
                    join us <br />& get money
                  </SmallDarkTextBox>
                </div>

                <SmallBlueBox>
                  <WhiteBorderBox>
                    <WhiteBorderBoxText>
                      extraordinary journey
                    </WhiteBorderBoxText>
                  </WhiteBorderBox>
                  <div>
                    <WhiteTitleText>40k happy customers</WhiteTitleText>
                    <WhiteSubTitleText>
                      Our online platform attracts more and more users{' '}
                    </WhiteSubTitleText>
                  </div>

                  <div className="flex">
                    {userImg.map(({ imageSrc, id }, index) => (
                      <div
                        key={id}
                        className={`relative h-7 w-7 overflow-hidden rounded-full sm:h-12 sm:w-12 ${
                          index > 0 ? '-ml-3' : ''
                        }`}
                      >
                        <Image
                          src={imageSrc}
                          alt={`user_${id}`}
                          className="object-cover"
                          fill
                        />
                      </div>
                    ))}
                  </div>
                </SmallBlueBox>
              </div>
            </div>
          </div>
        </CustomContainer>
      </div>
      <DarkSection>
        <CustomContainer>
          <ProductFlexibleBox>
            <div className="relative order-1 min-h-[340px] w-full overflow-hidden rounded-[10px] sm:order-none sm:min-h-[500px]">
              <Image
                src={ProductCardImg}
                alt="product_image"
                fill
                className="object-cover"
              />
            </div>
            <div className="flex flex-col items-start gap-6 sm:gap-8">
              <ProductSubHeading>
                <BlueText>Only Latest</BlueText> is the ultimate destination for
                online shopping
              </ProductSubHeading>
              <Paragraph className="text-grey-dark">
                Only Latest is bringing together a diverse range of top-quality
                products from reputable sellers all in one place. We invite you
                to embark on a captivating journey through a vibrant and
                ever-evolving world of creative entrepreneurship
              </Paragraph>
              <ContainedButton
                className="h-[60px] w-full md:h-[68px] md:w-[270px]"
                onClick={openSignUpModal}
              >
                Get Started
              </ContainedButton>
            </div>
          </ProductFlexibleBox>
        </CustomContainer>
      </DarkSection>
      <WhiteSection>
        <CustomContainer>
          <FlexibleContainer>
            <BlackSubHeading>
              <BlueText>Our marketplace</BlueText> is a vibrant melting pot of
              creators, <br /> artisans, and entrepreneurs who bring their
              passions <br /> to life through their offerings
            </BlackSubHeading>
            <div className="grid w-full gap-6 sm:grid-cols-2">
              <BlueCard>
                <SmallImageContainer>
                  <Image
                    src={SmallCardImg1}
                    alt="woman measuring cloth"
                    fill
                    className="object-cover"
                  />
                </SmallImageContainer>
                <SmallCardContent>
                  <CardTitle>Only Latest for designers</CardTitle>
                  <Paragraph>
                    Only Latest: Showcasing visionary art, skilled
                    craftsmanship, and innovative design your perfect platform
                    for creations.
                  </Paragraph>
                </SmallCardContent>
              </BlueCard>
              <BlackCard>
                <SmallImageContainer>
                  <Image
                    src={SmallCardImg2}
                    alt="two women using a laptop"
                    fill
                    style={{ objectFit: 'cover' }}
                  />
                </SmallImageContainer>
                <SmallCardContent>
                  <CardTitle>Only Latest for shoppers</CardTitle>
                  <Paragraph>
                    For shoppers, Only Latest is a treasure trove of
                    inspiration, where you can explore a diverse range of
                    products that push boundaries and redefine trends.
                  </Paragraph>
                </SmallCardContent>
              </BlackCard>
            </div>
          </FlexibleContainer>
        </CustomContainer>
      </WhiteSection>
      <DarkSection>
        <div className="flex flex-col gap-[34px]">
          <CustomContainer>
            <SubHeading>
              What you will find on <BlueText>our marketplace</BlueText>
            </SubHeading>
          </CustomContainer>
          <SellerAdCarousel />
        </div>
      </DarkSection>
      <WhiteSection>
        <CustomContainer>
          <div className="flex flex-col items-center justify-center gap-[30px] sm:gap-[60px]">
            <BlackSubHeading>
              As a <BlueText>seller or shopper</BlueText>, you&apos;ll discover
              a haven of
            </BlackSubHeading>
            <div className="grid w-full gap-6 sm:grid-cols-3">
              {iconData.map(({ icon: Icon, title, id }) => (
                <div
                  className="flex flex-col items-center justify-center gap-3 sm:gap-6"
                  key={id}
                >
                  <IconBox>
                    <Icon />
                  </IconBox>
                  <BlackParagraph>{title}</BlackParagraph>
                </div>
              ))}
            </div>
          </div>
        </CustomContainer>
      </WhiteSection>
      <DarkSection>
        <CustomContainer>
          <FlexibleContainer>
            <SubHeading>
              Join us at <BlueText>Only Latest </BlueText>
            </SubHeading>
            <Grid container spacing={4}>
              {cardData.map((card) => (
                <Grid
                  item
                  xs={12}
                  md={card.id === 2 || card.id === 3 ? 6 : 12}
                  lg={card.id === 2 || card.id === 3 ? 7 : 5}
                  key={card.id}
                >
                  <div className="flex h-full w-full flex-col items-start rounded-[10px] bg-[#272D3F]">
                    <div className="relative min-h-[280px] w-full overflow-hidden rounded-[10px_10px_0px_0px]">
                      <Image
                        src={card.imageSrc}
                        alt={card.imageAlt}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex flex-col items-start gap-2 self-stretch p-8 pt-6">
                      <CardTitle>{card.title}</CardTitle>
                      <Paragraph className="text-grey-dark">
                        {card.content}
                      </Paragraph>
                    </div>
                  </div>
                </Grid>
              ))}
            </Grid>
            <ContainedButton
              className="h-[60px] w-full md:h-[68px] md:w-[270px]"
              onClick={openSignUpModal}
            >
              Get Started
            </ContainedButton>
          </FlexibleContainer>
        </CustomContainer>
      </DarkSection>
    </div>
  );
};

export default SellWithOnlyLatest;
