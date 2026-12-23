/** The app's line weight by icon size: 16px icons draw a 1px line, 24px 1.2px, 48px 1.8px.
 *  Other sizes keep the line they were drawn with, as do the checkboxes and check-rounds (controls)
 *  and the recommendation button's icons (-recommend: 1.2px at every size). */
const STROKE: Record<number, number> = { 16: 1, 24: 1.2, 48: 1.8 };

const raws = import.meta.glob<string>('./*.svg', { query: '?raw', import: 'default', eager: true });
const urls = import.meta.glob<string>('./*.svg', { query: '?url', import: 'default', eager: true });
const byUrl = new Map(Object.keys(urls).filter((p) => !/check(box|-round)|-recommend/.test(p)).map((p) => [urls[p], raws[p]]));
const cache = new Map<string, string>();

/** The icon's URL with its line set for the size it's shown at. */
export function iconUrl(url: string, size: number): string {
  const px = STROKE[size];
  const raw = byUrl.get(url);
  if (!px || !raw || !/stroke="(?!none)/.test(raw)) return url;
  const key = `${size}:${url}`;
  let out = cache.get(key);
  if (!out) {
    const box = Number(/viewBox="[-\d.]+ [-\d.]+ ([\d.]+)/.exec(raw)?.[1] ?? size);
    const width = raw.includes('non-scaling-stroke') ? px : +((px * box) / size).toFixed(4);
    let svg = raw.replace(/stroke-width="[\d.]+"/g, `stroke-width="${width}"`);
    if (svg === raw && !raw.includes('stroke-width')) svg = raw.replace('<svg', `<svg stroke-width="${width}"`);
    out = `data:image/svg+xml,${encodeURIComponent(svg)}`;
    cache.set(key, out);
  }
  return out;
}
