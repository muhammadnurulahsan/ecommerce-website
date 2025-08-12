import routes from '@/constants/routes';
import { getAccessTokenCookie } from '@/lib/cookies-ssr';
import { getBankInfo } from '@/services/API/seller/bankInfo';
import { getSellerProducts } from '@/services/API/seller/products';
import { getReturnPolicies } from '@/services/API/seller/return-policies';
import { getShippingProfiles } from '@/services/API/shipping-profiles';
import {
  Accordion,
  AccordionItem,
  AccordionSummary,
  AccordionDetails,
  AccordionExpandWrapper,
} from '@/ui-kit/accordions';
import { ContainedButton } from '@/ui-kit/buttons';
import { Typography } from '@/ui-kit/typography';
import { LinearProgress } from '@mui/material';
import { CaretDown, CheckCircle, Plus } from '@phosphor-icons/react/dist/ssr';
import Link from 'next/link';

interface Step {
  id: string;
  title: string;
  desc: string;
  completeStepUrl: string;
  completed: boolean;
  buttonTitle: string;
}

const StepItem = ({ step }: { step: Step }) => {
  const completed: boolean = step.completed;

  return (
    <AccordionItem value={step.id}>
      <AccordionSummary
        className="text-base/normal font-semibold text-grey-black"
        expandIcon={
          <AccordionExpandWrapper expandIconColor="secondary">
            <CaretDown size={18} />
          </AccordionExpandWrapper>
        }
      >
        <div className="flex items-center gap-2">
          <CheckCircle
            weight={completed ? 'fill' : 'bold'}
            className={completed ? 'text-success-main' : 'text-grey-dark'}
            size={18}
          />
          {step.title}
        </div>
      </AccordionSummary>
      <AccordionDetails disablePadding>
        <div className="flex flex-col gap-2 pb-4">
          <Typography className="text-xs/normal">{step.desc}</Typography>
          <div className="min-w-[200px]">
            <Link href={step.completeStepUrl} passHref legacyBehavior>
              <ContainedButton
                disabled={completed}
                className="min-h-0 px-3 py-2 text-xs/none"
                startIcon={<Plus size={12} weight="bold" />}
              >
                {step.buttonTitle}
              </ContainedButton>
            </Link>
          </div>
        </div>
      </AccordionDetails>
    </AccordionItem>
  );
};

const Steps = async () => {
  const token = getAccessTokenCookie();
  const [products, shippingProfiles, bankInfo, returnPolicies] =
    await Promise.allSettled([
      getSellerProducts(token),
      getShippingProfiles(token),
      getBankInfo(token),
      getReturnPolicies(token),
    ]);

  const steps: Step[] = [
    {
      id: 'bank-account',
      title: 'Connect your bank account',
      desc: 'Securely link your bank account to unlock seamless transactions.',
      completed: Boolean(
        bankInfo.status === 'fulfilled' && bankInfo.value.data.length,
      ),
      completeStepUrl: routes.SELLER_DASHBOARD.BANK_ACCOUNT,
      buttonTitle: 'Connect your bank account',
    },
    {
      id: 'shipping-profile',
      title: 'Add shipping profile',
      desc: 'Create shipping profile: Choose destinations, preferences, rates, and processing times for seamless deliveries.',
      completed: Boolean(
        shippingProfiles.status === 'fulfilled' &&
          shippingProfiles.value.length,
      ),
      completeStepUrl: routes.SELLER_DASHBOARD.SHIPPING.NEW,
      buttonTitle: 'Add shipping profile',
    },
    {
      id: 'return-policy',
      title: 'Add refund and return policy',
      desc: 'Simplify refunds and returns: Set policies for a seamless process and ensure customer satisfaction.',
      completeStepUrl: routes.SELLER_DASHBOARD.POLICY_SETTINGS,
      completed: Boolean(
        returnPolicies.status === 'fulfilled' && returnPolicies.value.length,
      ),
      buttonTitle: 'Add refund and return policy',
    },
    {
      id: 'add-product',
      title: 'Add your first product',
      desc: 'Add your first product seamlessly in just a few clicks for a strong start.',
      completeStepUrl: routes.SELLER_DASHBOARD.PRODUCTS.NEW,
      completed: Boolean(
        products.status === 'fulfilled' && products.value.length,
      ),
      buttonTitle: 'Add your first product',
    },
  ];

  const completedSteps = steps.filter((step) => step.completed).length;

  const isAllStepsCompleted = completedSteps === steps.length;

  if (isAllStepsCompleted) return null;

  return (
    <div className="mb-11 p-4 shadow-card md:p-6">
      <Accordion type="single">
        <AccordionItem value="setup" className="border-none">
          <AccordionSummary
            disableExpandIcon
            className="text-xl/normal font-semibold text-text-primary md:text-2xl/loose"
          >
            <div className="flex w-full flex-col gap-6">
              <div className="flex justify-between">
                Set up your account and make a profit
                <AccordionExpandWrapper expandIconColor="secondary">
                  <CaretDown size={18} />
                </AccordionExpandWrapper>
              </div>
              <div className="flex items-center gap-6 text-sm/none">
                {completedSteps} / {steps.length} completed
                <LinearProgress
                  className="h-2 w-24 rounded-full bg-grey-main"
                  color="success"
                  value={70}
                  variant="determinate"
                />
              </div>
            </div>
          </AccordionSummary>
          <AccordionDetails>
            <Accordion type="multiple">
              {steps.map((s) => (
                <StepItem step={s} key={s.id} />
              ))}
            </Accordion>
          </AccordionDetails>
        </AccordionItem>
      </Accordion>
    </div>
  );
};

export default Steps;
