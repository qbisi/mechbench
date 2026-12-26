import type {
  CatalogJson,
  CatalogSkill,
  CatalogSkillSlot,
  CatalogUnit,
} from '../types/engine';

/** Resolves a unit's declared `role === "main"` slot and backing `SkillSpec`. */
export function resolveUnitMainSkill(
  catalog: Pick<CatalogJson, 'skills'> | null | undefined,
  unit: Pick<CatalogUnit, 'skill_slots'> | null | undefined,
): { slotId: string; slot: CatalogSkillSlot; skill: CatalogSkill } | null {
  if (!catalog?.skills || !unit?.skill_slots) return null;
  for (const [slotId, slot] of Object.entries(unit.skill_slots)) {
    if (slot.role !== 'main') continue;
    const skill = catalog.skills[slot.skill];
    if (skill) return { slotId, slot, skill };
  }
  return null;
}

/** Computes a skill's nominal display damage at 1-based `unitLevel`. */
export function resolveSkillDamageAtLevel(
  skill: CatalogSkill | null | undefined,
  unitLevel: number,
): number {
  if (!skill?.effects) return 0;
  const lv = Math.max(1, Math.floor(unitLevel));

  const selfDestruct = skill.effects.on_cast?.find(
    (entry): entry is Extract<typeof entry, { type: 'self_destruct' }> =>
      entry.type === 'self_destruct',
  );
  if (selfDestruct) {
    if ((selfDestruct.explosion.attack_base ?? 0) > 0) {
      return (selfDestruct.explosion.attack_base ?? 0) * lv;
    }
    if (selfDestruct.explosion.amount.kind === 'flat') {
      return selfDestruct.explosion.amount.value;
    }
    return 0;
  }

  const damage = skill.effects.on_hit?.find(
    (entry): entry is Extract<typeof entry, { type: 'damage' }> =>
      entry.type === 'damage',
  );
  if (!damage) return 0;
  switch (damage.amount.kind) {
    case 'flat':
      return damage.amount.value * lv;
    case 'by_level': {
      const values = damage.amount.values;
      if (values.length === 0) return 0;
      return values[Math.min(lv - 1, values.length - 1)] ?? 0;
    }
    case 'rate_of_main':
      return 0;
  }
}

/** Returns shots per attack volley for a skill (always >= 1). */
export function resolveSkillShots(skill: CatalogSkill | null | undefined): number {
  if (!skill) return 1;
  if (skill.delivery.type === 'projectile' && skill.delivery.count > 1) {
    return skill.delivery.count;
  }
  return 1;
}
