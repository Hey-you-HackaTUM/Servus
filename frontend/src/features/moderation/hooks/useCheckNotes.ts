import { useGetModerationInfo } from '../../../api/generated/moderation/moderation'

/** Says honestly who looks at what is submitted to a challenge, depending on how its review is set up right now. */
export function useCheckNotes(slug: string) {
  const { data } = useGetModerationInfo(slug)
  return {
    chip: data?.used ? 'Checked by AI and our team' : 'Checked by our team',
    after: data?.automatic
      ? 'An AI checks it first. If it is unsure, a person looks.'
      : data?.used
        ? 'A person decides, with help from an AI check.'
        : 'A person checks it first.',
  }
}
