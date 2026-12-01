import { NavLink, useParams } from 'react-router'
import { useGetModeration } from '../../../api/generated/admin/admin'
import { useGetChallenge } from '../../../api/generated/challenges/challenges'
import { POLL_FAST_MS, POLL_MEDIUM_MS } from '../../../api/polling'
import { typeInfo } from '../../challenges/lib/challengeTypes'
import { ModerationPanel } from '../../moderation/components/ModerationPanel'
import { needsPerson } from '../../moderation/lib/needsPerson'
import { StickerList } from '../../stickers/components/StickerList'
import { BACKEND_UNREACHABLE } from '../../../shared/lib/messages'
import { Icon } from '../../../shared/ui/Icon'
import { DESK_TYPES } from '../lib/deskTypes'
import { ChallengeOverview } from './ChallengeOverview'
import { ChallengeSettings } from './ChallengeSettings'
import { LiveSwitch } from './LiveSwitch'

/** Everything about one challenge: how it is doing, the review of what people sent, its stickers and its settings. */
export function ChallengeWorkspace() {
  const { slug = '', section = 'overview' } = useParams()
  const { data: challenge, error } = useGetChallenge(slug, { query: { refetchInterval: POLL_MEDIUM_MS } })
  const deleteSubmission = challenge && DESK_TYPES[challenge.type]?.deleteSubmission
  const waiting = useGetModeration(slug, {
    query: { enabled: deleteSubmission !== undefined, refetchInterval: POLL_FAST_MS, select: (overview) => overview.items.filter(needsPerson).length },
  })

  if (!challenge) {
    return <p className="work-note">{error?.status === 404 ? 'This challenge does not exist (any more).' : error ? BACKEND_UNREACHABLE : 'Loading…'}</p>
  }
  const type = typeInfo(challenge.type)
  const to = (name: string) => `/challenges/${slug}/${name}`

  return (
    <div className="work">
      <header className="work-head">
        <div>
          <span className="work-type">
            <Icon name={type.icon} size={13} strokeWidth={2.6} /> {type.label} · design “{challenge.design}”
          </span>
          <h1>{challenge.title}</h1>
        </div>
        <LiveSwitch challenge={challenge} />
      </header>

      <nav className="tabs work-tabs" aria-label="Sections">
        <NavLink to={to('overview')} className={section === 'overview' ? 'is-active' : ''}>
          Overview
        </NavLink>
        {deleteSubmission && (
          <NavLink to={to('review')} className={section === 'review' ? 'is-active' : ''}>
            Review {waiting.data !== undefined && waiting.data > 0 && <span className="pill-count">{waiting.data}</span>}
          </NavLink>
        )}
        <NavLink to={to('stickers')} className={section === 'stickers' ? 'is-active' : ''}>
          Stickers
        </NavLink>
        <NavLink to={to('settings')} className={section === 'settings' ? 'is-active' : ''}>
          Settings
        </NavLink>
      </nav>

      {section === 'overview' && <ChallengeOverview challenge={challenge} />}
      {section === 'review' && deleteSubmission && (
        <div className="work-body">
          <ModerationPanel slug={slug} onDelete={(id) => deleteSubmission(slug, id)} />
        </div>
      )}
      {section === 'stickers' && (
        <div className="work-body">
          <StickerList slug={slug} />
        </div>
      )}
      {/* keyed by the challenge: unsaved changes of one never show up in another */}
      {section === 'settings' && <ChallengeSettings key={slug} challenge={challenge} />}
    </div>
  )
}
