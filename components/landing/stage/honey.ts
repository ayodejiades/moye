/** Honey: glossy amber drops, for rewards only. */
import { Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, SphereGeometry } from "three";
import { turned } from "./kit";

export const honeyMaterial = () =>
  new MeshPhysicalMaterial({ color: "#FFAE2B", roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04, emissive: "#E07A00", emissiveIntensity: 0.28 });

/** One soft teardrop with a window of light on its shoulder. About 0.6 units tall. */
export function buildDrop(material = honeyMaterial()) {
  const g = new Group();
  const body = new Mesh(turned([[0, -0.24], [0.15, -0.2], [0.225, -0.06], [0.185, 0.09], [0.085, 0.22], [0.026, 0.33], [0, 0.36]], 36), material);
  body.castShadow = true;
  const glint = new Mesh(new SphereGeometry(1, 14, 10), new MeshBasicMaterial({ color: "#FFF6DC", toneMapped: false }));
  glint.position.set(-0.085, 0.02, 0.185);
  glint.rotation.set(0, -0.4, -0.35);
  glint.scale.set(0.028, 0.062, 0.016);
  const dot = glint.clone();
  dot.position.set(-0.1, -0.09, 0.17);
  dot.scale.set(0.018, 0.02, 0.012);
  g.add(body, glint, dot);
  return g;
}
