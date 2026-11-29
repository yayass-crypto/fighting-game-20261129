// ai.js — the CPU opponent for P2 (toggle on the title screen, key C).
// One job: decide P2's input each frame from the match state.
export function makeCpu() {
  return { thinkT: 0, plan: 'approach', planT: 0, jumpAt: 0 };
}

export function cpuInput(cpu, me, foe, world) {
  cpu.thinkT++;
  cpu.planT--;
  const dist = Math.abs(foe.x - me.x);
  const dirToFoe = foe.x > me.x ? 1 : -1;

  if (cpu.planT <= 0) {
    const r = world.rng();
    if (me.hp < 25 && r < 0.4) cpu.plan = 'block'; // hurt: turtle up and survive
    else if (dist > 240) cpu.plan = r < 0.7 ? 'approach' : 'dash';
    else if (dist > 120) cpu.plan = r < 0.5 ? 'approach' : (r < 0.8 ? 'kick' : 'jumpIn');
    else cpu.plan = r < 0.35 ? 'jab' : (r < 0.6 ? 'heavy' : (r < 0.8 ? 'upper' : 'block'));
    if (me.meter >= 100 && dist < 300 && r < 0.5) cpu.plan = 'special';
    cpu.planT = 20 + Math.floor(world.rng() * 30);
  }

  const input = { left: false, right: false, jump: false, block: false, jab: false, heavy: false, kick: false, upper: false, special: false, dash: false };
  const toward = dirToFoe === 1 ? 'right' : 'left';
  const away = dirToFoe === 1 ? 'left' : 'right';

  // React: block a telegraphed attack when close.
  if (foe.state === 'attack' && dist < 160 && world.rng() < 0.5) {
    input.block = true;
    return input;
  }

  switch (cpu.plan) {
    case 'approach': input[toward] = true; break;
    case 'dash': input[toward] = true; input.dash = cpu.thinkT % 30 === 0; break;
    case 'jumpIn': input.jump = true; input[toward] = true; break;
    case 'jab': input.jab = cpu.thinkT % 12 === 0; break;
    case 'heavy': input.heavy = cpu.thinkT % 18 === 0; break;
    case 'kick': input.kick = cpu.thinkT % 14 === 0; break;
    case 'upper': input.upper = cpu.thinkT % 16 === 0; break;
    case 'special': input.special = true; break;
    case 'block': input.block = true; input[away] = true; break;
    default: break;
  }
  return input;
}
