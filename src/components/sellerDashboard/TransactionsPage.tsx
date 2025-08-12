import * as yup from 'yup';
import NextLink from 'next/link';
import routes from '@/constants/routes';
import { Balance } from '@/types/balance';
import {
  DataGridColDef,
  DataGridLabel,
  DataGridLabelProps,
  MobileDataTable,
  NewDataTable,
} from '@/ui-kit/tables';
import { Plus } from '@phosphor-icons/react';
import { Transaction } from '@/types/transactions';
import { SellerPayout } from '@/types/sellerPayout';
import { yupResolver } from '@hookform/resolvers/yup';
import { useEffect, useMemo, useState } from 'react';
import { formatPrice, getCurrencySymbol } from '@/utils/currency';
import {
  Control,
  SubmitHandler,
  UseFormSetValue,
  useForm,
} from 'react-hook-form';
import ControlledFormInput from '../hookForm/ControlledFormInput';
import { showSuccessSnackbar } from '@/hooks/stores/useGlobalSnackbar';
import { GetSellerBalanceResponse } from '@/services/API/seller/balance';
import { GetSellerTransactionsResponse } from '@/services/API/transactions';
import { requestPayout } from '@/services/API/payouts';
import { ContainedButton, OutlinedButton } from '@/ui-kit/buttons';
import {
  ConditionalWrapper,
  ModalCardContainer,
  ModalContainer,
} from '@/ui-kit/containers';
import { ControlledFormSelect } from '../hookForm/ControlledFormSelect';
import { MenuItem } from '@/ui-kit/menu';
import { useSellerBankAccounts } from '@/hooks/queries/seller/useSellerBankAccounts';
import useCountries from '@/hooks/queries/useCountries';
import { getCountryFromList } from '@/utils/countries';
import { handleRequestError } from '@/lib/request-error';
import { Tooltip } from '@/ui-kit/tooltips';
import { formatStatus } from '@/utils/format-status';
import { Link, Typography } from '@/ui-kit/typography';
import { formatTableDate } from '@/utils/formatters';
import dayjs from 'dayjs';

interface TransactionsPageProps {
  transactions: GetSellerTransactionsResponse;
  balance: GetSellerBalanceResponse;
  payouts: SellerPayout[];
}

interface RequestPayoutModalProps {
  open: boolean;
  onClose: () => void;
  availableBalance: Balance;
}

interface FormValues {
  amount: number;
  currency: string;
  bankId: string;
}

const tabs = [
  { title: 'All Transactions', value: '1' },
  {
    title: 'All Payouts',
    value: '2',
  },
];

const PayoutModalBankAccountField = ({
  control,
  setValue,
}: {
  control: Control<FormValues>;
  setValue: UseFormSetValue<FormValues>;
}) => {
  const { bankAccounts } = useSellerBankAccounts();
  const { countries } = useCountries();

  useEffect(() => {
    if (bankAccounts) {
      setValue(
        'bankId',
        bankAccounts?.find(
          (bank) =>
            bank.profile_default_for_currency || bank.default_for_currency,
        )?.id || '',
      );
    }
  }, [bankAccounts, setValue]);

  return (
    <div>
      <ControlledFormSelect
        id="bank"
        label="Bank Account"
        control={control}
        name="bankId"
        SelectProps={{
          displayEmpty: true,
        }}
      >
        <MenuItem value="" disabled>
          Select a bank account
        </MenuItem>
        {bankAccounts?.map((bank) => {
          const foundCountry = getCountryFromList(
            countries || [],
            bank.country,
          );
          return (
            <MenuItem
              key={bank.id}
              value={bank.id}
              disabled={
                bank.status === 'errored' ||
                bank.status === 'verification_failed'
              }
            >
              <span className="flex items-center">
                {foundCountry && (
                  <span
                    role="img"
                    className="mr-4"
                    aria-label={foundCountry?.name}
                  >
                    {foundCountry?.emoji}
                  </span>
                )}

                <span>
                  {bank.bank_name} - {bank.last4} -{' '}
                  {bank.currency?.toUpperCase()}
                </span>
              </span>
            </MenuItem>
          );
        })}
      </ControlledFormSelect>
    </div>
  );
};

