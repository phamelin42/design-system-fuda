import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { FdFab, FdIcon } from '../../src/public-api';
import { text } from '../controls';

const meta: Meta = {
  title: 'Actions/Fab',
  decorators: [moduleMetadata({ imports: [FdFab, FdIcon] })],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Floating action button, fixed at the bottom end of the screen. With a tab bar, set `--fd-fab-offset` to the bar height.',
      },
    },
  },
  args: { label: 'Add a task' },
  argTypes: {
    label: { ...text, description: 'Accessible name (`aria-label`), required' },
  },
  // The frame is the containing block of the fixed button (transform), so the capture shows it.
  render: (args) => ({
    props: args,
    template: `
      <div
        style="position: relative; height: 240px; transform: translateZ(0); border: 1px dashed var(--line-strong); overflow: hidden"
      >
        <button fdFab [label]="label"><svg fdIcon="plus"></svg></button>
      </div>`,
  }),
};
export default meta;

// Same name as the component: Storybook then shows one sidebar entry, with no "Default" child.
export const Default: StoryObj = { name: 'Fab' };
