import { ButtonBase } from '../buttons';

export const DataTableTabs = ({
  tabs,
  value,
  onTabChange,
}: {
  tabs?: {
    title: string;
    value: string;
  }[];

  value?: string;
  onTabChange?: (value: string) => void;
}) => {
  if (!tabs?.length) return null;

  return (
    <div className="flex justify-between gap-6 border-b border-solid border-grey-main px-3 pb-0 pt-6 md:justify-start md:px-6">
      {tabs?.map((tab) => {
        const isSelected = Boolean(value === tab.value || tabs.length === 1);
        return (
          <ButtonBase
            key={tab.value}
            className={`border-b border-solid pb-4 text-base font-semibold md:text-lg ${
              isSelected
                ? 'border-primary-main text-text-primary'
                : 'border-transparent text-text-secondary'
            }`}
            onClick={() => {
              if (isSelected) return;
              onTabChange?.(tab.value);
            }}
          >
            {tab.title}
          </ButtonBase>
        );
      })}
    </div>
  );
};
