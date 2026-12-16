import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { FdSkeleton } from '../../src/public-api';
import { all, pick } from '../controls';

const SHAPES = ['line', 'block', 'circle'] as const;

const meta: Meta = {
  title: 'Status/Skeleton',
  decorators: [moduleMetadata({ imports: [FdSkeleton] })],
  parameters: { layout: 'padded' },
  args: { shape: 'all' },
  argTypes: { shape: all(SHAPES) },
  render: (args) => ({
    props: { ...args, shapes: pick(args['shape'], SHAPES) },
    template: `
      <div style="display: grid; gap: 12px; max-width: 360px" aria-busy="true">
        @for (s of shapes; track s) {
          <fd-skeleton [shape]="s" />
        }
        <div style="display: flex; align-items: center; gap: 12px">
          <fd-skeleton shape="circle" />
          <div style="display: grid; gap: 8px; flex: 1">
            <fd-skeleton />
            <fd-skeleton style="inline-size: 60%" />
          </div>
        </div>
      </div>`,
  }),
};
export default meta;

// Same name as the component: Storybook then shows one sidebar entry, with no "Default" child.
export const Default: StoryObj = { name: 'Skeleton' };
