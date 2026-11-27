import { Assets, Texture } from 'pixi.js';
import { getChapterById, type BiomeConfig } from '../data/biomes';
import type { AnimalId, BiomeId, ChapterId } from './EventBus';

export interface LoadedBiomeAssets {
  biomeId: BiomeId;
  bgTexture: Texture;
  animalTextures: Record<AnimalId, Texture>;
  urls: string[];
}

/**
 * Multi-Chapter & Multi-Biome Lazy Loader & GPU Memory Manager:
 * - On app boot: ONLY loads Chapter 1 World Map (`world_map_bg.webp` ~191 KB!) -> instant < 1s startup across 12 worlds!
 * - Switching Chapters: lazily streams only that Chapter's World Map (~220 KB).
 * - Entering any Biome: streams ONLY that Biome's background + 6 animal WebP textures (~550 KB).
 * - Leaving / switching Biomes: calls `Assets.unload()` on previous Biome textures to keep mobile VRAM flat (< 180 MB).
 */
export class BiomeAssetLoader {
  private activeLoaded: LoadedBiomeAssets | null = null;

  private configureHighResTexture(tex: Texture): Texture {
    if (tex?.source) {
      tex.source.autoGenerateMipmaps = true;
      tex.source.scaleMode = 'linear';
      tex.source.updateMipmaps?.();
    }
    return tex;
  }

  async loadWorldMap(chapter: ChapterId = 1): Promise<Texture> {
    const cfg = getChapterById(chapter);
    const tex = await Assets.load<Texture>(cfg.mapBgUrl);
    return this.configureHighResTexture(tex);
  }

  async loadBiome(biome: BiomeConfig): Promise<LoadedBiomeAssets> {
    if (this.activeLoaded && this.activeLoaded.biomeId === biome.id) {
      return this.activeLoaded;
    }

    await this.unloadActiveBiome();

    const urls = [biome.bgUrl, ...biome.animals.map((a) => a.spriteUrl)];
    const textures = await Promise.all(
      urls.map((u) => Assets.load<Texture>(u).then((t) => this.configureHighResTexture(t))),
    );

    const bgTexture = textures[0];
    const animalTextures: Record<AnimalId, Texture> = {};
    biome.animals.forEach((a, idx) => {
      animalTextures[a.id] = textures[idx + 1];
    });

    this.activeLoaded = {
      biomeId: biome.id,
      bgTexture,
      animalTextures,
      urls,
    };
    return this.activeLoaded;
  }

  async unloadActiveBiome(): Promise<void> {
    if (!this.activeLoaded) return;
    const urlsToFree = this.activeLoaded.urls;
    this.activeLoaded = null;
    try {
      await Assets.unload(urlsToFree);
    } catch {
      // Ignore already-unloaded entries
    }
  }
}
