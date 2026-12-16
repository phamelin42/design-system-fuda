import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { FdMenu, FdMenuItem } from '../../src/public-api';
import { choice, text } from '../controls';

// The first menu takes every input from the Controls panel; the second sits at the edge to show the placement.
const meta: Meta = {
  title: 'Overlays/Menu',
  decorators: [moduleMetadata({ imports: [FdMenu, FdMenuItem] })],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'The "⋮" action menu. A trigger button and a panel on the native `popover` API, with no CDK: the browser provides the top layer, Escape and click-outside; Fuda adds the `menu` role, arrows (which loop), Home and End, Tab that closes and moves on, and focus return to the trigger. Items are `<button fdMenuItem>`; one that cannot act now takes `disabled` (skipped by the arrows); one that deletes takes `destructive` (red, trash icon and a rule: never colour alone). A menu item never takes `fdButton` or `fdIconButton` as well (two components on one element: NG8023). The panel closes when the page scrolls or its width changes (not for the URL bar or the virtual keyboard).',
      },
    },
  },
  args: { label: 'More actions', icon: 'more-vertical', align: 'end' },
  argTypes: {
    label: { ...text, description: 'Accessible name of the trigger (and its tooltip)' },
    icon: { ...choice(['more-vertical', 'more']), description: 'Vertical or horizontal dots' },
    align: { ...choice(['end', 'start']), description: 'Edge of the trigger the panel aligns to' },
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: flex; justify-content: space-between; align-items: start; min-height: 240px">
        <fd-menu [label]="label" [icon]="icon" [align]="align">
          <button fdMenuItem>Export</button>
          <button fdMenuItem icon="edit">Rename</button>
          <button fdMenuItem icon="logout">Sign out</button>
          <button fdMenuItem destructive>Delete the message</button>
        </fd-menu>
        <fd-menu label="Actions of the second menu">
          <button fdMenuItem icon="share">Share</button>
          <button fdMenuItem icon="link" disabled>Copy link (unavailable)</button>
          <button fdMenuItem>Print</button>
        </fd-menu>
      </div>`,
  }),
};
export default meta;

// Same name as the component: Storybook then shows one sidebar entry, with no "Default" child.
export const Default: StoryObj = { name: 'Menu' };
