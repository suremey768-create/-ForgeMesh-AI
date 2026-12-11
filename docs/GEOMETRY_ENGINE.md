# Geometry Engine — MVP

## First target: Oak
The first generator creates:
- a tapered, faceted trunk
- recursively branching limbs
- instanced low-poly foliage clusters
- deterministic variations from a seed

## Quality gates
1. Silhouette reads clearly as an oak at gameplay camera distance.
2. Branches visually connect to their parent limbs.
3. Foliage does not collapse into a single sphere-like mass.
4. Repeated seeds reproduce the same model.
5. Different seeds produce visibly different but valid trees.
6. GLB opens in Blender and loads in Three.js.

The initial generator is a prototype and must be visually reviewed before calling the oak production-ready.