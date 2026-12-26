export type HostMode = 'http';

export interface HostCapabilities {
  mode: HostMode;
  game_build: string;
  pack_id?: string;
  pack_version?: string;
  fingerprint?: string;
  behavior_machines?: string[];
  has_pack_assets?: boolean;
  local_library: boolean;
}

export interface AssetRefJson {
  pack_id: string;
  path: string;
}

export interface AssetsManifestJson {
  schema_version: number;
  i18n?: Record<string, AssetRefJson | string>;
  files?: Record<string, AssetRefJson | string>;
  visuals?: Record<string, unknown>;
}

export interface I18nEntryJson {
  name?: string;
  summary?: string;
  effect?: string;
  description?: string;
  codex?: string;
}

export interface I18nLocaleTableJson {
  units?: Record<string, I18nEntryJson>;
  technologies?: Record<string, Record<string, I18nEntryJson>>;
  equipments?: Record<string, I18nEntryJson>;
  commander_skills?: Record<string, I18nEntryJson>;
  officers?: Record<string, I18nEntryJson>;
  energy_tower_skills?: Record<string, I18nEntryJson>;
  buildings?: Record<string, I18nEntryJson>;
  buffs?: Record<string, I18nEntryJson>;
}

export interface ModPackAssetsJson {
  manifest: AssetsManifestJson;
  i18n: Record<string, I18nLocaleTableJson>;
}

export interface LibraryEntry {
  id: string;
  root: string;
  relative_path: string;
  display_name: string;
  extension: string;
  size_bytes: number;
}

export type RoundStatusKind = 'pending' | 'computing' | 'ready' | 'failed';

export interface RoundSummary {
  index: number;
  round: number;
  key: string;
  status: RoundStatusKind;
  ticks?: number;
  seed?: number;
  seed_source?: string;
  error?: string;
  warnings?: string[];
}

export interface SessionSummary {
  id: string;
  title: string;
  kind: string;
  producer: string;
  source_label: string;
  single_round: boolean;
  core_maximums?: [number | null, number | null];
  warnings: string[];
  rounds: RoundSummary[];
}

export interface CoreOfficer {
  key: string;
}

export interface CoreSummary {
  seat: 'blue' | 'red';
  begin: number | null;
  damage: number;
  supply: number;
  officers?: CoreOfficer[];
}

export interface Timeline {
  schema: string;
  schema_version: number;
  producer: string;
  round: number;
  ticks: number;
  ticks_per_second: number;
  cores: [CoreSummary, CoreSummary];
  [key: string]: unknown;
}

export interface RoundTimelinePayload {
  session_id: string;
  index: number;
  round: number;
  producer: string;
  seed?: number;
  seed_source?: string;
  warnings?: string[];
  timeline: Timeline;
}

export type SkillDeliveryKind =
  | 'projectile'
  | 'instant'
  | 'laser'
  | 'control_beam'
  | 'sweep'
  | 'gate_production';

export type SlotSchedulingKind =
  | 'primary'
  | 'independent'
  | 'join_group'
  | 'side_arm'
  | 'transient_preemptive'
  | 'fsm_controlled';

export type WeaponLayoutKind = 'single' | 'group' | 'standalone';

export type CatalogDamageAmount =
  | { kind: 'flat'; value: number }
  | { kind: 'by_level'; values: number[] }
  | { kind: 'rate_of_main'; rate: number };

export type CatalogExplosionAmount =
  | { kind: 'flat'; value: number }
  | { kind: 'owner_stat'; basis: string; multiplier: number };

export type CatalogSkillEffect =
  | {
      type: 'damage';
      amount: CatalogDamageAmount;
      shield_override?: number;
      ignites_oil?: boolean;
      projectile_strength?: number;
    }
  | {
      type: 'apply_buff';
      id: number;
      duration: number;
      [key: string]: unknown;
    }
  | {
      type: 'spawn_terrain';
      kind: 'fire' | 'oil' | 'fog' | 'acid';
      radius?: number;
      [key: string]: unknown;
    }
  | {
      type: 'self_destruct';
      explosion: {
        attack_base?: number;
        amount: CatalogExplosionAmount;
        friendly_fire: boolean;
        dead_fire?: { life_time: number; radius: number };
      };
    };

