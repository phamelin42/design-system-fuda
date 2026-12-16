import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { FdGauge } from '../../src/public-api';
import { text } from '../controls';

const meta: Meta = {
  title: 'Status/Gauge',
  decorators: [moduleMetadata({ imports: [FdGauge] })],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A measure towards a goal at a glance: a room temperature towards its setpoint. A `mizu` bar (the value) and a marker (`target`) on a scale from `min` to `max`. For "towards", `max` is the target and the marker ends the bar; for "around", a wider scale puts it in the middle. It shows no number (the app writes it large beside it) and is an image to screen readers: `label` says it all. For a duration, see `fd-progress`.',
      },
    },
  },
  args: { value: 19.5, target: 21, min: 10, max: 21, label: '19.5 ℃ out of 21 ℃ requested' },
  argTypes: {
    value: { control: 'number', description: 'The measure' },
    target: { control: 'number', description: 'The goal (marker); unset: no marker' },
    min: { control: 'number', description: 'Start of the scale' },
    max: { control: 'number', description: 'End of the scale' },
    label: {
      ...text,
      description: 'Full sentence read by screen readers, value and goal included',
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: grid; gap: 24px; width: 360px">
        <fd-gauge [value]="value" [target]="target" [min]="min" [max]="max" [label]="label" />
        <fd-gauge [value]="15" [target]="18" [min]="10" [max]="20" label="15 ℃, goal 18 ℃ (scale 10 to 20)" />
        <fd-gauge [value]="20" [max]="20" label="Full bar, no marker" />
        <fd-gauge [value]="10" [target]="21" [min]="10" [max]="21" label="At the start of the scale" />
      </div>`,
  }),
};
export default meta;

// Same name as the component: Storybook then shows one sidebar entry, with no "Default" child.
export const Default: StoryObj = { name: 'Gauge' };
