import { findBrandEntry, findModelEntry, getFallbackImageForCar } from '../data/carCatalog';

const lookupCache = new Map<string, string | null>();

async function fetchWikiThumbnail(title: string, signal?: AbortSignal): Promise<string | null> {
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`;
  try {
    const res = await fetch(url, { signal, headers: { Accept: 'application/json' } });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      thumbnail?: { source?: string };
      originalimage?: { source?: string };
    };
    const thumb = data.thumbnail?.source || data.originalimage?.source || null;
    if (thumb && thumb.startsWith('https://')) {
      return thumb;
    }
    return null;
  } catch {
    return null;
  }
}

export interface CarPhotoLookupResult {
  url: string;
  source: 'model' | 'brand' | 'fallback';
}

export async function lookupAutoCarPhoto(
  brandName: string,
  modelName: string,
  _year: number,
  signal?: AbortSignal,
): Promise<CarPhotoLookupResult> {
  const brandEntry = findBrandEntry(brandName);
  const modelEntry = findModelEntry(brandEntry, modelName);
  const fallback = getFallbackImageForCar({
    brand: brandName,
    modelName,
    model: modelName,
    name: `${brandName} ${modelName}`,
  });

  if (!brandName.trim() || !modelName.trim()) {
    return { url: fallback, source: 'fallback' };
  }

  const cacheKey = `${brandName}::${modelName}`.toLowerCase();
  if (lookupCache.has(cacheKey)) {
    const cached = lookupCache.get(cacheKey);
    if (cached) return { url: cached, source: 'model' };
    return { url: fallback, source: 'fallback' };
  }

  // Try exact model wiki summary first
  const candidates: string[] = [];
  if (modelEntry?.wikiTitle) {
    candidates.push(modelEntry.wikiTitle);
  } else if (brandEntry) {
    candidates.push(`${brandEntry.en} ${modelName}`);
  } else {
    candidates.push(`${brandName} ${modelName}`);
  }

  for (const candidate of candidates) {
    const img = await fetchWikiThumbnail(candidate, signal);
    if (img) {
      lookupCache.set(cacheKey, img);
      return { url: img, source: 'model' };
    }
  }

  // Fallback to brand overview image if exact model photo wasn't found
  if (brandEntry) {
    const brandImg = await fetchWikiThumbnail(brandEntry.en, signal);
    if (brandImg) {
      lookupCache.set(cacheKey, brandImg);
      return { url: brandImg, source: 'brand' };
    }
  }

  lookupCache.set(cacheKey, null);
  return { url: fallback, source: 'fallback' };
}
