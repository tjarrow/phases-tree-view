import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PhaseMenuComponent } from './phase-menu.component';

describe('PhaseMenuComponent', () => {
  let component: PhaseMenuComponent;
  let fixture: ComponentFixture<PhaseMenuComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PhaseMenuComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PhaseMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('emits the selected action', () => {
    spyOn(component.create, 'emit');
    spyOn(component.changeParent, 'emit');
    spyOn(component.archive, 'emit');

    click('action-create');
    click('action-reparent');
    click('action-archive');

    expect(component.create.emit).toHaveBeenCalled();
    expect(component.changeParent.emit).toHaveBeenCalled();
    expect(component.archive.emit).toHaveBeenCalled();
  });

  it('disables actions that are not allowed', () => {
    fixture.componentRef.setInput('canCreate', false);
    fixture.componentRef.setInput('canChangeParent', false);
    fixture.componentRef.setInput('canArchive', false);
    fixture.detectChanges();

    expect(button('action-create').disabled).toBeTrue();
    expect(button('action-reparent').disabled).toBeTrue();
    expect(button('action-archive').disabled).toBeTrue();
  });

  function button(testId: string): HTMLButtonElement {
    return fixture.nativeElement.querySelector(`[data-testid="${testId}"]`);
  }

  function click(testId: string): void {
    button(testId).click();
  }
});