export type CatalogSkillDelivery =
  | {
      type: 'projectile';
      count: number;
      release_interval: number;
      speed: number;
      target_offset_radius: number;
      evenly_allocate_targets: boolean;
      extra_search_range: number;
      pre_flight_height: number;
      simulated_motion: boolean;
      interceptible: boolean;
      max_life: number;
    }
  | { type: 'instant' }
  | { type: 'laser'; damage_multipliers: number[] }
  | {
      type: 'control_beam';
      warmup_attack_count: number;
      warmup_damage_multiplier: number;
      keeps_buffs: number[];
    }
  | {
      type: 'sweep';
      perpendicular: boolean;
      length: number;
      width: number;
      sweeps: number;
      damage_times: number;
      damage_interval: number;
      damage_delay: number;
      hit_caps: Array<{ radius: number; max_hit: number }>;
    }
  | {
      type: 'gate_production';
      line: Record<string, unknown>;
    };

export interface CatalogSkill {
  targeting: {
    targets: { ground: boolean; air: boolean };
    min_range?: number;
    range: number;
    attack_half_angle: number;
    lock_target: boolean;
    quick_switch_target: boolean;
    melee?: boolean;
    crosses_shields?: boolean;
    extra_shield_range?: number;
  };
  cadence: {
    timing: {
      interval: number;
      interval_offset: number;
      initial_cooldown: number;
      prepare: number;
      attack_point: number;
      backswing: number;
      cooling: number;
    };
    magazine?: { capacity: number; reload: number };
    gate?: { type: 'around_enemy_count'; select_radius: number; target_count: number };
  };
  delivery: CatalogSkillDelivery;
  impact?: {
    origin?: 'target' | 'self';
    splash_radius?: number;
    windup_interrupt?: 'target_and_angle' | 'uninterruptible';
    retained_reaches_stealth?: boolean;
    shield_blocks_center?: boolean;
    wave?: { interval: number; step_radius: number };
  };
  effects?: {
    on_cast?: CatalogSkillEffect[];
    on_hit?: CatalogSkillEffect[];
    on_kill?: CatalogSkillEffect[];
  };
}

export interface CatalogAmmoPool {
  base: number;
  bonus_by_slot?: Record<string, number>;
}

export interface CatalogSkillSlot {
  order: number;
  role: 'main' | 'extra';
  skill: string;
  unlock?: 'always' | { tech: string };
  initial_state?: 'active' | 'gated' | 'locked';
  deferred_on_travel?: boolean;
  scheduling: { kind: SlotSchedulingKind; [key: string]: unknown };
  topology: {
    layout: WeaponLayoutKind;
    indices: number[];
    per_skill: number;
    fusillade?: boolean;
    allow_same_target?: boolean;
    [key: string]: unknown;
  };
  overrides?: {
    range_offset?: number;
    attack_half_angle?: number;
  };
  policy?: Record<string, unknown>;
}

export interface CatalogUnit {
  id: number;
  deployable?: boolean;
  domain: 'ground' | 'air';
  size?: string;
  max_life: number;
  move_speed: number;
  rotate_speed?: number;
  collision_radius?: number;
  research_limit?: number;
  footprint?: { width: number; depth: number };
  formation?: {
    members: number;
    slot_size?: number;
    footprint?: { width: number; depth: number };
  };
  price?: {
    supply: number;
    upgrade_supply: number;
    unlock_supply?: number;
    wears_equipment?: boolean;
  };
  experience?: {
    upgrade_exp?: number[];
    loot_exp?: number[];
  };
  reactor_score?: number[];
  ammo_pools?: Record<string, CatalogAmmoPool>;
  skill_slots: Record<string, CatalogSkillSlot>;
  localization?: { en?: string; zh?: string };
}

export interface CatalogTech {
  id: number;
  name: string;
  supply: number;
  localization?: { en?: string; zh?: string };
  effect?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface CatalogNamedEntry {
  id: number;
  name?: string;
  localization?: { en?: string; zh?: string };
  effect?: Record<string, unknown>;
  economy?: Record<string, unknown>;
  card?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface CatalogJson {
  schema_version: number;
  build: string;
  skills: Record<string, CatalogSkill>;
  units: Record<string, CatalogUnit>;
  technologies: Record<string, Record<string, CatalogTech>>;
  commander_skills?: Record<string, CatalogNamedEntry>;
  equipments?: Record<string, CatalogNamedEntry>;
  officers?: Record<string, CatalogNamedEntry>;
  energy_tower_skills?: Record<string, CatalogNamedEntry>;
  blueprints?: Record<string, CatalogNamedEntry>;
  maps?: Record<string, unknown>;
}
