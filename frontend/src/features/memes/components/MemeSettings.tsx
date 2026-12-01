import { useQueryClient } from '@tanstack/react-query'
import { useUpdateChallenge } from '../../../api/generated/admin/admin'
import { useGetChallenges } from '../../../api/generated/challenges/challenges'
import { POLL_FAST_MS } from '../../../api/polling'
import { TRY_AGAIN } from '../../../shared/lib/messages'
import { MemeManager } from './MemeManager'

/** Part of the meme battle's settings: the team's pictures and whether visitors may add their own. */
export function MemeSettings() {
  const client = useQueryClient()
  const { data } = useGetChallenges({ query: { refetchInterval: POLL_FAST_MS } })
  const update = useUpdateChallenge({ mutation: { onSettled: () => client.invalidateQueries() } })

  return (
    <div className="field">
      <span>
        Memes <small>changes here are live at once</small>
      </span>
      <label className="switch">
        <input
          type="checkbox"
          checked={data?.memes.visitor_uploads ?? false}
          disabled={!data || update.isPending}
          onChange={(e) => update.mutate({ slug: 'memes', data: { visitor_uploads: e.target.checked } })}
        />
        <span className="switch-track" />
        <span>
          Visitors can upload memes <small>Each upload is checked before it joins the battle</small>
        </span>
      </label>
      {update.isError && (
        <p className="memes-error" role="alert">
          {TRY_AGAIN}
        </p>
      )}
      <MemeManager />
    </div>
  )
}
