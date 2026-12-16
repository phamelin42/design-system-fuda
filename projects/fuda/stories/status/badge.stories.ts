import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { FdBadge } from '../../src/public-api';
import { all, both, choice, pick, states, text } from '../controls';

const TONES = ['neutral', 'sakura', 'asagi', 'tokiwa', 'fuji', 'yamabuki', 'enji'] as const;

const meta: Meta = {
  title: 'Status/Badge',
  decorators: [moduleMetadata({ imports: [FdBadge] })],
  parameters: { layout: 'padded' },
  args: { label: 'Badge', tone: 'all', soft: 'both', icon: '' },
  argTypes: {
    label: { ...text, description: 'Projected content, not an input' },
    tone: all(TONES),
    icon: {
      ...choice(['', 'warning', 'check', 'info', 'share']),
      description: 'Decorative icon before the text',
    },
    soft: { ...both, description: 'Tinted `*-soft` background with colored text' },
  },
  render: (args) => ({
    props: { ...args, tones: pick(args['tone'], TONES), softStates: states(args['soft']) },
    template: `
      <div style="display: grid; gap: 16px">
        @for (s of softStates; track s) {
          <div style="display: flex; flex-wrap: wrap; gap: 12px">
            @for (t of tones; track t) {
              <fd-badge [tone]="t" [soft]="s" [icon]="icon || undefined">{{ label }}</fd-badge>
            }
          </div>
        }
        <div style="display: flex; flex-wrap: wrap; gap: 12px">
          <a fdBadge tone="tokiwa" soft icon="share" href="#">Open the list</a>
          <a fdBadge tone="asagi" soft href="#">Link pill</a>
        </div>
      </div>`,
  }),
};
export default meta;

// Same name as the component: Storybook then shows one sidebar entry, with no "Default" child.
export const Default: StoryObj = { name: 'Badge' };
