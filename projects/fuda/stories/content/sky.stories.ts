import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { FdBadge, FdSky } from '../../src/public-api';
import { text } from '../controls';

const meta: Meta = {
  title: 'Content/Sky',
  decorators: [moduleMetadata({ imports: [FdSky, FdBadge] })],
  parameters: { layout: 'fullscreen' },
  args: { heading: 'Wednesday', subheading: 'December 16', pills: true },
  argTypes: {
    heading: { ...text, description: 'Projected content, not an input' },
    subheading: { ...text, description: 'Projected content, not an input' },
    pills: { control: 'boolean', description: 'Projected pills (content, not an input)' },
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 420px">
        <fd-sky>
          <p style="margin: 0; font: 400 30px/36px var(--font-display)">{{ heading }}</p>
          <p style="margin: 0 0 12px; font: 700 16px/24px var(--font-text)">{{ subheading }}</p>
          @if (pills) {
            <div style="display: flex; flex-wrap: wrap; gap: 8px">
              <fd-badge>5 todos</fd-badge>
              <fd-badge tone="enji" soft icon="warning">2 late</fd-badge>
              <fd-badge tone="enji" soft icon="warning">1 alert</fd-badge>
            </div>
          }
        </fd-sky>
      </div>`,
  }),
};
export default meta;

// Same name as the component: Storybook then shows one sidebar entry, with no "Default" child.
export const Default: StoryObj = { name: 'Sky' };
