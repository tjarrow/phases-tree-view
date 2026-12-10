import { Component, HostListener, Input } from '@angular/core';
import { FlatPhase, Phase, PhaseCollection } from '../models/phase.model';
import { PhaseTreeService } from '../services/phase-tree.service';

@Component({
  standalone: false,
  selector: 'app-treeview',
  templateUrl: './treeview.component.html',
  styleUrls: ['./treeview.component.css']
})
export class TreeviewComponent {
  private source?: PhaseCollection;

  phases: Phase[] = [];
  releasedPhases: Phase[] = [];
  flatPhases: FlatPhase[] = [];
  activeMenuId: number | null = null;
  createParent: Phase | null = null;
  reparentPhase: Phase | null = null;
  parentChoices: FlatPhase[] = [];
  draftName = '';
  selectedParentId: number | null = null;

  constructor(private phaseTree: PhaseTreeService) {}

  @Input()
  set data(value: PhaseCollection) {
    this.source = value;
    if (!value) {
      return;
    }
    this.phases = value.phases.map(phase => ({ ...phase }));
    this.releasedPhases = value.releasedPhases.map(phase => ({ ...phase }));
    this.closeOverlays();
    this.refresh();
  }

  get data(): PhaseCollection {
    return this.source as PhaseCollection;
  }

  @HostListener('document:click')
  closeMenu(): void {
    this.activeMenuId = null;
  }

  @HostListener('document:keydown.escape')
  closeOverlays(): void {
    this.activeMenuId = null;
    this.createParent = null;
    this.reparentPhase = null;
  }

  trackPhase(_index: number, node: FlatPhase): number {
    return node.phase.id;
  }

  trackReleased(_index: number, phase: Phase): number {
    return phase.id;
  }

  toggleMenu(phaseId: number): void {
    this.activeMenuId = this.activeMenuId === phaseId ? null : phaseId;
  }

  canChangeParent(phase: Phase): boolean {
    return this.phaseTree.canChangeParent(this.phases, phase.id);
  }

  canArchive(phase: Phase): boolean {
    return this.phaseTree.canArchive(phase);
  }

  openCreate(phase: Phase): void {
    this.activeMenuId = null;
    this.reparentPhase = null;
    this.createParent = phase;
    this.draftName = '';
  }

  openReparent(phase: Phase): void {
    this.activeMenuId = null;
    this.createParent = null;
    this.reparentPhase = phase;
    this.selectedParentId = phase.parentId;
    this.parentChoices = this.phaseTree.parentOptions(this.phases, phase.id);
  }

  archive(phase: Phase): void {
    this.activeMenuId = null;
    if (!this.canArchive(phase)) {
      return;
    }
    const next = this.phaseTree.archive(
      { phases: this.phases, releasedPhases: this.releasedPhases },
      phase.id,
      Date.now()
    );
    this.phases = next.phases;
    this.releasedPhases = next.releasedPhases;
    this.refresh();
  }

  confirmCreate(): void {
    if (!this.createParent || !this.draftName.trim()) {
      return;
    }
    this.phases = this.phaseTree.createChild(
      this.phases,
      this.releasedPhases,
      this.createParent.id,
      this.draftName
    );
    this.createParent = null;
    this.draftName = '';
    this.refresh();
  }

  confirmReparent(): void {
    if (!this.reparentPhase || this.selectedParentId == null || this.selectedParentId === this.reparentPhase.parentId) {
      return;
    }
    this.phases = this.phaseTree.changeParent(this.phases, this.reparentPhase.id, this.selectedParentId);
    this.reparentPhase = null;
    this.refresh();
  }

  onNameInput(value: string): void {
    this.draftName = value;
  }

  private refresh(): void {
    this.flatPhases = this.phaseTree.flatten(this.phases);
  }
}
