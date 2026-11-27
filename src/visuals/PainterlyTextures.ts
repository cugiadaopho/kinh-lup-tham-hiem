import type { Texture } from 'pixi.js';
import type { StickerId } from '../core/EventBus';
import type { CoverVisualKind, PropVisualKind, XRayHabitatKind } from '../data/types';
import { TextureCache } from './textures/canvasHelper';
import {
  drawAcornCanvas,
  drawAutumnLeafCanvas,
  drawBlossomPetalCanvas,
  drawCarrotCanvas,
  drawCloverPadCanvas,
  drawCookieCrumbCanvas,
  drawDewdropCanvas,
  drawFlowerBudCanvas,
  drawLotusLeafCanvas,
  drawMagicBerryCanvas,
  drawOakHollowCanvas,
  drawRabbitBurrowCanvas,
  drawRadiantSunCanvas,
  drawSnailHollowCanvas,
} from './textures/propTextures';
import {
  drawAcaciaPodCanvas,
  drawBambooShootCanvas,
  drawBananaCanvas,
  drawClamPadCanvas,
  drawCloudCushionCanvas,
  drawCloudPadCanvas,
  drawCoralGrottoCanvas,
  drawDinoFruitCanvas,
  drawFarmAppleCanvas,
  drawFrostBerryCanvas,
  drawGoldenDateCanvas,
  drawIceCaveCanvas,
  drawIceFloeCanvas,
  drawMossDenCanvas,
  drawMossStoneCanvas,
  drawPearlShellCanvas,
  drawReedsTuftCanvas,
  drawSandstoneCaveCanvas,
  drawSandstoneSlabCanvas,
  drawSavannaGrassCanvas,
  drawSavannaMelonCanvas,
  drawSeaAnemoneBudCanvas,
  drawSeaPearlCanvas,
  drawSeaweedFrondCanvas,
  drawSilverFishCanvas,
  drawSnowDriftCanvas,
  drawSnowflakeCanvas,
  drawStarCloudNestCanvas,
  drawStarFruitCanvas,
  drawStoneCaveCanvas,
  drawTropicalLeafCanvas,
} from './textures/themedProps';
import {
  drawCarvedButtonCanvas,
  drawGlowCanvas,
  drawLeatherBookCanvas,
  drawMagnifyingGlassCanvas,
  drawStarlightShardCanvas,
  drawStickerCanvas,
  drawWoodenMedallionCanvas,
} from './textures/uiTextures';

/**
 * Clean Facade over modular UI & Biome Prop painterly texture generators (All 12 Worlds!).
 * Every procedural texture is generated once on demand and cached in GPU memory.
 */
export class PainterlyTextures {
  private cache = new TextureCache();

  // --- Shared UI & Atmosphere Textures ---
  getGlow(colorHex = '#FFE7A3', size = 256): Texture {
    return this.cache.getOrCreate(`glow_${colorHex}_${size}`, () => drawGlowCanvas(colorHex, size));
  }

  getMagnifyingGlass(radius = 126): Texture {
    return this.cache.getOrCreate(`lens_${radius}`, () => drawMagnifyingGlassCanvas(radius));
  }

  getStarlightShard(): Texture {
    return this.cache.getOrCreate('starlight_shard', drawStarlightShardCanvas);
  }

  getLeatherBookIcon(): Texture {
    return this.cache.getOrCreate('leather_book', drawLeatherBookCanvas);
  }

  getWoodenMedallion(lit: boolean): Texture {
    return this.cache.getOrCreate(`medallion_${lit ? 'lit' : 'dim'}`, () => drawWoodenMedallionCanvas(lit));
  }

  getSticker(id: StickerId): Texture {
    return this.cache.getOrCreate(`sticker_${id}`, () => drawStickerCanvas(id));
  }

  getCarvedButton(
    icon: 'back' | 'music' | 'camera' | 'lock' | 'map' | 'replay' | 'fullscreen',
  ): Texture {
    return this.cache.getOrCreate(`wood_btn_${icon}`, () => drawCarvedButtonCanvas(icon));
  }

