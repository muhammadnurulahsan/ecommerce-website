/* eslint-disable jsx-a11y/alt-text */
/* eslint-disable @next/next/no-img-element */
import { DOMAINS } from '@/constants/domains';
import { getTopLevelDomain } from '@/utils/ssr';
import { headers } from 'next/headers';
import Script from 'next/script';

const GoogleTagManager = ({
  topLevelDomain,
}: {
  topLevelDomain: string | undefined;
}) => {
  const defaultGtmCode = 'GTM-P64GKZM';
  let gtmCode = defaultGtmCode;

  switch (topLevelDomain) {
    case DOMAINS.MAIN.topLevel:
      gtmCode = defaultGtmCode;
      break;
    case DOMAINS.CANADA.topLevel:
      gtmCode = 'GTM-MSVH7SX3';
      break;
    case DOMAINS.UK.topLevel:
      gtmCode = 'GTM-K6VWZV3X';
      break;
    default:
      gtmCode = defaultGtmCode;
      break;
  }
  return (
    <>
      <noscript
        dangerouslySetInnerHTML={{
          __html: `<iframe src="https://www.googletagmanager.com/ns.html?id=${gtmCode}"
            height="0" width="0" style="display:none;visibility:hidden"></iframe>`,
        }}
      ></noscript>
      <Script
        id="gtm"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${gtmCode}');`,
        }}
      ></Script>
    </>
  );
};

const ActiveCampaign = () => {
  const activeCampaignCode = '28373790';
  return (
    <Script
      id="activeCampaign"
      strategy="afterInteractive"
      dangerouslySetInnerHTML={{
        __html: `
    (function(e,t,o,n,p,r,i){e.visitorGlobalObjectAlias=n;e[e.visitorGlobalObjectAlias]=e[e.visitorGlobalObjectAlias]||function(){(e[e.visitorGlobalObjectAlias].q=e[e.visitorGlobalObjectAlias].q||[]).push(arguments)};e[e.visitorGlobalObjectAlias].l=(new Date).getTime();r=t.createElement("script");r.src=o;r.async=true;i=t.getElementsByTagName("script")[0];i.parentNode.insertBefore(r,i)})(window,document,"https://diffuser-cdn.app-us1.com/diffuser/diffuser.js","vgo");
    vgo('setAccount', '${activeCampaignCode}');
    vgo('setTrackByDefault', true);

    vgo('process');
`,
      }}
    ></Script>
  );
};

const MetaPixel = () => {
  const pixelCode = '165362399972611';
  return (
    <>
      <Script
        id="metaPixel"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
          !function(f,b,e,v,n,t,s)
          {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
          n.callMethod.apply(n,arguments):n.queue.push(arguments)};
          if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
          n.queue=[];t=b.createElement(e);t.async=!0;
          t.src=v;s=b.getElementsByTagName(e)[0];
          s.parentNode.insertBefore(t,s)}(window, document,'script',
          'https://connect.facebook.net/en_US/fbevents.js');
          fbq('init', ${pixelCode});
          fbq('track', 'PageView');
          `,
        }}
      />
      <noscript>
        <img
          height="1"
          width="1"
          style={{
            display: 'none',
          }}
          src={`https://www.facebook.com/tr?id=${pixelCode}&ev=PageView&noscript=1`}
        />
      </noscript>
    </>
  );
};

const Analytics = () => {
  const headersList = headers();
  const topLevelDomain = getTopLevelDomain(headersList);

  return (
    <>
      <GoogleTagManager topLevelDomain={topLevelDomain} />
      <MetaPixel />
      <ActiveCampaign />
      {topLevelDomain === DOMAINS.MAIN.topLevel && (
        <Script id="microsoftAds" strategy="afterInteractive">
          {`(function(w,d,t,r,u){var f,n,i;w[u]=w[u]||[],f=function(){var o={ti:"343092718"};o.q=w[u],w[u]=new UET(o),w[u].push("pageLoad")},n=d.createElement(t),n.src=r,n.async=1,n.onload=n.onreadystatechange=function(){var s=this.readyState;s&&s!=="loaded"&&s!=="complete"||(f(),n.onload=n.onreadystatechange=null)},i=d.getElementsByTagName(t)[0],i.parentNode.insertBefore(n,i)})(window,document,"script","//bat.bing.com/bat.js","uetq");`}
        </Script>
      )}
    </>
  );
};

export default Analytics;