const RequestPayoutModal = ({
  open,
  onClose,
  availableBalance,
}: RequestPayoutModalProps) => {
  const amount = availableBalance.amount ? availableBalance.amount / 100 : 0;

  const hasNotAvailableBalance = amount <= 0;
  const formattedAmount = useMemo(
    () =>
      formatPrice(amount, {
        locale: false,
        currency: availableBalance.currency,
        shouldRound: false,
      }),
    [availableBalance.currency, amount],
  );
  const schema = yup.object({
    amount: yup
      .number()
      .transform((value) => (isNaN(value) ? undefined : value))
      .required('Please enter an amount')
      .positive('Please enter an amount greater than 0')
      .max(
        amount,
        `Please enter an amount less than or equal to your available balance ${formattedAmount}`,
      ),
    currency: yup.string().required('Please select a currency'),
    bankId: yup.string().required('Please select a bank account'),
  });

  const {
    control,
    formState: { isSubmitting },
    handleSubmit,
    watch,
    setValue,
  } = useForm<FormValues>({
    defaultValues: {
      amount,
      currency: availableBalance.currency,
      bankId: '',
    },
    resolver: yupResolver(schema),
  });

  const currency = watch('currency');

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    try {
      const res = await requestPayout({
        amount: data.amount,
        currency: data.currency,
        bankAccountId: data.bankId,
      });
      showSuccessSnackbar(res.message);
      onClose();
    } catch (error) {
      handleRequestError(error);
    }
  };

  return (
    <ModalContainer open={open} onClose={onClose}>
      <ModalCardContainer
        title="Request Payout"
        subTitle={
          <span>
            Available Balance:{' '}
            <span className={hasNotAvailableBalance ? 'text-error-main' : ''}>
              {formattedAmount}
            </span>
            {hasNotAvailableBalance ? (
              <>
                <br />
                <span className="text-error-main">
                  You don&apos;t have any available balance to request payout
                </span>
              </>
            ) : null}
          </span>
        }
      >
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex h-full flex-col gap-8 pt-6"
        >
          <div className="flex flex-col gap-4">
            <div>
              <ControlledFormInput
                label="Amount"
                type="number"
                control={control}
                name="amount"
                placeholder="Enter amount"
                startAdornment={
                  <div className="flex items-center">
                    {currency &&
                      getCurrencySymbol({ locale: 'en-US', currency })}
                  </div>
                }
              />
            </div>
            <PayoutModalBankAccountField
              control={control}
              setValue={setValue}
            />
          </div>
          <div className="mt-auto flex gap-4 md:gap-6">
            <ContainedButton
              type="submit"
              fullWidth
              size="large"
              loading={isSubmitting}
              disabled={hasNotAvailableBalance}
            >
              Confirm
            </ContainedButton>

            <OutlinedButton fullWidth onClick={onClose} size="large">
              Cancel
            </OutlinedButton>
          </div>
        </form>
      </ModalCardContainer>
    </ModalContainer>
  );
};

const getTransactionStatusData = (transaction: Transaction) => {
  let status = '';
  let statusColor: DataGridLabelProps['color'];
  const hasRefunds = transaction.amountRefunded > 0;
  const isFullyRefunded = transaction.amountRefunded === transaction.amount;

  if (!hasRefunds && transaction.status === 'failed') {
    status = 'Failed';
    statusColor = 'error';
  }
  if (!hasRefunds && transaction.status === 'pending') {
    status = 'Pending payment';
    statusColor = 'warning';
  }
  if (!hasRefunds && transaction.status === 'succeeded') {
    status = 'Paid';
    statusColor = 'success';
  }

  if (hasRefunds && !isFullyRefunded) {
    status = 'Partially refunded';
    statusColor = 'warning';
  } else if (hasRefunds && isFullyRefunded) {
    status = 'Refunded';
    statusColor = 'error';
  }

  return {
    status,
    statusColor,
  };
};

const COLUMN_IDS = {
  payouts: 'payoutId',
  transactions: 'transactionId',
};

const getTransactionStatusCell = (data: Transaction) => {
  const { status, statusColor } = getTransactionStatusData(data);

  return <DataGridLabel text={formatStatus(status)} color={statusColor} />;
};

