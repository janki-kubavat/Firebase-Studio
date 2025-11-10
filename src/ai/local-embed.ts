/**
 * Local deterministic embedding fallback.
 * This is NOT a replacement for real LLM embeddings but is useful for local dev when
 * external embedding services are not available.
 */
export function localEmbed(text: string, dim = 512): number[] {
  // Simple hash -> xorshift pseudo RNG to produce deterministic vector
  let h = 2166136261 >>> 0;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }

  // xorshift32 seeded with h
  let seed = h || 1;
  function rand() {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    // normalize to [-1,1]
    return ((seed >>> 0) / 0xffffffff) * 2 - 1;
  }

  const vec: number[] = new Array(dim);
  for (let i = 0; i < dim; i++) vec[i] = rand();
  return vec;
}
