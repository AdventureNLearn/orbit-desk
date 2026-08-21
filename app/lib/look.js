/** Rendering looks. None is mandatory. The operator picks one. Custom hook wins. */

export const LOOKS = [
  { id: "geodesic", label: "Geodesic", help: "Wire cages + glass cores (Hive-class board)." },
  { id: "glass", label: "Glass", help: "Translucent shells, no cage." },
  { id: "hex", label: "Hex", help: "Comb plates under bodies." },
  { id: "well", label: "Well", help: "Field wells and rings only." },
];

export function lookId(raw) {
  const id = String(raw || "").toLowerCase();
  if (LOOKS.some((l) => l.id === id)) return id;
  return "geodesic";
}

export function applyLook(root, id) {
  const look = lookId(id);
  if (typeof window !== "undefined" && window.OrbitDeskLook && typeof window.OrbitDeskLook.apply === "function") {
    window.OrbitDeskLook.apply(root, look);
    return look;
  }
  root.traverse((obj) => {
    const role = obj.userData && obj.userData.look;
    if (!role) return;
    if (look === "geodesic") obj.visible = true;
    else if (look === "glass") obj.visible = role !== "cage";
    else if (look === "hex") obj.visible = role === "hex" || role === "label" || role === "core" || role === "well";
    else if (look === "well") obj.visible = role === "well" || role === "ring" || role === "label";
  });
  return look;
}
