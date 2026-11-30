import type { ReactNode } from 'react'
import { MECHANICS } from '../../../domain/quest'
import type { Mechanic, MechanicConfig } from '../../../domain/quest'
import { ImageSetField } from './ImageSetField'
import { PollOptionsField } from './PollOptionsField'
import { QuestionField } from './QuestionField'
import { RelayStarterField } from './RelayStarterField'

type Props = {
  mechanic: Mechanic
  config: MechanicConfig
  onChange: (changes: Partial<MechanicConfig>) => void
  memes?: ReactNode // upload and manage pictures, for the real meme battle
}

/** The fields the chosen building block needs: its question, poll answers, first relay note or picture set. */
export function MechanicSetup({ mechanic, config, onChange, memes }: Props) {
  const { question } = MECHANICS[mechanic]

  return (
    <div className="field block-setup">
      {question && <QuestionField label={question.label} placeholder={question.placeholder} value={config.question} onChange={(value) => onChange({ question: value })} />}
      {mechanic === 'poll' && <PollOptionsField options={config.options} onChange={(options) => onChange({ options })} />}
      {mechanic === 'relay' && <RelayStarterField value={config.starter} onChange={(starter) => onChange({ starter })} />}
      {mechanic === 'ranking' && <ImageSetField value={config.imageSet} onPick={(imageSet) => onChange({ imageSet })} />}
      {mechanic === 'meme' &&
        (memes ?? (
          <p className="block-note">
            People tap the funnier of two memes. Picture uploads work in “Meme of hackaTUM” for now: new quests are not
            connected to the backend yet.
          </p>
        ))}
    </div>
  )
}