  // --- X-Ray Habitats & Radiant Sun ---
  getRabbitBurrow(): Texture {
    return this.cache.getOrCreate('rabbit_burrow', drawRabbitBurrowCanvas);
  }

  getOakHollow(): Texture {
    return this.cache.getOrCreate('oak_hollow', drawOakHollowCanvas);
  }

  getSnailHollow(): Texture {
    return this.cache.getOrCreate('snail_hollow', drawSnailHollowCanvas);
  }

  getXRayHabitat(kind: XRayHabitatKind): Texture | null {
    switch (kind) {
      case 'burrow':
        return this.getRabbitBurrow();
      case 'oak_hollow':
        return this.getOakHollow();
      case 'snail_shell':
        return this.getSnailHollow();
      case 'sandstone_cave':
        return this.cache.getOrCreate('sandstone_cave', drawSandstoneCaveCanvas);
      case 'ice_cave':
        return this.cache.getOrCreate('ice_cave', drawIceCaveCanvas);
      case 'coral_grotto':
        return this.cache.getOrCreate('coral_grotto', drawCoralGrottoCanvas);
      case 'moss_den':
        return this.cache.getOrCreate('moss_den', drawMossDenCanvas);
      case 'stone_cave':
        return this.cache.getOrCreate('stone_cave', drawStoneCaveCanvas);
      case 'cloud_cushion':
        return this.cache.getOrCreate('cloud_cushion', drawCloudCushionCanvas);
      case 'star_cloud_nest':
        return this.cache.getOrCreate('star_cloud_nest', drawStarCloudNestCanvas);
      default:
        return null;
    }
  }

  getRadiantSun(): Texture {
    return this.cache.getOrCreate('radiant_sun', drawRadiantSunCanvas);
  }

  // --- Universal Data-Driven Prop Resolvers (All 12 Worlds!) ---
  getSingleTreat(kind?: PropVisualKind): Texture {
    switch (kind) {
      case 'cookie_crumb':
        return this.cache.getOrCreate('cookie_crumb', drawCookieCrumbCanvas);
      case 'pearl_shell':
        return this.cache.getOrCreate('pearl_shell', drawPearlShellCanvas);
      case 'sea_pearl':
        return this.cache.getOrCreate('sea_pearl', drawSeaPearlCanvas);
      case 'silver_fish':
        return this.cache.getOrCreate('silver_fish', drawSilverFishCanvas);
      case 'savanna_melon':
        return this.cache.getOrCreate('savanna_melon', drawSavannaMelonCanvas);
      case 'acacia_pod':
        return this.cache.getOrCreate('acacia_pod', drawAcaciaPodCanvas);
      case 'farm_apple':
        return this.cache.getOrCreate('farm_apple', drawFarmAppleCanvas);
      case 'banana':
        return this.cache.getOrCreate('banana', drawBananaCanvas);
      case 'golden_date':
        return this.cache.getOrCreate('golden_date', drawGoldenDateCanvas);
      case 'dewdrop':
        return this.cache.getOrCreate('dewdrop_pearl', drawDewdropCanvas);
      case 'dino_fruit':
        return this.cache.getOrCreate('dino_fruit', drawDinoFruitCanvas);
      case 'bamboo_shoot':
        return this.cache.getOrCreate('bamboo_shoot', drawBambooShootCanvas);
      case 'star_fruit':
        return this.cache.getOrCreate('star_fruit', drawStarFruitCanvas);
      case 'acorn':
        return this.cache.getOrCreate('acorn', drawAcornCanvas);
      default:
        return this.cache.getOrCreate('carrot', drawCarrotCanvas);
    }
  }

