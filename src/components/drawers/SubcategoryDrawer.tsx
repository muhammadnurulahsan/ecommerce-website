import { Drawer } from '@mui/material';
import { ButtonBase } from '@/ui-kit/buttons';
import { TreeCategory } from '@/types/categories';
import { ArrowLeft, CaretDown } from '@phosphor-icons/react/dist/ssr';
import NextLink from 'next/link';
import routes from '@/constants/routes';
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  AccordionItem,
} from '@/ui-kit/accordions';

interface SubcategoryDrawerProps {
  isOpen: boolean;
  subcategories: TreeCategory[];
  onClose: () => void;
}

// The categories without children will go last place
const sortByChildren = (a: TreeCategory, b: TreeCategory) => {
  if (a.children?.length && !b.children?.length) {
    return -1;
  } else {
    return 1;
  }
};

const SubcategoryDrawer: React.FC<SubcategoryDrawerProps> = ({
  isOpen,
  subcategories,
  onClose,
}) => {
  const sorted = subcategories.sort(sortByChildren);
  return (
    <Drawer
      anchor="right"
      open={isOpen}
      onClose={onClose}
      hideBackdrop
      sx={{
        '& > .MuiPaper-root ': {
          width: '100%',
          padding: '0 16px',
        },
      }}
    >
      <div className="toolbar" />
      <ButtonBase
        onClick={onClose}
        className="my-6 justify-start gap-2 text-base/none font-semibold"
      >
        <ArrowLeft size={14} />
        Catalog
      </ButtonBase>
      <Accordion type="single">
        <ul className="flex flex-col gap-6">
          {sorted.map((subcategory) => (
            <li className="block" key={subcategory.name}>
              {subcategory?.children?.length ? (
                <AccordionItem value={subcategory.name}>
                  <AccordionSummary
                    expandIcon={<CaretDown size={14} />}
                    expandRotation="right-to-down"
                  >
                    {subcategory.name}
                  </AccordionSummary>
                  <AccordionDetails>
                    <ul className="flex flex-col">
                      {subcategory?.children?.map((child) => (
                        <li key={child.id}>
                          <ButtonBase asChild className="block py-2">
                            <NextLink href={routes.CATEGORIES.INFO(child.name)}>
                              {child.name}
                            </NextLink>
                          </ButtonBase>
                        </li>
                      ))}
                    </ul>
                  </AccordionDetails>
                </AccordionItem>
              ) : (
                <ButtonBase asChild className="block py-2">
                  <NextLink href={routes.CATEGORIES.INFO(subcategory.name)}>
                    {subcategory.name}
                  </NextLink>
                </ButtonBase>
              )}
            </li>
          ))}
        </ul>
      </Accordion>
    </Drawer>
  );
};

export default SubcategoryDrawer;
