import type { TextAnswerResults, TextAnswerSettings } from '../../../../api/generated/model'
import type { DesignProps } from '../../../../features/challenges/lib/design'
import { ScreenFrame } from '../../../../features/screen/components/ScreenFrame'
import { ComplimentWall } from './components/ComplimentWall'

/** The compliment board on the big screen: the wall of speech bubbles. */
export default function ComplimentScreen({ challenge, results }: DesignProps<TextAnswerSettings, TextAnswerResults>) {
  return (
    <ScreenFrame challenge={challenge} join="Write a compliment">
      <ComplimentWall title={challenge.title} instruction={challenge.instruction} results={results} />
    </ScreenFrame>
  )
}
