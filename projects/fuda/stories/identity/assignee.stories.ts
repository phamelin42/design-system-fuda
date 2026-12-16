import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { FdAssignee } from '../../src/public-api';
import { all, pick, text } from '../controls';

const TONES = ['fuji', 'asagi'] as const;

const meta: Meta = {
  title: 'Identity/Assignee',
  decorators: [moduleMetadata({ imports: [FdAssignee] })],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Who a task is assigned to: the initial in a round, then the name written out (colour is only a reinforcement). Not interactive; for a filter use a toggle `fd-chip`. `tone` tells two people apart side by side.',
      },
    },
  },
  args: { name: 'Camille', tone: 'all' },
  argTypes: {
    name: { ...text, description: 'Person name, written next to the initial' },
    tone: { ...all(TONES), description: 'Colour of the round' },
  },
  render: (args) => ({
    props: { ...args, tones: pick(args['tone'], TONES) },
    template: `
      <div style="display: grid; gap: 12px; justify-items: start">
        @for (t of tones; track t) {
          <fd-assignee [name]="name" [tone]="t" />
        }
        <fd-assignee name="Élodie-Marguerite de Montmorency-Beaumont-Lacroix" />
      </div>`,
  }),
};
export default meta;

// Same name as the component: Storybook then shows one sidebar entry, with no "Default" child.
export const Default: StoryObj = { name: 'Assignee' };
