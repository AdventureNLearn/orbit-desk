export const WALK = {
  notice: { label: "Notice", line: "Look first. Do not act yet." },
  name: { label: "Name the claim", line: "One sentence under test." },
  count: { label: "What would count", line: "Name the test or missing record." },
  question: { label: "One better question", line: "Narrower, not a pile." },
  check: { label: "Small check", line: "A listed step exists. Do it." },
  stop: { label: "Stop", line: "Fail closed when acting would be unsafe." },
  carry: { label: "Carry forward", line: "Keep the labels after you leave." },
};

export const TRI = ["Supported", "Unproven", "Disputed"];
export const BASIS = ["Evidence", "Inference", "Assumption"];

export function ringName(tri, kind) {
  if (kind === "sealed") return "Hold";
  if (tri === "Supported") return "Held";
  if (tri === "Disputed") return "Hold";
  return "Open";
}

export function ringIndex(tri, kind) {
  const n = ringName(tri, kind);
  return n === "Held" ? 0 : n === "Open" ? 1 : 2;
}
