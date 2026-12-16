import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { FdBadge, FdIcon, FdLink, FdSection } from '../../src/public-api';
import { all, bool, choice, pick, text } from '../controls';

const TONES = ['sakura', 'yamabuki', 'tokiwa', 'asagi', 'enji', 'fuji'] as const;
const ICONS = ['', 'checklist', 'meal', 'thermometer', 'message', 'home', 'star'];

// Every example takes its inputs from the Controls panel; `tone` shows one section per tone unless one is picked.
const meta: Meta = {
  title: 'Content/Section',
  decorators: [moduleMetadata({ imports: [FdSection, FdBadge, FdIcon, FdLink] })],
  parameters: { layout: 'padded' },
  args: {
    heading: 'Todos',
    tone: 'all',
    icon: 'checklist',
    level: '2',
    count: 5,
    countLabel: '5 todos',
    padded: false,
    action: 'All',
  },
  argTypes: {
    heading: { ...text, description: 'Heading text; it also names the region' },
    tone: all(TONES),
    icon: { ...choice(ICONS), description: 'Decorative icon before the title; empty for none' },
    level: {
      ...choice(['2', '3', '4', '5', '6']),
      description: 'Heading level, to skip none in the page outline',
    },
    count: { control: 'number', description: 'Item count, shown as a pill; empty to hide' },
    countLabel: { ...text, description: 'Read instead of the number (`5 todos`)' },
    padded: { ...bool, description: 'Inner margin of the body, for free text' },
    action: { ...text, description: '`slot="action"`, a link in the header; empty for none' },
  },
  render: (args) => ({
    props: { ...args, tones: pick(args['tone'], TONES), icon: args['icon'] || undefined },
    template: `
      <div style="display: grid; gap: 16px; max-width: 420px">
        @for (t of tones; track t) {
          <section fdSection [heading]="heading" [tone]="t" [icon]="icon" [level]="level" [count]="count" [countLabel]="countLabel || undefined" [padded]="padded">
            @if (action) {
              <a fdLink slot="action" href="#">{{ action }} <svg fdIcon="chevron-right"></svg></a>
            }
            @if (padded) {
              Call the plumber, then book the dentist.
            } @else {
              <a class="fd-row" href="#">Call the plumber</a>
              <button class="fd-row" type="button">Buy bread <fd-badge tone="enji" soft icon="warning">Late</fd-badge></button>
              <div class="fd-row">Replace the hallway bulb</div>
            }
          </section>
        }
      </div>`,
  }),
};
export default meta;

// Same name as the component: Storybook then shows one sidebar entry, with no "Default" child.
export const Default: StoryObj = { name: 'Section' };
