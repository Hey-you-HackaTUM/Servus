import { createChallengeBodySlugMax } from '../../../api/generated/admin/admin.zod'

/**
 * A suggestion for the address of a new challenge, made from its title: "Bestes Café?" becomes "bestes-cafe".
 * Lower-case letters and digits in groups joined by single hyphens, as the backend asks for.
 */
export function slugFromTitle(title: string): string {
  return title
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // accents and umlaut dots
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, createChallengeBodySlugMax)
    .replace(/^-+|-+$/g, '')
}
