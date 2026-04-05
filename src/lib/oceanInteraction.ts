type OceanInteractionState = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  pulse: number;
};

const state: OceanInteractionState = {
  x: 0.5,
  y: 0.5,
  vx: 0,
  vy: 0,
  pulse: 0,
};

export function setOceanInteractionPosition(x: number, y: number, vx: number, vy: number) {
  state.x = Math.max(0, Math.min(1, x));
  state.y = Math.max(0, Math.min(1, y));
  state.vx = vx;
  state.vy = vy;
}

export function addOceanInteractionPulse(strength = 1) {
  state.pulse = Math.max(state.pulse, strength);
}

export function stepOceanInteraction(delta: number) {
  const damping = Math.exp(-delta * 5.5);
  state.vx *= damping;
  state.vy *= damping;
  state.pulse *= Math.exp(-delta * 4.2);
}

export function getOceanInteractionState() {
  return state;
}
