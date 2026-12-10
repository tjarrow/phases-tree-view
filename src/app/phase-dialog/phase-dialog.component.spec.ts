import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PhaseDialogComponent } from './phase-dialog.component';

describe('PhaseDialogComponent', () => {
  let component: PhaseDialogComponent;
  let fixture: ComponentFixture<PhaseDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PhaseDialogComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PhaseDialogComponent);
    component = fixture.componentInstance;
    component.title = 'Create phase';
    component.confirmLabel = 'Create';
    fixture.detectChanges();
  });

  it('emits confirm and cancel', () => {
    spyOn(component.confirmed, 'emit');
    spyOn(component.cancelled, 'emit');

    fixture.nativeElement.querySelector('[data-testid="dialog-confirm"]').click();
    fixture.nativeElement.querySelector('.ghost').click();
    fixture.nativeElement.querySelector('.backdrop').click();

    expect(component.confirmed.emit).toHaveBeenCalled();
    expect(component.cancelled.emit).toHaveBeenCalledTimes(2);
  });

  it('disables confirm when requested', () => {
    fixture.componentRef.setInput('confirmDisabled', true);
    fixture.detectChanges();

    const confirm = fixture.nativeElement.querySelector('[data-testid="dialog-confirm"]') as HTMLButtonElement;
    expect(confirm.disabled).toBeTrue();
    expect(confirm.textContent).toContain('Create');
  });
});
