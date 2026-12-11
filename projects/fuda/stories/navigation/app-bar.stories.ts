import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { FdAppBar, FdIcon, FdIconButton } from '../../src/public-api';
import { text } from '../controls';

const meta: Meta = {
  title: 'Navigation/AppBar',
  decorators: [moduleMetadata({ imports: [FdAppBar, FdIcon, FdIconButton] })],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Page title bar, sticky at the top: `slot="start"` (back button), the title (default content, an `<h1>` or text, wraps between words, two lines at most, with an ellipsis beyond; the bar grows with the text and its height is not constant) and `slot="actions"`. It has no input. Cutout margins: `--fd-safe-top`, `--fd-safe-left` and `--fd-safe-right` (default `env(safe-area-inset-*)`) keep the bar out of the notch and the system bars, in landscape too.',
      },
    },
  },
  args: { title: 'Weekly meal plan for the whole household in Kyoto' },
  argTypes: {
    title: { ...text, description: 'Projected content, not an input' },
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: grid; gap: 24px">
        @for (width of ['100%', '360px']; track width) {
          <div [style.width]="width" style="border: 1px dashed var(--line-strong)">
            <fd-app-bar>
              <button slot="start" fdIconButton label="Back"><svg fdIcon="arrow-left"></svg></button>
              <h1>{{ title }}</h1>
              <button slot="actions" fdIconButton label="Search"><svg fdIcon="search"></svg></button>
              <button slot="actions" fdIconButton label="Settings"><svg fdIcon="settings"></svg></button>
            </fd-app-bar>
          </div>
        }
      </div>`,
  }),
};
export default meta;

// Same name as the component: Storybook then shows one sidebar entry, with no "Default" child.
export const Default: StoryObj = { name: 'AppBar' };
