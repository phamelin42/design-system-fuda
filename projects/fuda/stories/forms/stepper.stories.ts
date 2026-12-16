import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { FdStepper } from '../../src/public-api';
import { bool, text } from '../controls';

// The first stepper takes every input from the Controls panel; the others are fixed reference states.
const meta: Meta = {
  title: 'Forms/Stepper',
  decorators: [moduleMetadata({ imports: [FdStepper] })],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A compact "− 21 ℃ +" to set a value by steps. Two 48 px buttons around the value; the value is announced at each change (`<output>`). Up and Down arrows change it too while focus is in the group. At a bound the button is greyed with `aria-disabled` (it keeps focus). The group is named by `label`. Works standalone (`[(value)]`) or with Signal Forms (`[formField]`, bounds from `min` and `max` validators).',
      },
    },
  },
  args: {
    label: 'Target',
    value: 21,
    min: 5,
    max: 30,
    step: 0.5,
    unit: '℃',
    decreaseLabel: 'Decrease',
    increaseLabel: 'Increase',
    disabled: false,
  },
  argTypes: {
    label: { ...text, description: 'What the value sets: accessible name of the group' },
    value: { control: 'number', description: '`model`, two-way bindable' },
    min: { control: 'number', description: 'Lower bound; unset means none' },
    max: { control: 'number', description: 'Upper bound; unset means none' },
    step: { control: 'number', description: 'Size of a step; its decimals set the display' },
    minFractionDigits: {
      control: 'number',
      description: 'Minimum decimals shown; unset uses those of `step`, 0 writes "21" and "21.5"',
    },
    unit: { ...text, description: 'Shown and read after the value' },
    decreaseLabel: { ...text, description: 'Name of the "−" button (app language)' },
    increaseLabel: { ...text, description: 'Name of the "+" button (app language)' },
    disabled: bool,
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: grid; gap: 24px; justify-items: start">
        <fd-stepper [label]="label" [value]="value" [min]="min" [max]="max" [step]="step" [minFractionDigits]="minFractionDigits" [unit]="unit"
          [decreaseLabel]="decreaseLabel" [increaseLabel]="increaseLabel" [disabled]="disabled" />
        <fd-stepper label="At the upper bound" [value]="30" [max]="30" unit="℃" />
        <fd-stepper label="At the lower bound" [value]="0" [min]="0" />
        <fd-stepper label="Unavailable" [value]="21" unit="℃" disabled />
      </div>`,
  }),
};
export default meta;

// Same name as the component: Storybook then shows one sidebar entry, with no "Default" child.
export const Default: StoryObj = { name: 'Stepper' };
