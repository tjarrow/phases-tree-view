import { Injectable } from '@angular/core';
import { FlatPhase, Phase, PhaseCollection } from '../models/phase.model';

@Injectable({ providedIn: 'root' })
export class PhaseTreeService {
  flatten(phases: Phase[]): FlatPhase[] {
    const childrenByParent = this.groupChildren(phases);
    const flat: FlatPhase[] = [];
    const placed = new Set<number>();

    const visit = (phase: Phase, level: number, guides: FlatPhase['guides']): void => {
      if (placed.has(phase.id)) {
        return;
      }
      placed.add(phase.id);
      flat.push({ phase, level, guides });
      const children = childrenByParent.get(phase.id) ?? [];
      children.forEach((child, index) => {
        visit(child, level + 1, [...guides, { continues: index < children.length - 1 }]);
      });
    };

    (childrenByParent.get(null) ?? []).forEach(root => visit(root, 0, []));
    phases.forEach(phase => visit(phase, 0, []));
    return flat;
  }

  isMainParent(phase: Phase): boolean {
    return phase.parentId === null;
  }

  canArchive(phase: Phase): boolean {
    return !this.isMainParent(phase);
  }

  canChangeParent(phases: Phase[], phaseId: number): boolean {
    const phase = phases.find(item => item.id === phaseId);
    if (!phase || this.isMainParent(phase)) {
      return false;
    }
    return this.parentOptions(phases, phaseId).some(option => option.phase.id !== phase.parentId);
  }

  parentOptions(phases: Phase[], phaseId: number): FlatPhase[] {
    const blocked = this.descendantIds(phases, phaseId);
    blocked.add(phaseId);
    return this.flatten(phases).filter(node => !blocked.has(node.phase.id));
  }

  createChild(phases: Phase[], releasedPhases: Phase[], parentId: number, name: string): Phase[] {
    const trimmed = name.trim();
    if (!trimmed) {
      throw new Error('Phase name is required');
    }
    if (!phases.some(phase => phase.id === parentId)) {
      throw new Error('Parent phase not found');
    }
    return [
      ...phases,
      {
        id: this.nextId(phases, releasedPhases),
        parentId,
        name: trimmed,
        releaseDate: null,
        active: true
      }
    ];
  }

  changeParent(phases: Phase[], phaseId: number, newParentId: number): Phase[] {
    const phase = this.requirePhase(phases, phaseId);
    if (this.isMainParent(phase)) {
      throw new Error('The main parent phase cannot change parent');
    }
    if (newParentId === phaseId) {
      throw new Error('A phase cannot be its own parent');
    }
    if (!phases.some(item => item.id === newParentId)) {
      throw new Error('Parent phase not found');
    }
    if (this.descendantIds(phases, phaseId).has(newParentId)) {
      throw new Error('A phase cannot be moved under its own child');
    }
    return phases.map(item => item.id === phaseId ? { ...item, parentId: newParentId } : item);
  }

  archive(collection: PhaseCollection, phaseId: number, releasedAt: number): PhaseCollection {
    const phase = this.requirePhase(collection.phases, phaseId);
    if (this.isMainParent(phase)) {
      throw new Error('The main parent phase cannot be archived');
    }
    const phases = collection.phases
      .filter(item => item.id !== phaseId)
      .map(item => item.parentId === phaseId ? { ...item, parentId: phase.parentId } : item);
    return {
      phases,
      releasedPhases: [
        ...collection.releasedPhases,
        { ...phase, parentId: null, active: false, releaseDate: releasedAt }
      ]
    };
  }

  private requirePhase(phases: Phase[], phaseId: number): Phase {
    const phase = phases.find(item => item.id === phaseId);
    if (!phase) {
      throw new Error('Phase not found');
    }
    return phase;
  }

  private nextId(phases: Phase[], releasedPhases: Phase[]): number {
    const ids = [...phases, ...releasedPhases].map(phase => phase.id);
    return ids.length ? Math.max(...ids) + 1 : 1;
  }

  private descendantIds(phases: Phase[], phaseId: number): Set<number> {
    const childrenByParent = this.groupChildren(phases);
    const descendants = new Set<number>();
    const stack = [...(childrenByParent.get(phaseId) ?? [])];
    while (stack.length) {
      const current = stack.pop() as Phase;
      if (descendants.has(current.id)) {
        continue;
      }
      descendants.add(current.id);
      stack.push(...(childrenByParent.get(current.id) ?? []));
    }
    return descendants;
  }

  private groupChildren(phases: Phase[]): Map<number | null, Phase[]> {
    const grouped = new Map<number | null, Phase[]>();
    phases.forEach(phase => {
      const siblings = grouped.get(phase.parentId) ?? [];
      siblings.push(phase);
      grouped.set(phase.parentId, siblings);
    });
    return grouped;
  }
}
