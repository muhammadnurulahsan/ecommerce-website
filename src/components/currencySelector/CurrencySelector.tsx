'use client';
import { Check } from '@phosphor-icons/react/dist/ssr';
import { Menu, MenuItem } from '@/ui-kit/menu';
import useMenu from '@/hooks/useMenu';
import { ReactNode, useMemo } from 'react';
import { useActualCurrency } from '@/hooks/stores/useUserPreferencesStore';
import { DOMAINS } from '@/constants/domains';
import { usePathname } from 'next/navigation';
import { Button } from '@/ui-kit/buttons';
import { Typography } from '@/ui-kit/typography';
import { cx } from 'cva';

const CurrencyText = ({
  children,
  selected,
}: {
  children: ReactNode;
  selected: boolean;
}) => {
  return (
    <Typography
      className={`text-sm font-normal leading-4 ${
        selected ? 'text-text-primary' : 'text-text-secondary'
      }`}
    >
      {children}
    </Typography>
  );
};

const DROPDOWN_ITEMS = [
  {
    name: 'United States (USD)',
    icon: '🇺🇸 ',
    currency: DOMAINS.MAIN.currency,
    domain: DOMAINS.MAIN.url,
  },
  {
    name: 'Canada (CAD)',
    icon: '🇨🇦',
    currency: DOMAINS.CANADA.currency,
    domain: DOMAINS.CANADA.url,
  },
  {
    name: 'United Kingdom (GBP)',
    icon: '🇬🇧',
    currency: DOMAINS.UK.currency,
    domain: DOMAINS.UK.url,
  },
];

const CurrencySelector = ({ variant }: { variant?: 'mobile' | 'desktop' }) => {
  const actualCurrency = useActualCurrency();
  const pathname = usePathname();
  const { open, handleClick, handleClose, menuAria, buttonAria, anchorEl } =
    useMenu();

  const selected = useMemo(() => {
    return DROPDOWN_ITEMS.find(
      (i) => i.currency.toUpperCase() === actualCurrency?.toUpperCase(),
    );
  }, [actualCurrency]);

  return (
    <>
      <Button
        onClick={handleClick}
        {...buttonAria}
        className={cx(
          'min-h-0 justify-start',
          variant === 'desktop' && 'w-auto p-0',
          variant === 'mobile' && 'w-full px-4 py-2',
        )}
      >
        {selected && (
          <>
            <span role="img">{selected.icon}</span>
            <CurrencyText selected={!!selected}>{selected.name}</CurrencyText>
          </>
        )}
      </Button>

      <Menu
        sx={{
          width: {
            md: '270px',
            xs: '100%',
          },
        }}
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        transformOrigin={{
          vertical: -4,
          horizontal: 0,
        }}
        {...menuAria}
      >
        {DROPDOWN_ITEMS.map(({ currency, name, icon, domain }) => {
          const isSelected = selected?.currency === currency;
          const href = new URL(domain);
          href.pathname = pathname;

          return (
            <MenuItem key={currency} divider href={href}>
              <span role="img">{icon}</span>
              <div className="flex w-full items-center justify-between">
                <CurrencyText selected={isSelected}>{name}</CurrencyText>
                {isSelected && (
                  <Check
                    size={18}
                    className="text-primary-main"
                    weight="bold"
                  />
                )}
              </div>
            </MenuItem>
          );
        })}
      </Menu>
    </>
  );
};
export default CurrencySelector;
