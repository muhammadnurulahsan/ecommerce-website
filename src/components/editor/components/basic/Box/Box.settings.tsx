import { Accordion } from '@/ui-kit/accordions';
import { DefaultSettings } from '../../settings/DefaultSettings';

export const BoxSettings = () => {
  return (
    <div>
      <Accordion type="multiple">
        <DefaultSettings />
      </Accordion>
    </div>
  );
};
