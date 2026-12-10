import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  standalone: false,
  selector: 'app-phase-menu',
  templateUrl: './phase-menu.component.html',
  styleUrls: ['./phase-menu.component.css']
})
export class PhaseMenuComponent {
  @Input() top = 0;
  @Input() left = 0;
  @Input() canCreate = true;
  @Input() canChangeParent = true;
  @Input() canArchive = true;
  @Output() create = new EventEmitter<void>();
  @Output() changeParent = new EventEmitter<void>();
  @Output() archive = new EventEmitter<void>();
}
