import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { FdChip } from '../../src/public-api';
import { both, choice, states, text } from '../controls';

const meta: Meta = {
  title: 'Status/Chip',
  decorators: [moduleMetadata({ imports: [FdChip] })],
  parameters: { layout: 'padded' },
  args: { label: 'Temples', selected: 'both', removable: 'both', soft: false, icon: '' },
  argTypes: {
    label: text,
    selected: { ...both, description: 'Filter chip: toggled state (`model`)' },
    removable: { ...both, description: 'Input chip: shows a remove button' },
    soft: {
      control: 'boolean',
      description: 'Filter chip: soft active state (`sakura-soft`), for a light row of filters',
    },
    icon: {
      ...choice(['', 'star', 'heart', 'user']),
      description:
        'Filter chip: icon in place of the check (`star` shows `star-filled` when active)',
    },
  },
  render: (args) => ({
    props: {
      ...args,
      selectedStates: states(args['selected']),
      removableStates: states(args['removable']),
    },
    template: `
      <div style="display: grid; gap: 16px">
        @for (r of removableStates; track r) {
          <div role="group" [attr.aria-label]="r ? 'Input chips' : 'Filter chips'" style="display: flex; flex-wrap: wrap; gap: 12px">
            @for (s of selectedStates; track s) {
              <fd-chip [label]="label" [selected]="s" [removable]="r" [soft]="soft"
                [icon]="icon || undefined" [selectedIcon]="icon === 'star' ? 'star-filled' : undefined" />
            }
          </div>
        }
        <div role="group" aria-label="Filter chips with an icon" style="display: flex; flex-wrap: wrap; gap: 12px">
          <fd-chip label="Soft, icon only" icon="heart" soft />
          <fd-chip label="Soft, icon only" icon="heart" soft [selected]="true" />
          <fd-chip label="Soft, swapped icon" icon="star" selectedIcon="star-filled" soft />
          <fd-chip label="Soft, swapped icon" icon="star" selectedIcon="star-filled" soft [selected]="true" />
        </div>
      </div>`,
  }),
};
export default meta;

// Same name as the component: Storybook then shows one sidebar entry, with no "Default" child.
export const Default: StoryObj = { name: 'Chip' };
