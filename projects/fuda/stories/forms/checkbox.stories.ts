import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { FdCheckbox } from '../../src/public-api';
import { bool, choice, text } from '../controls';

// The first checkbox takes every input from the Controls panel; the others are fixed reference states.
const meta: Meta = {
  title: 'Forms/Checkbox',
  decorators: [moduleMetadata({ imports: [FdCheckbox] })],
  parameters: { layout: 'padded' },
  args: {
    label: 'Show past stops',
    hint: 'They stay visible on the map.',
    checked: false,
    indeterminate: false,
    disabled: false,
    tone: 'sakura',
  },
  argTypes: {
    label: { ...text, description: 'Projected content, not an input' },
    hint: text,
    checked: { ...bool, description: '`model`, two-way bindable' },
    indeterminate: {
      ...bool,
      description: 'Parent of a partially checked list: a dash replaces the tick',
    },
    disabled: bool,
    tone: { ...choice(['sakura', 'tokiwa']), description: '`tokiwa`: green tick for a "done" box' },
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: grid; gap: 12px">
        <fd-checkbox [checked]="checked" [indeterminate]="indeterminate" [hint]="hint || undefined" [disabled]="disabled" [tone]="tone">{{ label }}</fd-checkbox>
        <fd-checkbox [checked]="true">Checked</fd-checkbox>
        <fd-checkbox [checked]="true" tone="tokiwa">Done (green tick)</fd-checkbox>
        <fd-checkbox [indeterminate]="true">Indeterminate</fd-checkbox>
        <fd-checkbox [checked]="true" disabled>Autosave (required)</fd-checkbox>
        <fd-checkbox disabled>Disabled</fd-checkbox>
      </div>`,
  }),
};
export default meta;

// Same name as the component: Storybook then shows one sidebar entry, with no "Default" child.
export const Default: StoryObj = { name: 'Checkbox' };
