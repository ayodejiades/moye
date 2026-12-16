/** The noun that goes with a count. Every counted noun in a lesson is picked here. */
export function nounFor(count: number, one: string, many: string): string {
  return count === 1 ? one : many;
}