  getSwipeCover(kind: PropVisualKind | undefined, variant: number): Texture {
    const v = variant % 3;
    switch (kind) {
      case 'blossom_petal':
        return this.cache.getOrCreate(`blossom_petal_${v}`, () => drawBlossomPetalCanvas(v));
      case 'seaweed_frond':
        return this.cache.getOrCreate(`seaweed_frond_${v}`, () => drawSeaweedFrondCanvas(v));
      case 'snowflake':
        return this.cache.getOrCreate(`snowflake_${v}`, () => drawSnowflakeCanvas(v));
      case 'savanna_grass':
        return this.cache.getOrCreate(`savanna_grass_${v}`, () => drawSavannaGrassCanvas(v));
      case 'tropical_leaf':
        return this.cache.getOrCreate(`tropical_leaf_${v}`, () => drawTropicalLeafCanvas(v));
      default:
        return this.cache.getOrCreate(`autumn_leaf_v2_${v}`, () => drawAutumnLeafCanvas(v));
    }
  }

  getRubCover(kind?: CoverVisualKind): Texture {
    switch (kind) {
      case 'clover_pad':
        return this.cache.getOrCreate('clover_pad', drawCloverPadCanvas);
      case 'clam_pad':
        return this.cache.getOrCreate('clam_pad', drawClamPadCanvas);
      case 'ice_floe':
        return this.cache.getOrCreate('ice_floe', drawIceFloeCanvas);
      case 'cloud_pad':
        return this.cache.getOrCreate('cloud_pad', drawCloudPadCanvas);
      case 'sandstone_slab':
        return this.cache.getOrCreate('sandstone_slab', drawSandstoneSlabCanvas);
      case 'reeds_tuft':
        return this.cache.getOrCreate('reeds_tuft', drawReedsTuftCanvas);
      case 'moss_stone':
        return this.cache.getOrCreate('moss_stone', drawMossStoneCanvas);
      case 'snow_drift':
        return this.cache.getOrCreate('snow_drift', drawSnowDriftCanvas);
      default:
        return this.cache.getOrCreate('lotus_leaf_v2', drawLotusLeafCanvas);
    }
  }

  getBloomProp(kind: PropVisualKind | undefined, colorHex: string, darkHex: string): Texture {
    switch (kind) {
      case 'flower_bud':
        return this.cache.getOrCreate(`flower_bud_${colorHex}`, () => drawFlowerBudCanvas(colorHex, darkHex));
      case 'sea_anemone_bud':
        return this.cache.getOrCreate(`anemone_bud_${colorHex}`, () => drawSeaAnemoneBudCanvas(colorHex, darkHex));
      case 'frost_berry':
        return this.cache.getOrCreate(`frost_berry_${colorHex}`, () => drawFrostBerryCanvas(colorHex, darkHex));
      default:
        return this.cache.getOrCreate(`berry_${colorHex}`, () => drawMagicBerryCanvas(colorHex, darkHex));
    }
  }

  // Legacy convenience accessors kept intact
  getCarrot(): Texture {
    return this.getSingleTreat('carrot');
  }
  getLotusLeaf(): Texture {
    return this.getRubCover('lotus');
  }
  getAcorn(): Texture {
    return this.getSingleTreat('acorn');
  }
  getMagicBerry(colorHex: string, darkHex: string): Texture {
    return this.getBloomProp('berry', colorHex, darkHex);
  }
  getAutumnLeaf(variant: number): Texture {
    return this.getSwipeCover('autumn_leaf', variant);
  }
  getCookieCrumb(): Texture {
    return this.getSingleTreat('cookie_crumb');
  }
  getDewdrop(): Texture {
    return this.getSingleTreat('dewdrop');
  }
  getBlossomPetal(variant: number): Texture {
    return this.getSwipeCover('blossom_petal', variant);
  }
  getCloverPad(): Texture {
    return this.getRubCover('clover_pad');
  }
  getFlowerBud(colorHex: string, darkHex: string): Texture {
    return this.getBloomProp('flower_bud', colorHex, darkHex);
  }

  destroy(): void {
    this.cache.destroyAll();
  }
}
