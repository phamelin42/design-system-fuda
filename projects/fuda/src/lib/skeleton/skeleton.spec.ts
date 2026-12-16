import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FdSkeleton, FdSkeletonShape } from './skeleton';

@Component({
  imports: [FdSkeleton],
  template: `<fd-skeleton [shape]="shape()" />`,
})
class Host {
  shape = signal<FdSkeletonShape>('line');
}

describe('FdSkeleton', () => {
  it('est décoratif et prend chaque forme', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el = (fixture.nativeElement as HTMLElement).querySelector('fd-skeleton')!;
    expect(el.getAttribute('aria-hidden')).toBe('true');
    for (const shape of ['line', 'block', 'circle'] as const) {
      fixture.componentInstance.shape.set(shape);
      await fixture.whenStable();
      expect(el.className).toBe(`fd-skeleton fd-skeleton--${shape}`);
    }
  });
});
