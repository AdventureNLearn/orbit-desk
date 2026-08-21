/**
 * Flyable craft scaffold. NO ship mesh.
 * Put your own GLB / sprite / CSS on `craft.mount`.
 * Three cameras: orbit · chase · cockpit.
 */
import * as THREE from "three";

export const CAMERAS = [
  { id: "orbit", label: "Orbit", help: "Look around the sitting. Craft still exists; you are not locked to it." },
  { id: "chase", label: "Chase", help: "Camera behind the craft mount. Fly with WASD." },
  { id: "cockpit", label: "Cockpit", help: "Camera at the craft nose. WASD + look." },
];

export function cameraId(raw) {
  const id = String(raw || "").toLowerCase();
  if (CAMERAS.some((c) => c.id === id)) return id;
  return "orbit";
}

export function createCraft(scene) {
  const root = new THREE.Group();
  root.name = "craft";
  const mount = new THREE.Group();
  mount.name = "craft-mount";
  root.add(mount);
  root.position.set(0, 2.4, 18);
  scene.add(root);
  const keys = Object.create(null);
  const state = {
    root,
    mount,
    yaw: 0,
    pitch: 0,
    speed: 0,
    keys,
    mode: "orbit",
  };
  function down(e) {
    keys[e.code] = true;
  }
  function up(e) {
    keys[e.code] = false;
  }
  window.addEventListener("keydown", down);
  window.addEventListener("keyup", up);
  state.dispose = () => {
    window.removeEventListener("keydown", down);
    window.removeEventListener("keyup", up);
  };
  return state;
}

/** Optional mount gizmo so you can see where to parent a ship. Off by default. */
export function showRig(craft, on) {
  const old = craft.mount.getObjectByName("craft-rig");
  if (old) craft.mount.remove(old);
  if (!on) return;
  const rig = new THREE.AxesHelper(0.8);
  rig.name = "craft-rig";
  craft.mount.add(rig);
}

export function stepCraft(craft, dt) {
  const k = craft.keys;
  const thrust = (k.KeyW ? 1 : 0) - (k.KeyS ? 1 : 0);
  const yaw = (k.KeyA ? 1 : 0) - (k.KeyD ? 1 : 0);
  const lift = (k.KeyQ ? 1 : 0) - (k.KeyE ? 1 : 0);
  const pitch = (k.KeyI ? 1 : 0) - (k.KeyK ? 1 : 0);
  craft.yaw += yaw * 1.4 * dt;
  craft.pitch = Math.max(-0.8, Math.min(0.8, craft.pitch + pitch * 0.9 * dt));
  const want = thrust * 12;
  craft.speed += (want - craft.speed) * Math.min(1, 4 * dt);
  craft.root.rotation.order = "YXZ";
  craft.root.rotation.y = craft.yaw;
  craft.root.rotation.x = craft.pitch;
  const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(craft.root.quaternion);
  const up = new THREE.Vector3(0, 1, 0);
  craft.root.position.addScaledVector(forward, craft.speed * dt);
  craft.root.position.addScaledVector(up, lift * 6 * dt);
}

export function applyCraftCamera(craft, camera, controls, mode, dt) {
  craft.mode = cameraId(mode);
  if (craft.mode === "orbit") {
    controls.enabled = true;
    return;
  }
  controls.enabled = false;
  const back = new THREE.Vector3(0, 0.55, 3.4).applyQuaternion(craft.root.quaternion);
  const nose = new THREE.Vector3(0, 0.12, -0.15).applyQuaternion(craft.root.quaternion);
  if (craft.mode === "chase") {
    const want = craft.root.position.clone().add(back);
    camera.position.lerp(want, 1 - Math.exp(-4 * dt));
    camera.lookAt(craft.root.position);
  } else {
    camera.position.copy(craft.root.position).add(nose);
    const look = craft.root.position.clone().add(new THREE.Vector3(0, 0, -4).applyQuaternion(craft.root.quaternion));
    camera.lookAt(look);
  }
}
