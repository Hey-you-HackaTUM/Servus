import { Link } from 'react-router'
import { useListChallenges } from '../../../api/generated/challenges/challenges'
import { POLL_SLOW_MS } from '../../../api/polling'
import { NO_CONNECTION } from '../../../shared/lib/messages'
import { CitizenShell } from '../../../shared/ui/CitizenShell'
import { Icon } from '../../../shared/ui/Icon'
import { typeInfo } from '../lib/challengeTypes'
import { OVERVIEW_PATH, pagePath } from '../lib/paths'
import '../../../styles/citizen.css'

/** The start page: every challenge that is running, one tap away. */
export function StartPage() {
  const { data, isError } = useListChallenges({ query: { refetchInterval: POLL_SLOW_MS } })
  const running = data?.filter((challenge) => challenge.status === 'LIVE')

  return (
    <CitizenShell>
      <section className="c-card">
        <h1 className="c-title">Pick a challenge</h1>
        <p className="c-lead">Each one takes a few seconds. Nobody has to know anyone.</p>
        {running === undefined ? (
          <p className="c-small">{isError ? NO_CONNECTION : 'Loading…'}</p>
        ) : running.length === 0 ? (
          <p className="c-lead">Nothing is running right now. Come back soon!</p>
        ) : (
          <ul className="c-list">
            {running.map((challenge) => (
              <li key={challenge.slug}>
                <Link to={pagePath(challenge.slug)}>
                  <span className="c-list-icon">
                    <Icon name={typeInfo(challenge.type).icon} size={18} strokeWidth={2.3} />
                  </span>
                  <span className="c-list-text">
                    <strong>{challenge.title}</strong>
                    <small>{challenge.instruction || typeInfo(challenge.type).blurb}</small>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <footer className="c-foot">
        <Link to={OVERVIEW_PATH}>See what is going on</Link>
      </footer>
    </CitizenShell>
  )
}
