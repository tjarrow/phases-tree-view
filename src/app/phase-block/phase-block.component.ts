import { Component, ElementRef, EventEmitter, Input, OnChanges, Output, SimpleChanges, ViewChild } from '@angular/core';
import { formatReleasedLabel, Phase } from '../models/phase.model';

@Component({
  standalone: false,
  selector: 'app-phase-block',
  templateUrl: './phase-block.component.html',
  styleUrls: ['./phase-block.component.css']
})
export class PhaseBlockComponent implements OnChanges {
  @Input() phase!: Phase;
  @Input() released = false;
  @Input() menuOpen = false;
  @Input() showMenu = true;
  @Input() canCreate = true;
  @Input() canChangeParent = true;
  @Input() canArchive = true;
  @Output() menuToggle = new EventEmitter<void>();
  @Output() createPhase = new EventEmitter<void>();
  @Output() changeParent = new EventEmitter<void>();
  @Output() archive = new EventEmitter<void>();

  @ViewChild('trigger') trigger?: ElementRef<HTMLButtonElement>;

  menuTop = 0;
  menuLeft = 0;

  get releaseLabel(): string | null {
    return this.phase?.releaseDate == null ? null : formatReleasedLabel(this.phase.releaseDate);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['menuOpen']?.currentValue) {
      this.positionMenu();
    }
  }

  onMenuClick(event: MouseEvent): void {
    event.stopPropagation();
    this.menuToggle.emit();
  }

  private positionMenu(): void {
    const button = this.trigger?.nativeElement;
    if (!button) {
      return;
    }
    const rect = button.getBoundingClientRect();
    const menuWidth = 248;
    const menuHeight = 150;
    const spaceBelow = window.innerHeight - rect.bottom;
    this.menuTop = spaceBelow < menuHeight ? Math.max(8, rect.top - menuHeight - 6) : rect.bottom + 6;
    this.menuLeft = Math.max(8, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 8));
  }
}
