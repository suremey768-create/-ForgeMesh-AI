export type TreeSpecies = 'oak';

export interface TreeParameters {
  species: TreeSpecies;
  height: number;
  trunkThickness: number;
  branchSpread: number;
  foliageDensity: number;
  seed: number;
}

export const DEFAULT_TREE_PARAMETERS: TreeParameters = {
  species: 'oak',
  height: 8,
  trunkThickness: 0.42,
  branchSpread: 0.78,
  foliageDensity: 0.76,
  seed: 18342,
};