import * as THREE from 'three';
import type { TreeParameters } from './types';
import { createRandom } from './random';

type BranchSegment = { start: THREE.Vector3; end: THREE.Vector3; radius: number };
type LeafCluster = { position: THREE.Vector3; scale: THREE.Vector3; color: THREE.Color };

const OAK_PALETTE = ['#557d3b', '#668b42', '#78964b', '#486d35', '#8a9d52'];

function makeClusterGeometry(seedRandom: () => number): THREE.IcosahedronGeometry {
  const geometry = new THREE.IcosahedronGeometry(1, 1);
  const position = geometry.getAttribute('position');
  for (let i = 0; i < position.count; i += 1) {
    const factor = 0.88 + seedRandom() * 0.25;
    position.setXYZ(i, position.getX(i) * factor, position.getY(i) * factor, position.getZ(i) * factor);
  }
  position.needsUpdate = true;
  geometry.computeVertexNormals();
  return geometry;
}

export function generateOakTree(params: TreeParameters): THREE.Group {
  const random = createRandom(params.seed);
  const group = new THREE.Group();
  group.name = `ForgeMesh_Oak_${params.seed}`;

  const segments: BranchSegment[] = [];
  const clusters: LeafCluster[] = [];
  const height = params.height;
  const spread = params.branchSpread;

  const trunkTop = new THREE.Vector3(
    (random() - 0.5) * 0.12,
    height * 0.43,
    (random() - 0.5) * 0.12,
  );

  segments.push({
    start: new THREE.Vector3(0, 0, 0),
    end: trunkTop,
    radius: params.trunkThickness,
  });

  const addBranch = (
    start: THREE.Vector3,
    direction: THREE.Vector3,
    length: number,
    radius: number,
    depth: number,
  ) => {
    const dir = direction.clone().normalize();
    const end = start.clone().addScaledVector(dir, length);
    segments.push({ start: start.clone(), end: end.clone(), radius });

    if (depth <= 0) {
      const baseCount = 1 + Math.floor(random() * 3);
      const count = Math.max(1, Math.round(baseCount * (0.55 + params.foliageDensity * 0.75)));
      for (let i = 0; i < count; i += 1) {
        const offset = new THREE.Vector3(
          (random() - 0.5) * 0.7,
          (random() - 0.25) * 0.55,
          (random() - 0.5) * 0.7,
        );
        const color = new THREE.Color(OAK_PALETTE[Math.floor(random() * OAK_PALETTE.length)]);
        clusters.push({
          position: end.clone().add(offset),
          scale: new THREE.Vector3(
            0.42 + random() * 0.38,
            0.38 + random() * 0.34,
            0.42 + random() * 0.38,
          ),
          color,
        });
      }
      return;
    }

    const branchPoint = start.clone().lerp(end, 0.58);
    const childCount = depth >= 2 ? 3 : 2;
    const baseAxis = Math.abs(dir.y) > 0.9
      ? new THREE.Vector3(1, 0, 0)
      : new THREE.Vector3(0, 1, 0);
    const tangent = new THREE.Vector3().crossVectors(dir, baseAxis).normalize();
    const bitangent = new THREE.Vector3().crossVectors(dir, tangent).normalize();

    for (let i = 0; i < childCount; i += 1) {
      const azimuth = (Math.PI * 2 * i) / childCount + random() * 0.8;
      const radial = tangent.clone().multiplyScalar(Math.cos(azimuth))
        .add(bitangent.clone().multiplyScalar(Math.sin(azimuth)));
      const lateral = (0.48 + random() * 0.28) * spread;
      const upward = 0.38 + random() * 0.22;
      const childDirection = dir.clone().multiplyScalar(0.42)
        .add(radial.multiplyScalar(lateral))
        .add(new THREE.Vector3(0, upward, 0))
        .normalize();

      addBranch(
        branchPoint,
        childDirection,
        length * (0.66 + random() * 0.1),
        radius * (0.58 + random() * 0.08),
        depth - 1,
      );
    }

    if (depth === 1) {
      clusters.push({
        position: end.clone(),
        scale: new THREE.Vector3(0.5, 0.45, 0.5),
        color: new THREE.Color(OAK_PALETTE[Math.floor(random() * OAK_PALETTE.length)]),
      });
    }
  };

  // Three primary limbs originate at different heights around the trunk.
  for (let i = 0; i < 3; i += 1) {
    const angle = (Math.PI * 2 * i) / 3 + random() * 0.45;
    const origin = new THREE.Vector3(
      Math.cos(angle) * 0.035,
      height * (0.31 + i * 0.075),
      Math.sin(angle) * 0.035,
    );
    const direction = new THREE.Vector3(
      Math.cos(angle) * (0.58 + random() * 0.18),
      0.58 + random() * 0.18,
      Math.sin(angle) * (0.58 + random() * 0.18),
    ).normalize();
    addBranch(origin, direction, height * (0.28 + random() * 0.05) * spread, params.trunkThickness * 0.48, 2);
  }

  // Crown leader keeps the silhouette tall and connected to the trunk.
  addBranch(trunkTop, new THREE.Vector3((random() - 0.5) * 0.12, 1, (random() - 0.5) * 0.12),
    height * 0.34, params.trunkThickness * 0.58, 2);

  const barkGeometry = new THREE.CylinderGeometry(0.62, 1, 1, 5, 1);
  const barkMaterial = new THREE.MeshStandardMaterial({ color: '#68503a', roughness: 1, flatShading: true });
  const branchMesh = new THREE.InstancedMesh(barkGeometry, barkMaterial, segments.length);
  branchMesh.name = 'TrunkAndBranches';
  const dummy = new THREE.Object3D();

  segments.forEach((segment, index) => {
    const direction = segment.end.clone().sub(segment.start);
    const length = direction.length();
    dummy.position.copy(segment.start).add(segment.end).multiplyScalar(0.5);
    dummy.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
    dummy.scale.set(segment.radius, length, segment.radius);
    dummy.updateMatrix();
    branchMesh.setMatrixAt(index, dummy.matrix);
  });
  branchMesh.instanceMatrix.needsUpdate = true;
  group.add(branchMesh);

  const clusterGeometry = makeClusterGeometry(random);
  const leafMaterial = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    vertexColors: true,
    roughness: 1,
    flatShading: true,
  });
  const leafMesh = new THREE.InstancedMesh(clusterGeometry, leafMaterial, clusters.length);
  leafMesh.name = 'FoliageClusters';

  clusters.forEach((cluster, index) => {
    dummy.position.copy(cluster.position);
    dummy.rotation.set((random() - 0.5) * 0.5, random() * Math.PI * 2, (random() - 0.5) * 0.5);
    const densityScale = 0.72 + params.foliageDensity * 0.48;
    dummy.scale.copy(cluster.scale).multiplyScalar(densityScale);
    dummy.updateMatrix();
    leafMesh.setMatrixAt(index, dummy.matrix);
    leafMesh.setColorAt(index, cluster.color);
  });
  leafMesh.instanceMatrix.needsUpdate = true;
  if (leafMesh.instanceColor) leafMesh.instanceColor.needsUpdate = true;
  group.add(leafMesh);

  group.userData.asset = {
    generator: 'ForgeMesh Procedural Oak v0.1',
    seed: params.seed,
    species: params.species,
    triangleBudgetEstimate: segments.length * 10 + clusters.length * clusterGeometry.index!.count / 3,
  };

  return group;
}