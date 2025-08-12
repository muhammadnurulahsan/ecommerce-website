import MainLayout from '@/layouts/MainLayout';
import { Providers } from '@/components/Providers';
import { getCategories } from '@/services/API/categories';
import { CATEGORIES, EXCHANGE_RATES } from '@/constants/api';
import { getProfile } from '@/services/API/auth/profile';
import 'yet-another-react-lightbox/styles.css';
import 'yet-another-react-lightbox/plugins/thumbnails.css';
import 'yet-another-react-lightbox/plugins/captions.css';
import WebSocketHandler from '@/components/websocket/WebSocketHandler';
import { getExchangeRates } from '@/services/API/exchange-rates';
import { getLayoutBasicData } from '@/utils/layout';
import { ConditionalWrapper } from '@/ui-kit/containers';
import { UseCategoriesReturnData } from '@/hooks/queries/useCategories';

export default async function Layout({
  children,
  hideMainLayout,
}: {
  children: React.ReactNode;
  hideMainLayout?: boolean;
}) {
  const { token, deviceType, userPreferencies, currencyBase } =
    getLayoutBasicData();

  const [profile, categories, exchangeRates, categoriesInNav] =
    await Promise.allSettled([
      token ? getProfile(token) : Promise.resolve(null),
      getCategories(),
      getExchangeRates(currencyBase),
      getCategories({ inNav: true }),
    ]);

  return (
    <Providers
      deviceType={deviceType}
      options={{
        swrProps: {
          fallback: {
            [CATEGORIES.LIST() satisfies string]:
              categories.status === 'fulfilled'
                ? ({
                    categories: categories?.value?.categories ?? [],
                    treeCategories: categories?.value?.treeCategories,
                  } satisfies UseCategoriesReturnData)
                : null,
            [CATEGORIES.LIST({ inNav: true }) satisfies string]:
              categoriesInNav.status === 'fulfilled'
                ? ({
                    categories: categoriesInNav?.value?.categories ?? [],
                    treeCategories:
                      categoriesInNav?.value?.treeCategories ?? [],
                  } satisfies UseCategoriesReturnData)
                : null,
            [EXCHANGE_RATES.RATES('USD') satisfies string]:
              exchangeRates.status === 'fulfilled'
                ? exchangeRates?.value
                : null,
          },
        },
        authProps: {
          token: token ?? null,
          profile: profile?.status === 'fulfilled' ? profile?.value : null,
        },
        preferencesProps: {
          country_code: userPreferencies?.country_code ?? null,
          currency_code: userPreferencies?.currency_code ?? null,
        },
        ...(exchangeRates.status === 'fulfilled' && {
          currencyConverterProps: {
            rates: exchangeRates.value.rates,
          },
        }),
      }}
    >
      <ConditionalWrapper
        condition={Boolean(hideMainLayout) === false}
        wrapper={(children) => <MainLayout>{children}</MainLayout>}
      >
        <>
          {children}
          <WebSocketHandler />
        </>
      </ConditionalWrapper>
    </Providers>
  );
}
