import { Typography } from '@/ui-kit/typography';
import { ReactNode } from 'react';

interface Card {
  title: string;
  value: ReactNode;
  icon?: ReactNode;
}

interface DashboardStatsCardsProps {
  cards: Card[];
}

const DashboardStatsCard = ({ icon, title, value }: Card) => {
  return (
    <div className="flex h-full w-full min-w-fit max-w-[150px] flex-none flex-col gap-2 rounded-[10px] bg-white p-4 shadow-card md:w-auto md:max-w-none md:flex-1 md:gap-4 md:p-6">
      <div className="flex items-center gap-2">
        {icon && <div className="text-primary-main">{icon}</div>}
        <Typography className="whitespace-nowrap text-base font-medium text-text-primary">
          {title}
        </Typography>
      </div>

      <Typography className="text-4xl font-medium text-text-primary">
        {value}
      </Typography>
    </div>
  );
};

const DashboardStatsCards = ({ cards }: DashboardStatsCardsProps) => {
  return (
    <div className="flex gap-4 overflow-auto scrollbar-hide md:gap-7">
      {cards.map((card) => (
        <DashboardStatsCard {...card} key={card.title} />
      ))}
    </div>
  );
};

export default DashboardStatsCards;
