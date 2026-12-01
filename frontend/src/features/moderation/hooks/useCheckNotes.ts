import { useGetAiCheckInfo } from '../../../api/generated/challenges/challenges'

/** Says who looks at a submission, depending on how the check is set up right now. */
export function useCheckNotes() {
  const { data } = useGetAiCheckInfo()
  return {
    chip: data?.used ? 'Checked by AI and our team' : 'Checked by our team',
    after: data?.automatic
      ? 'An AI checks it first. If it is unsure, a person looks.'
      : data?.used
        ? 'A person decides, with help from an AI check.'
        : 'A person checks it first.',
  }
}
