import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { FdNavBar, FdNavItem } from '../../src/public-api';
import { choice, count, text } from '../controls';

const meta: Meta = {
  title: 'Navigation/NavBar',
  decorators: [moduleMetadata({ imports: [FdNavBar, FdNavItem] })],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'App navigation: a bottom tab bar (`bar`) or a vertical rail (`rail`) of `a[fdNavItem]`. The current page carries `aria-current="page"` (with `routerLinkActive` + `ariaCurrentWhenActive="page"` in an app); the tab is also marked by a pill behind its icon and a bolder label, never by color alone.',
      },
    },
  },
  args: { label: 'Sections', orientation: 'bar', badge: 3, badgeLabel: '3 new alerts' },
  argTypes: {
    label: { ...text, description: 'Accessible name of the `nav` landmark' },
    orientation: { ...choice(['bar', 'rail']), description: 'Bottom bar or vertical rail' },
    badge: {
      ...count(0, 99),
      description: 'Item input (set on "Meals"): count in the pill, hidden when 0',
    },
    badgeLabel: {
      ...text,
      description: 'Item input (set on "Meals"): sentence read instead of the count',
    },
  },
  // The frames contain the fixed bar (transform makes them its containing block); the second one is 320 px wide.
  render: (args) => ({
    props: args,
    template: `
      <div style="display: grid; gap: 24px">
        @for (width of ['100%', '320px']; track width) {
          <div
            [style.width]="width"
            [style.height]="orientation === 'rail' ? '360px' : '200px'"
            style="position: relative; transform: translateZ(0); display: flex; border: 1px dashed var(--line-strong); overflow: hidden"
          >
            <fd-nav-bar [label]="label" [orientation]="orientation">
              <a fdNavItem icon="home" href="#home">Home</a>
              <a fdNavItem icon="checklist" href="#tasks" aria-current="page">Tasks</a>
              <a fdNavItem icon="meal" href="#meals" [badge]="badge" [badgeLabel]="badgeLabel">Meals</a>
              <a fdNavItem icon="thermometer" href="#house">House</a>
              <a fdNavItem icon="message" href="#wall">Wall and announcements</a>
            </fd-nav-bar>
          </div>
        }
      </div>`,
  }),
};
export default meta;

// Same name as the component: Storybook then shows one sidebar entry, with no "Default" child.
export const Default: StoryObj = { name: 'NavBar' };
