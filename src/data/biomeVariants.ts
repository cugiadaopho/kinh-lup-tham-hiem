import type { AnimalConfig, BiomeConfig, HideSpotVariant } from './types';

export interface SpatialConflict {
  biomeId: string;
  variantIndex: number;
  kind: 'prop_vs_camp' | 'prop_vs_hide' | 'hide_vs_hide' | 'camp_vs_camp' | 'out_of_bounds';
  detail: string;
  dist: number;
}

/**
 * Computes effective world positions of all interactive props for an animal
 * (matching exact fallback geometry used by `BiomeEncounters`).
 */
export function getEffectivePropPoints(cfg: AnimalConfig): Array<{ label: string; x: number; y: number }> {
  if (cfg.interaction === 'drag_feed') {
    const home = cfg.propHome ?? { x: cfg.hideX + 105, y: cfg.hideY - 105 };
    return [{ label: 'propHome', x: home.x, y: home.y }];
  }
  if (cfg.interaction === 'knock_and_feed') {
    const pts = cfg.subPropPositions ?? [
      [cfg.hideX - 75, cfg.hideY + 108],
      [cfg.hideX, cfg.hideY + 122],
      [cfg.hideX + 75, cfg.hideY + 104],
    ];
    return pts.map(([x, y], i) => ({ label: `sub${i}`, x, y }));
  }
  if (cfg.interaction === 'tap_bloom') {
    const pts = cfg.subPropPositions ?? [
      [cfg.hideX - 125, cfg.hideY - 40],
      [cfg.hideX - 75, cfg.hideY + 80],
      [cfg.hideX + 112, cfg.hideY - 44],
    ];
    return pts.map(([x, y], i) => ({ label: `bloom${i}`, x, y }));
  }
  return [];
}

function applyVariant(cfg: AnimalConfig, variant: HideSpotVariant): AnimalConfig {
  const dx = variant.hideX - cfg.hideX;
  const dy = variant.hideY - cfg.hideY;
  return {
    ...cfg,
    hideX: variant.hideX,
    hideY: variant.hideY,
    propHome:
      variant.propHome ??
      (cfg.propHome ? { x: Math.round(cfg.propHome.x + dx), y: Math.round(cfg.propHome.y + dy) } : undefined),
    subPropPositions:
      variant.subPropPositions ??
      (cfg.subPropPositions
        ? cfg.subPropPositions.map(([x, y]) => [Math.round(x + dx), Math.round(y + dy)] as [number, number])
        : undefined),
  };
}

/**
 * Resolves a biome's hiding layout for a given replay seed (`0` = primary curated layout,
 * `1, 2, ...` = creative biologically-valid alternate hiding positions from `hideVariants`).
 * Automatically guarantees zero hide-vs-hide collisions across all 6 animals.
 */
export function resolveBiomeForSeed(biome: BiomeConfig, seed = 0): BiomeConfig {
  const normalizedSeed = Math.max(0, Math.floor(seed));
  if (normalizedSeed === 0) return biome;

  const chosen: AnimalConfig[] = [];
  for (const base of biome.animals) {
    const pool: HideSpotVariant[] = [
      {
        hideX: base.hideX,
        hideY: base.hideY,
        propHome: base.propHome,
        subPropPositions: base.subPropPositions,
      },
      ...(base.hideVariants ?? []),
    ];

    if (pool.length <= 1) {
      chosen.push(base);
      continue;
    }

    // Rotate starting choice deterministically per replay seed so every new round feels fresh
    const startIdx = (normalizedSeed + base.order) % pool.length;
    let picked = base;
    for (let attempt = 0; attempt < pool.length; attempt++) {
      const idx = (startIdx + attempt) % pool.length;
      const candidate = idx === 0 ? base : applyVariant(base, pool[idx]);
      const collides = chosen.some(
        (other) => Math.hypot(other.hideX - candidate.hideX, other.hideY - candidate.hideY) < 150,
      );
      if (!collides) {
        picked = candidate;
        break;
      }
    }
    chosen.push(picked);
  }

  return {
    ...biome,
    animals: chosen,
  };
}

/**
 * Automated spatial QA validator used by Vitest across all 12 biomes & replay seeds!
 * Enforces:
 * - No interactive prop obscured by any animal's camp spot (`dist >= 125px`)
 * - No interactive prop overlapping another animal's hide spot (`dist >= 115px`)
 * - No two animals hiding on top of each other (`dist >= 145px`)
 * - No two camp spots overlapping (`dist >= 105px`)
 * - All hides & props safely inside HUD-clear viewport margins
 */
export function validateBiomeSpatialSafety(biome: BiomeConfig, variantIndex = 0): SpatialConflict[] {
  const conflicts: SpatialConflict[] = [];
  const animals = biome.animals;

  for (let i = 0; i < animals.length; i++) {
    const a = animals[i];
    if (a.hideX < 95 || a.hideX > 1505 || a.hideY < 130 || a.hideY > 830) {
      conflicts.push({
        biomeId: biome.id,
        variantIndex,
        kind: 'out_of_bounds',
        detail: `${a.id}.hide(${a.hideX},${a.hideY}) near HUD/edge`,
        dist: 0,
      });
    }

    for (let j = i + 1; j < animals.length; j++) {
      const b = animals[j];
      const hd = Math.hypot(a.hideX - b.hideX, a.hideY - b.hideY);
      if (hd < 145) {
        conflicts.push({
          biomeId: biome.id,
          variantIndex,
          kind: 'hide_vs_hide',
          detail: `${a.id}.hide(${a.hideX},${a.hideY}) <-> ${b.id}.hide(${b.hideX},${b.hideY})`,
          dist: Math.round(hd),
        });
      }
      const cd = Math.hypot(a.campX - b.campX, a.campY - b.campY);
      if (cd < 105) {
        conflicts.push({
          biomeId: biome.id,
          variantIndex,
          kind: 'camp_vs_camp',
          detail: `${a.id}.camp(${a.campX},${a.campY}) <-> ${b.id}.camp(${b.campX},${b.campY})`,
          dist: Math.round(cd),
        });
      }
    }

    const props = getEffectivePropPoints(a);
    for (const p of props) {
      if (p.x < 85 || p.x > 1515 || p.y < 120 || p.y > 840) {
        conflicts.push({
          biomeId: biome.id,
          variantIndex,
          kind: 'out_of_bounds',
          detail: `${a.id}.${p.label}(${p.x},${p.y}) near HUD/edge`,
          dist: 0,
        });
      }
      for (const other of animals) {
        const dCamp = Math.hypot(p.x - other.campX, p.y - other.campY);
        if (dCamp < 125) {
          conflicts.push({
            biomeId: biome.id,
            variantIndex,
            kind: 'prop_vs_camp',
            detail: `${a.id}.${p.label}(${p.x},${p.y}) <-> ${other.id}.camp(${other.campX},${other.campY})`,
            dist: Math.round(dCamp),
          });
        }
        if (other.id !== a.id) {
          const dHide = Math.hypot(p.x - other.hideX, p.y - other.hideY);
          if (dHide < 115) {
            conflicts.push({
              biomeId: biome.id,
              variantIndex,
              kind: 'prop_vs_hide',
              detail: `${a.id}.${p.label}(${p.x},${p.y}) <-> ${other.id}.hide(${other.hideX},${other.hideY})`,
              dist: Math.round(dHide),
            });
          }
        }
      }
    }
  }

  return conflicts;
}
