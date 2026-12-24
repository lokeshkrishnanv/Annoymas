/** Joins class names, skipping empty values. */
export function cx(...parts: Array<string | false | null | undefined>): string {
  let out = '';
  for (const p of parts) if (p) out = out ? `${out} ${p}` : p;
  return out;
}

/** Joins id references for aria-describedby, skipping empty values. Returns undefined when nothing is left. */
export function idRefs(...ids: Array<string | false | null | undefined>): string | undefined {
  const s = cx(...ids);
  return s || undefined;
}
