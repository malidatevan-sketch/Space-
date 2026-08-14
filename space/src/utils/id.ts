let counter = 0;

/** Compact, sortable, collision-safe id generator (no native crypto dependency needed). */
export function generateId(prefix: string): string {
  counter = (counter + 1) % 1_000_000;
  const time = Date.now().toString(36);
  const rand = Math.floor(Math.random() * 1_679_616)
    .toString(36)
    .padStart(4, '0');
  return `${prefix}_${time}${rand}${counter.toString(36)}`;
}
