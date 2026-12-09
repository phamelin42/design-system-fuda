import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { FdButton, FdIcon, FdIconButton, FdTooltip } from '../../src/public-api';
import { all, pick, text } from '../controls';

const PLACEMENTS = ['top', 'right', 'bottom', 'left'] as const;

const meta: Meta = {
  title: 'Overlays/Tooltip',
  parameters: {
    docs: {
      description: {
        component:
          "Recommended import: `import { FdTooltip } from '@phamelin/fuda/tooltip'` (also re-exported by `@phamelin/fuda`). `button[fdIconButton]` already carries the tooltip, so any app using icon buttons loads `@angular/cdk/overlay` anyway.",
      },
    },
  },
  decorators: [moduleMetadata({ imports: [FdTooltip, FdButton, FdIconButton, FdIcon] })],
  args: { text: 'Share the notebook', placement: 'all' },
  argTypes: {
    text: {
      ...text,
      description: '`fdTooltip`: shown after 400 ms on hover, immediately on keyboard focus',
    },
    placement: {
      ...all(PLACEMENTS),
      description: 'Flips automatically when it would leave the screen',
    },
  },
  render: (args) => ({
    props: { ...args, placements: pick(args['placement'], PLACEMENTS) },
    template: `
      <div style="display: flex; gap: 16px; align-items: center; padding: 64px 96px">
        @for (p of placements; track p) {
          <button fdButton [fdTooltip]="text" [placement]="p">{{ p }}</button>
        }
        <button fdIconButton label="Icon buttons use their label as tooltip"><svg fdIcon="info"></svg></button>
      </div>`,
  }),
};
export default meta;

// Same name as the component: Storybook then shows one sidebar entry, with no "Default" child.
export const Default: StoryObj = { name: 'Tooltip' };
