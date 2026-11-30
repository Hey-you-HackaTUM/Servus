import type { Quest } from '../../../domain/quest'
import { IMAGE_SETS, memeEntries, pollVotes, relayInbox } from '../../../mocks/dashboardData'
import { CheckinFlow } from './CheckinFlow'
import { PollFlow } from './PollFlow'
import { RelayFlow } from './RelayFlow'
import { TextFlow } from './TextFlow'
import { VoteFlow } from './VoteFlow'

/** The mock flow of a quest's building block. What people enter stays in the browser. */
export function DemoFlow({ quest }: { quest: Quest }) {
  const { config } = quest
  switch (quest.mechanic) {
    case 'checkin':
      return <CheckinFlow />
    case 'text':
      return <TextFlow question={config.question} shownOn="the city displays" />
    case 'relay':
      return <RelayFlow inbox={relayInbox[quest.id] ?? config.starter} />
    case 'poll':
      return <PollFlow question={config.question} options={config.options} votes={pollVotes[quest.id]} />
    case 'meme':
      return <VoteFlow question="This or that?" theme={config.question} pool={memeEntries} allowUpload shownOn="on the Marienplatz display on Friday" />
    case 'ranking':
      return <VoteFlow question={config.question || 'This or that?'} pool={IMAGE_SETS[config.imageSet]?.items ?? []} showCaptions />
  }
}