const transactionColumns: DataGridColDef<Transaction>[] = [
  {
    accessorFn: (row) => row?.orderNumber || row?.orderId,
    id: COLUMN_IDS.transactions,
    header: 'Order Number',
    size: 150,
    meta: {
      mobileColSpan: 2,
      mobileHideLabel: true,
    },
    cell: ({ row, getValue }) => {
      const transactionStatus = getTransactionStatusData(row.original);
      return (
        <div className="flex flex-col gap-1">
          <NextLink
            href={routes.SELLER_DASHBOARD.ORDERS.INFO(row.original.orderId)}
            passHref
            legacyBehavior
          >
            <Link className="font-semibold text-text-primary">
              #{getValue() as string}
            </Link>
          </NextLink>
          <div className="md:hidden">
            <div className="absolute right-0 top-0">
              <DataGridLabel
                text={transactionStatus.status}
                color={transactionStatus.statusColor}
              />
            </div>
            {formatTableDate(row.original.created)}
          </div>
        </div>
      );
    },
  },
  {
    id: 'date',
    accessorFn: (row) => row.created,
    header: 'Date',
    cell: ({ row }) => formatTableDate(row.original.created),
  },
  {
    accessorFn: (row) => row.amount / 100,
    header: 'Total Price',
    cell: (params) => {
      const amount = params.getValue() as number;
      return (
        <Typography className="font-semibold" variant="inherit">
          {formatPrice(amount, {
            currency: params.row.original.currency,
            currencyDisplay: 'narrowSymbol',
            shouldRound: false,
          })}
        </Typography>
      );
    },
  },
  {
    accessorFn: (row) => (row.amount - row.amountRefunded - row.fees) / 100,
    header: 'Earned',
    cell: (params) => {
      const amount = params.getValue() as number;
      return (
        <Typography className="font-semibold" variant="inherit">
          {formatPrice(amount, {
            currency: params.row.original.currency,
            currencyDisplay: 'narrowSymbol',
            shouldRound: false,
          })}
        </Typography>
      );
    },
  },
  {
    accessorFn: (row) => row.amountRefunded / 100,
    header: 'Refund',
    cell: (params) => {
      const refundedAmount = params.getValue() as number;
      const formattedRefundedAmount = formatPrice(refundedAmount, {
        currencyDisplay: 'narrowSymbol',
        currency: params.row.original.currency,
        shouldRound: false,
      });

      return (
        <Typography className="font-semibold" variant="inherit">
          {formattedRefundedAmount}
        </Typography>
      );
    },
  },
  {
    accessorFn: (row) => row.fees / 100,
    header: 'Fees',
    cell: (params) => {
      const fees = params.getValue() as number;
      const formattedFees = formatPrice(fees, {
        currencyDisplay: 'narrowSymbol',
        currency: params.row.original.currency,
        shouldRound: false,
      });

      return (
        <Typography className="font-semibold" variant="inherit">
          -{formattedFees}
        </Typography>
      );
    },
  },
  {
    accessorFn: (row) => {
      const { status } = getTransactionStatusData(row);
      return status;
    },
    header: 'Status',
    id: 'status',
    cell: ({ row }) => getTransactionStatusCell(row.original),
  },
];

const mobileTransactionColumns: DataGridColDef<Transaction>[] =
  transactionColumns.filter((c) => c.id !== 'status' && c.id !== 'date');

const payoutsColumns: DataGridColDef<SellerPayout>[] = [
  {
    id: COLUMN_IDS.payouts,
    header: 'ID',
    meta: { flex: 1 },
    accessorFn: (row) => row.id?.toString(),
    cell: (params) => (
      <Typography className="font-semibold" variant="inherit">
        #{params.getValue<string>()}
      </Typography>
    ),
  },
  {
    id: 'amount',
    header: 'Amount',
    meta: { flex: 1 },
    accessorFn: (row) => row.amount,
    cell: (params) => (
      <Typography className="font-semibold" variant="inherit">
        {formatPrice(params.getValue() as number, {
          currency: params.row.original.currency,
          currencyDisplay: 'narrowSymbol',
          shouldRound: false,
        })}
      </Typography>
    ),
  },
  {
    id: 'currency',
    header: 'Currency',
    meta: { flex: 1 },
    accessorFn: (row) => row.currency,
    cell: (params) => (
      <Typography className="font-semibold" variant="inherit">
        {(params.getValue() as string)?.toUpperCase()}
      </Typography>
    ),
  },
  {
    id: 'status',
    header: 'Status',
    meta: { flex: 1 },
    accessorFn: (row) => row.status,
    cell: (params) => {
      const value = params.row.original.status;
      let statusColor: DataGridLabelProps['color'] = 'default';

      switch (value) {
        case 'PENDING':
          statusColor = 'warning';
          break;
        case 'CONFIRMED':
          statusColor = 'success';
          break;
        case 'CANCELLED':
        case 'REJECTED':
          statusColor = 'error';
          break;
      }

      return <DataGridLabel text={formatStatus(value)} color={statusColor} />;
    },
  },
  {
    id: 'arrivalDate',
    header: 'Arrival Date',
    meta: { flex: 1 },

    accessorFn: (row) => row.arrivalDate,
    cell: ({ getValue }) => {
      const value = getValue<Date>();
      return value ? formatTableDate(value) : '';
    },
  },
  {
    id: 'confirmedAt',
    header: 'Confirmed/Rejected Date',
    meta: { flex: 1 },
    accessorFn: (row) => {
      const date: Date | null = row.confirmedAt ?? row.rejectedAt;
      return date;
    },
    cell: ({ getValue }) => {
      const value = getValue<Date>();
      return value ? formatTableDate(value) : '';
    },
  },
];

const DateIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    fill="none"
    viewBox="0 0 24 24"
  >
    <path
      stroke="#5F59FF"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="M19.5 3.75h-15a.75.75 0 00-.75.75v15c0 .414.336.75.75.75h15a.75.75 0 00.75-.75v-15a.75.75 0 00-.75-.75zM16.5 2.25v3M7.5 2.25v3M3.75 8.25h16.5"
    ></path>
    <path
      stroke="#5F59FF"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="M11 13.125L13 12v4.875"
    ></path>
  </svg>
);

const RequestPayoutAnnouncement = ({
  balance,
}: Pick<TransactionsPageProps, 'balance'>) => {
  const [openPayout, setOpenPayout] = useState(false);
  const availableBalance = useMemo(
    () =>
      balance?.available.find((b) => b.amount !== 0) || balance?.available?.[0],
    [balance],
  );

  return (
    <>
      <RequestPayoutModal
        open={openPayout}
        onClose={() => setOpenPayout(false)}
        availableBalance={availableBalance}
      />
      <div className="flex flex-col justify-between gap-4 bg-white px-6 py-4 shadow-card md:flex-row md:items-center">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center rounded-full bg-grey-light p-3">
              <DateIcon />
            </div>

            <div>
              <Typography className="text-base/tight font-semibold md:text-lg">
                Happy{' '}
                <span className="text-primary-main">
                  {dayjs().format('dddd')}!
                </span>{' '}
                Payouts only once a week!
              </Typography>
              <Typography className="hidden text-sm/normal md:block">
                Each payout needs 2-3 business days for processing before
                reflecting in your bank account.
              </Typography>
            </div>
          </div>
          <Typography className="mt-2 text-xs/normal md:hidden">
            Each payout needs 2-3 business days for processing before reflecting
            in your bank account.
          </Typography>
        </div>

        <ConditionalWrapper
          condition={availableBalance?.amount === 0}
          wrapper={(c) => (
            <Tooltip title="There's no active balance available for payout at the moment.">
              <div>{c}</div>
            </Tooltip>
          )}
        >
          <ContainedButton
            disabled={availableBalance?.amount === 0}
            endIcon={<Plus size={18} />}
            onClick={() => setOpenPayout(true)}
            className="w-full md:w-fit"
          >
            Request Payout
          </ContainedButton>
        </ConditionalWrapper>
      </div>
    </>
  );
};

export const TransactionsPage = ({
  transactions,
  balance,
  payouts,
}: TransactionsPageProps) => {
  const [value, setValue] = useState('1');
  const handleChange = (newValue: string) => {
    setValue(newValue);
  };

  return (
    <>
      <div className="space-y-7">
        <RequestPayoutAnnouncement balance={balance} />
        <div className="mb-10">
          {value === '1' ? (
            <>
              <NewDataTable
                columns={transactionColumns}
                data={transactions?.data}
                hideOnMobile
                getRowHeight={() => 60}
                tableHeight={600}
                tabs={tabs}
                tabsValue={value}
                onTabChange={handleChange}
                containerVariant="shadow"
                enableRowSelection={false}
              />
              <MobileDataTable
                columnNumber={2}
                columns={mobileTransactionColumns}
                data={transactions?.data}
                tabs={tabs}
                tabsValue={value}
                onTabChange={handleChange}
                containerVariant="shadow"
              />
            </>
          ) : (
            <>
              <NewDataTable
                columns={payoutsColumns}
                data={payouts}
                hideOnMobile
                getRowHeight={() => 60}
                tableHeight={600}
                tabs={tabs}
                tabsValue={value}
                onTabChange={handleChange}
                containerVariant="shadow"
              />
              <MobileDataTable
                columnNumber={2}
                columns={payoutsColumns}
                data={payouts}
                tabs={tabs}
                tabsValue={value}
                onTabChange={handleChange}
                containerVariant="shadow"
              />
            </>
          )}
        </div>
      </div>
    </>
  );
};
