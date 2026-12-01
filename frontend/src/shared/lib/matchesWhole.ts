/**
 * Whether the whole text fits the pattern. The patterns in the API description (and so in the generated
 * *.zod.ts files) describe the whole value, as the backend checks it, but as a JavaScript expression they
 * would also be happy with a fitting piece somewhere inside.
 */
export function matchesWhole(pattern: RegExp, text: string): boolean {
  return new RegExp(`^(?:${pattern.source})$`, pattern.flags).test(text)
}
