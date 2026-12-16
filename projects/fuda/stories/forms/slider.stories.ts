import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { FdSlider } from '../../src/public-api';
import { bool, count, text } from '../controls';

// The first slider takes every input from the Controls panel; the others are fixed reference states.
const meta: Meta = {
  title: 'Forms/Slider',
  decorators: [moduleMetadata({ imports: [FdSlider] })],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A native `<input type="range" fdSlider>`: keyboard (arrows, Home, End, PageUp, PageDown) and screen readers come from the browser. The accessible name comes from a `<label for>` or `aria-label`; `unit` makes `aria-valuetext` read "40 %" instead of "40". Works standalone (`[(value)]`) or with Signal Forms (`[formField]`).',
      },
    },
  },
  args: { label: 'Brightness', value: 40, min: 0, max: 100, step: 1, unit: '%', disabled: false },
  argTypes: {
    label: { ...text, description: 'Native `<label>`, not an input' },
    value: { ...count(0, 100), description: '`model`, two-way bindable' },
    min: { ...count(0, 100), description: 'Lower bound (native `min`)' },
    max: { ...count(1, 200), description: 'Upper bound (native `max`)' },
    step: { ...count(1, 20), description: 'Native `step`' },
    unit: { ...text, description: 'Read after the value in `aria-valuetext`' },
    disabled: bool,
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: grid; gap: 16px; max-width: 360px">
        <div>
          <label for="slider-main" style="font: 700 14px/1.428572 var(--font-text)">{{ label }}</label>
          <input id="slider-main" type="range" fdSlider [min]="min" [max]="max" [step]="step"
            [unit]="unit" [value]="value" [disabled]="disabled" />
        </div>
        <div>
          <label for="slider-volume" style="font: 700 14px/1.428572 var(--font-text)">Volume (0 to 60)</label>
          <input id="slider-volume" type="range" fdSlider max="60" [value]="25" />
        </div>
        <div>
          <label for="slider-empty" style="font: 700 14px/1.428572 var(--font-text)">At the minimum</label>
          <input id="slider-empty" type="range" fdSlider [value]="0" />
        </div>
        <div>
          <label for="slider-full" style="font: 700 14px/1.428572 var(--font-text)">At the maximum</label>
          <input id="slider-full" type="range" fdSlider [value]="100" />
        </div>
        <div>
          <label for="slider-off" style="font: 700 14px/1.428572 var(--font-text)">Unavailable</label>
          <input id="slider-off" type="range" fdSlider [value]="60" disabled />
        </div>
      </div>`,
  }),
};
export default meta;

// Same name as the component: Storybook then shows one sidebar entry, with no "Default" child.
export const Default: StoryObj = { name: 'Slider' };
