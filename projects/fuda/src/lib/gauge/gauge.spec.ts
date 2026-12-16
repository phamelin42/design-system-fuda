import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FdGauge } from './gauge';

@Component({
  imports: [FdGauge],
  template: `<fd-gauge
    [value]="value()"
    [target]="target()"
    [min]="min()"
    [max]="max()"
    label="19,5 ℃ sur 21 ℃ demandés"
  />`,
})
class Host {
  value = signal(19.5);
  target = signal<number | undefined>(21);
  min = signal(0);
  max = signal(21);
}

const parts = (el: HTMLElement) => ({
  gauge: el.querySelector('fd-gauge') as HTMLElement,
  bar: el.querySelector('.fd-gauge__bar') as HTMLElement,
  target: el.querySelector('.fd-gauge__target') as HTMLElement | null,
});

describe('FdGauge', () => {
  it('est une image dont le nom dit la valeur et le but', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const { gauge } = parts(fixture.nativeElement);

    expect(gauge.getAttribute('role')).toBe('img');
    expect(gauge.getAttribute('aria-label')).toBe('19,5 ℃ sur 21 ℃ demandés');
  });

  it('remplit la barre de la part de l’échelle, et pose le repère sur le but', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const { bar, target } = parts(fixture.nativeElement);

    expect(Number(bar.style.getPropertyValue('--value'))).toBeCloseTo((19.5 / 21) * 100, 5);
    expect(Number(target!.style.getPropertyValue('--target'))).toBe(100);
  });

  it('compte à partir de `min` : 15 ℃ sur une échelle de 10 à 20 est à mi-chemin', async () => {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.min.set(10);
    fixture.componentInstance.max.set(20);
    fixture.componentInstance.value.set(15);
    fixture.componentInstance.target.set(18);
    await fixture.whenStable();
    const { bar, target } = parts(fixture.nativeElement);

    expect(Number(bar.style.getPropertyValue('--value'))).toBe(50);
    expect(Number(target!.style.getPropertyValue('--target'))).toBe(80);
  });

  it('borne la barre et le repère : jamais hors de la piste', async () => {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.value.set(40);
    fixture.componentInstance.target.set(-5);
    await fixture.whenStable();
    const { bar, target } = parts(fixture.nativeElement);

    expect(bar.style.getPropertyValue('--value')).toBe('100');
    expect(target!.style.getPropertyValue('--target')).toBe('0');
  });

  it('sans but, pas de repère', async () => {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.target.set(undefined);
    await fixture.whenStable();

    expect(parts(fixture.nativeElement).target).toBeNull();
  });

  it('une échelle vide (min = max) donne une barre vide, sans NaN', async () => {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.max.set(0);
    await fixture.whenStable();

    expect(parts(fixture.nativeElement).bar.style.getPropertyValue('--value')).toBe('0');
  });
});
