import { describe, expect, it } from 'vitest';
import { generateOakTree } from './generateOak';
import { DEFAULT_TREE_PARAMETERS } from './types';

describe('generateOakTree', () => {
  it('creates a named three-dimensional group with geometry batches', () => {
    const tree = generateOakTree(DEFAULT_TREE_PARAMETERS);
    expect(tree.name).toContain('ForgeMesh_Oak_');
    expect(tree.children.length).toBeGreaterThanOrEqual(2);
  });

  it('is deterministic for a fixed seed', () => {
    const first = generateOakTree({ ...DEFAULT_TREE_PARAMETERS, seed: 12345 });
    const second = generateOakTree({ ...DEFAULT_TREE_PARAMETERS, seed: 12345 });
    expect(first.userData.asset.seed).toBe(second.userData.asset.seed);
    const firstBranches = first.children.find((child) => child.name === 'TrunkAndBranches');
    const secondBranches = second.children.find((child) => child.name === 'TrunkAndBranches');
    expect(firstBranches).toBeDefined();
    expect(secondBranches).toBeDefined();
    // The instance transforms are the deterministic source of branch placement.
    const a = (firstBranches as import('three').InstancedMesh).instanceMatrix.array;
    const b = (secondBranches as import('three').InstancedMesh).instanceMatrix.array;
    expect(Array.from(a)).toEqual(Array.from(b));
  });

  it('changes geometry when the seed changes', () => {
    const first = generateOakTree({ ...DEFAULT_TREE_PARAMETERS, seed: 111 });
    const second = generateOakTree({ ...DEFAULT_TREE_PARAMETERS, seed: 222 });
    const a = first.children.find((child) => child.name === 'TrunkAndBranches') as import('three').InstancedMesh;
    const b = second.children.find((child) => child.name === 'TrunkAndBranches') as import('three').InstancedMesh;
    expect(Array.from(a.instanceMatrix.array)).not.toEqual(Array.from(b.instanceMatrix.array));
  });
});