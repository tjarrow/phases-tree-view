import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { Phase } from '../models/phase.model';
import { PhaseMenuComponent } from '../phase-menu/phase-menu.component';
import { PhaseBlockComponent } from './phase-block.component';

describe('PhaseBlockComponent', () => {
  let component: PhaseBlockComponent;
  let fixture: ComponentFixture<PhaseBlockComponent>;
  const phase: Phase = {
    id: 122,
    parentId: 8,
    name: 'phase 1',
    releaseDate: null,
    active: true
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommonModule],
      declarations: [PhaseBlockComponent, PhaseMenuComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PhaseBlockComponent);
    component = fixture.componentInstance;
    component.phase = phase;
    fixture.detectChanges();
  });

  it('renders the phase name', () => {
    expect(fixture.nativeElement.textContent).toContain('phase 1');
    expect(fixture.nativeElement.querySelector('.meta')).toBeNull();
  });

  it('renders the release date for a released phase', () => {
    fixture.componentRef.setInput('phase', { ...phase, releaseDate: 1632299169000, active: false });
    fixture.componentRef.setInput('released', true);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.meta').textContent).toBe('Released Sep 22, 2021');
  });

  it('toggles the menu and emits its actions', () => {
    spyOn(component.menuToggle, 'emit');
    spyOn(component.createPhase, 'emit');
    fixture.nativeElement.querySelector('.more').click();
    expect(component.menuToggle.emit).toHaveBeenCalled();

    fixture.componentRef.setInput('menuOpen', true);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('[data-testid="action-create"]').click();
    expect(component.createPhase.emit).toHaveBeenCalled();
  });
});
