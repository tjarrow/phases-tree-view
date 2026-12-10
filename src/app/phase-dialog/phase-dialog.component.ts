import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  standalone: false,
  selector: 'app-phase-dialog',
  templateUrl: './phase-dialog.component.html',
  styleUrls: ['./phase-dialog.component.css']
})
export class PhaseDialogComponent {
  @Input() title = '';
  @Input() confirmLabel = 'Save';
  @Input() confirmDisabled = false;
  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();
}
