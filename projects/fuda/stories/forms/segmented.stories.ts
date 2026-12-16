import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { FdSegmented } from '../../src/public-api';
import { bool, json, text } from '../controls';

const SCOPES = [
  { value: 'all', label: 'All' },
  { value: 'mine', label: 'Mine' },
];

// The first control takes every input from the Controls panel; the others are fixed reference states.
const meta: Meta = {
  title: 'Forms/Segmented',
  decorators: [moduleMetadata({ imports: [FdSegmented] })],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A single choice among two to four short options (heating mode, "All / Mine" filter). Built on native radio inputs: the browser provides the radio group, the arrow keys (which choose and loop) and a single Tab stop. The `legend` is the accessible name of the group; it is not drawn. Works standalone (`[(value)]`) or with Signal Forms (`[formField]`). Beyond four options, use `fd-select`.',
      },
    },
  },
  args: {
    legend: 'Mode',
    value: 'eco',
    disabled: false,
    ariaDisabled: false,
    options: [
      { value: 'eco', label: 'Eco' },
      { value: 'comfort', label: 'Comfort' },
      { value: 'boost', label: 'Boost' },
      { value: 'frost', label: 'Frost-free' },
    ],
  },
  argTypes: {
    legend: { ...text, description: 'Accessible name of the radio group (not drawn)' },
    value: { ...text, description: 'Chosen option (`model`, two-way bindable)' },
    disabled: bool,
    ariaDisabled: {
      ...bool,
      description:
        'Disabled but still focusable: `aria-disabled` on each radio, greyed out, click, Space and arrows do nothing',
    },
    options: { ...json, description: '`{ value, label, disabled? }[]`' },
  },
  render: (args) => ({
    props: { ...args, scopes: SCOPES },
    template: `
      <div style="display: grid; gap: 24px; max-width: 360px">
        <fd-segmented [legend]="legend" [value]="value" [disabled]="disabled" [ariaDisabled]="ariaDisabled" [options]="options" />
        <fd-segmented legend="Tasks shown" [options]="scopes" value="mine" />
        <fd-segmented legend="Mode (disabled)" [options]="options" value="comfort" disabled />
      </div>`,
  }),
};
export default meta;

// Same name as the component: Storybook then shows one sidebar entry, with no "Default" child.
export const Default: StoryObj = { name: 'Segmented' };
