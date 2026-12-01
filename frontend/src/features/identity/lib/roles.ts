import type { UserResponseRole } from '../../../api/generated/model'

type RoleInfo = { label: string; may: string }

/** What someone may do in the quest desk, as people read it. In the order the roles are offered. */
export const ROLES: Record<UserResponseRole, RoleInfo> = {
  ORGANIZER: { label: 'Organizer', may: 'Challenges, reviews and stickers' },
  ADMIN: { label: 'Admin', may: 'Everything an organizer may, and who may sign in' },
}
