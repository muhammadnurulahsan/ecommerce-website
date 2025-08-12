import type { Meta, StoryObj } from '@storybook/react';

import { Accordion } from './Accordion';
import { AccordionItem } from './AccordionItem';
import { AccordionDetails } from './AccordionDetails';
import { AccordionSummary } from './AccordionSummary';
import { Typography } from '../typography';

const meta: Meta = {
  component: (args) => {
    return (
      <Accordion type="single" {...args}>
        <AccordionItem value="1">
          <AccordionSummary>
            <Typography>Accordion 1</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Typography>Accordion 1 details</Typography>
          </AccordionDetails>
        </AccordionItem>
        <AccordionItem value="2">
          <AccordionSummary>
            <Typography>Accordion 2</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Typography>Accordion 2 details</Typography>
          </AccordionDetails>
        </AccordionItem>
        <AccordionItem value="3">
          <AccordionSummary>
            <Typography>Accordion 3</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Typography>Accordion 3 details</Typography>
          </AccordionDetails>
        </AccordionItem>
      </Accordion>
    );
  },
};

export default meta;
type Story = StoryObj<typeof Accordion>;

/*
 *👇 Render functions are a framework specific feature to allow you control on how the component renders.
 * See https://storybook.js.org/docs/react/api/csf
 * to learn how to use render functions.
 */
export const Default: Story = {};
