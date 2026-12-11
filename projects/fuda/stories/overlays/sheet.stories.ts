import { Component, input, model } from '@angular/core';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { FdButton, FdSheet, FdTextField } from '../../src/public-api';
import { bool, text } from '../controls';

@Component({
  selector: 'fd-demo-sheet',
  imports: [FdButton, FdSheet, FdTextField],
  template: `
    <button fdButton (click)="open.set(true)">Open sheet</button>
    <fd-sheet [(open)]="open" [label]="label()" [closeLabel]="closeLabel()" [canClose]="canClose">
      <form (submit)="$event.preventDefault(); open.set(false)">
        <fd-text-field label="Task title" hint="Closing with a filled title asks first" />
        <button fdButton type="submit" style="margin-top: 16px">Save task</button>
      </form>
    </fd-sheet>
  `,
})
class DemoSheet {
  readonly open = model(false);
  readonly label = input('');
  readonly closeLabel = input('');

  // Demonstrates the guard: Escape, the scrim and the close button ask before discarding a filled field.
  protected readonly canClose = () => {
    const field = document.querySelector<HTMLInputElement>('.fd-sheet input');
    return !field?.value || confirm('Discard this task?');
  };
}

const meta: Meta = {
  title: 'Overlays/Sheet',
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Bottom sheet on a native `<dialog>`: focus trap, inert page and Escape come from the browser. Escape, the scrim and the close button go through the `canClose` guard (here: confirm when the field is filled); `open.set(false)` closes without asking and focus returns to the opener. The body keeps clear of the cutouts through `--fd-safe-left`, `--fd-safe-right` and `--fd-safe-bottom` (default `env(safe-area-inset-*)`).',
      },
    },
  },
  decorators: [moduleMetadata({ imports: [DemoSheet] })],
  args: { label: 'New task', closeLabel: 'Fermer', open: true },
  argTypes: {
    label: { ...text, description: 'Visible `<h2>` title and accessible name of the dialog' },
    closeLabel: { ...text, description: 'Accessible name of the close button' },
    open: {
      ...bool,
      description: 'Two-way `model`; open by default for the capture and the axe audit',
    },
  },
  render: (args) => ({
    props: args,
    template: `<fd-demo-sheet [open]="open" [label]="label" [closeLabel]="closeLabel" />`,
  }),
};
export default meta;

// Same name as the component: Storybook then shows one sidebar entry, with no "Default" child.
export const Default: StoryObj = { name: 'Sheet' };
