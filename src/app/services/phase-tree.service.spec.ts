import { PhaseCollection, Phase, formatReleasedLabel } from '../models/phase.model';
import { PhaseTreeService } from './phase-tree.service';

describe('PhaseTreeService', () => {
  let service: PhaseTreeService;
  let collection: PhaseCollection;

  beforeEach(() => {
    service = new PhaseTreeService();
    collection = {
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
  });

  function levelOf(phases: Phase[], id: number): number {
    const node = service.flatten(phases).find(item => item.phase.id === id);
    if (!node) {
      throw new Error(`Missing phase ${id}`);
    }
    return node.level;
  }

  it('formats a release timestamp in UTC', () => {
    expect(formatReleasedLabel(1632299169000)).toBe('Released Sep 22, 2021');
  });

  it('indents children and keeps siblings at the same level', () => {
    const flat = service.flatten(collection.phases);

    expect(flat.map(node => [node.phase.name, node.level])).toEqual([
      ['Master', 0],
      ['phase 1', 1],
      ['phase 2', 2],
      ['phase 3', 1]
    ]);
    expect(levelOf(collection.phases, 122)).toBe(levelOf(collection.phases, 135));
    expect(flat[1].guides).toEqual([{ continues: true }]);
    expect(flat[2].guides).toEqual([{ continues: true }, { continues: false }]);
    expect(flat[3].guides).toEqual([{ continues: false }]);
  });

  it('creates a child under the selected phase without adding a second root', () => {
    const phases = service.createChild(collection.phases, collection.releasedPhases, 135, '  phase 4  ');
    const created = phases[phases.length - 1];

    expect(created).toEqual({
      id: 137,
      parentId: 135,
      name: 'phase 4',
      releaseDate: null,
      active: true
    });
    expect(levelOf(phases, 137)).toBe(2);
    expect(phases.filter(phase => phase.parentId === null).length).toBe(1);
  });

  it('rejects an empty phase name', () => {
    expect(() => service.createChild(collection.phases, collection.releasedPhases, 8, '   ')).toThrow();
  });

  it('moves a phase under a new parent and keeps a single main parent', () => {
    const phases = service.changeParent(collection.phases, 135, 134);

    expect(phases.find(phase => phase.id === 135)?.parentId).toBe(134);
    expect(levelOf(phases, 135)).toBe(3);
    expect(levelOf(phases, 122)).toBe(1);
    expect(phases.filter(phase => phase.parentId === null).map(phase => phase.id)).toEqual([8]);
  });

  it('refuses to reparent the main phase or move a phase under its descendant', () => {
    expect(() => service.changeParent(collection.phases, 8, 122)).toThrow();
    expect(() => service.changeParent(collection.phases, 122, 134)).toThrow();
    expect(service.canChangeParent(collection.phases, 8)).toBeFalse();
    expect(service.parentOptions(collection.phases, 122).map(option => option.phase.id)).toEqual([8, 135]);
  });

  it('archives a phase without a parent and reparents its children to its parent', () => {
    const grandchild: Phase = {
      id: 200,
      parentId: 134,
      name: 'phase 4',
      releaseDate: null,
      active: true
    };
    const next = service.archive({
      phases: [...collection.phases, grandchild],
      releasedPhases: collection.releasedPhases
    }, 122, 1700000000000);

    expect(next.phases.map(phase => phase.id)).not.toContain(122);
    expect(next.phases.find(phase => phase.id === 134)?.parentId).toBe(8);
    expect(next.phases.find(phase => phase.id === 200)?.parentId).toBe(134);
    expect(levelOf(next.phases, 134)).toBe(levelOf(next.phases, 135));
    expect(next.releasedPhases[next.releasedPhases.length - 1]).toEqual({
      id: 122,
      parentId: null,
      name: 'phase 1',
      releaseDate: 1700000000000,
      active: false
    });
    expect(next.phases.filter(phase => phase.parentId === null).length).toBe(1);
  });

  it('refuses to archive the main parent phase', () => {
    expect(service.canArchive(collection.phases[0])).toBeFalse();
    expect(() => service.archive(collection, 8, Date.now())).toThrow();
  });
});
