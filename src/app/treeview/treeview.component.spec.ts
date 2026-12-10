import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PhaseCollection } from '../models/phase.model';
import { TreeviewModule } from './treeview.module';
import { TreeviewComponent } from './treeview.component';

describe('TreeviewComponent', () => {
  let fixture: ComponentFixture<TreeviewComponent>;
  let component: TreeviewComponent;

  const data: PhaseCollection = {
    phases: [
      { id: 8, parentId: null, name: 'Master', releaseDate: null, active: true },
      { id: 122, parentId: 8, name: 'phase 1', releaseDate: null, active: true },
      { id: 134, parentId: 122, name: 'phase 2', releaseDate: null, active: true },
      { id: 135, parentId: 8, name: 'phase 3', releaseDate: null, active: true }
    ],
    releasedPhases: [
      { id: 136, parentId: null, name: 'old phase', releaseDate: 1632299169000, active: false }
    ]
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TreeviewModule]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TreeviewComponent);
    component = fixture.componentInstance;
    component.data = data;
    fixture.detectChanges();
  });

  it('renders the development tree and previous releases from its input', () => {
    expect(level(122)).toBe('1');
    expect(level(134)).toBe('2');
    expect(level(135)).toBe('1');
    expect(text('released')).toContain('old phase');
    expect(text('released')).toContain('Released Sep 22, 2021');
    expect(getComputedStyle(fixture.nativeElement.querySelector('[data-testid="tree-scroll"]')).overflowX).toBe('auto');
  });

  it('creates a child phase under the selected parent', () => {
    openMenu(135);
    click('action-create');

    const confirm = fixture.nativeElement.querySelector('[data-testid="dialog-confirm"]') as HTMLButtonElement;
    expect(confirm.disabled).toBeTrue();

    const input = fixture.nativeElement.querySelector('[data-testid="phase-name-input"]') as HTMLInputElement;
    input.value = 'phase 4';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    confirm.click();
    fixture.detectChanges();

    expect(level(137)).toBe('2');
    expect(component.phases.find(phase => phase.id === 137)?.parentId).toBe(135);
  });

  it('changes the parent of a phase', () => {
    openMenu(135);
    click('action-reparent');
    fixture.nativeElement.querySelector('[data-testid="parent-option-134"]').click();
    fixture.detectChanges();
    fixture.nativeElement.querySelector('[data-testid="dialog-confirm"]').click();
    fixture.detectChanges();

    expect(level(135)).toBe('3');
    expect(component.phases.filter(phase => phase.parentId === null).length).toBe(1);
  });

  it('keeps the main parent in place and archives a child onto its parent', () => {
    spyOn(Date, 'now').and.returnValue(1700000000000);
    openMenu(8);
    expect((fixture.nativeElement.querySelector('[data-testid="action-archive"]') as HTMLButtonElement).disabled).toBeTrue();
    expect((fixture.nativeElement.querySelector('[data-testid="action-reparent"]') as HTMLButtonElement).disabled).toBeTrue();

    openMenu(122);
    click('action-archive');

    expect(row('development', 122)).toBeNull();
    expect(level(134)).toBe('1');
    expect(level(135)).toBe('1');
    expect(text('released')).toContain('phase 1');
    expect(text('released')).toContain('Released Nov 14, 2023');
    const archived = component.releasedPhases.find(phase => phase.id === 122);
    expect(archived?.parentId).toBeNull();
    expect(component.phases.find(phase => phase.id === 134)?.parentId).toBe(8);
  });

  function row(section: string, id: number): HTMLElement | null {
    return fixture.nativeElement.querySelector(`[data-section="${section}"] [data-phase-id="${id}"]`);
  }

  function level(id: number): string | null {
    return row('development', id)?.getAttribute('data-level') ?? null;
  }

  function text(section: string): string {
    return fixture.nativeElement.querySelector(`[data-section="${section}"]`).textContent;
  }

  function openMenu(id: number): void {
    row('development', id)?.querySelector('button')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();
  }

  function click(testId: string): void {
    fixture.nativeElement.querySelector(`[data-testid="${testId}"]`).click();
    fixture.detectChanges();
  }
});
