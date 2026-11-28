import { timeAgo } from '../../lib/format'
import { Icon } from '../../lib/icons'
import type { Moment } from '../../mocks/dashboardData'
import { CATEGORY } from '../../mocks/dashboardData'

export function MomentsFeed({ items, now }: { items: Moment[]; now: number }) {
  return (
    <section className="moments" aria-label="Shared moments">
      <p className="sheet-note">
        <Icon name="display" size={13} /> These moments run on 4 city displays right now.
      </p>
      <ul className="moment-list">
        {items.map((m) => (
          <li key={m.id} className="moment">
            <span className="moment-mark" style={{ background: CATEGORY[m.category].color }}>
              <Icon name={m.category} size={12} strokeWidth={2.4} />
            </span>
            <div className="moment-body">
              <p>{m.text}</p>
              <div className="moment-meta">
                <span>
                  {m.place} · {timeAgo(m.createdAt, now)}
                </span>
                <span className="hyt" title='"Hey, you too!" reactions'>
                  <Icon name="heyyou" size={14} />
                  <span key={m.heyYouToo} className="hyt-count">
                    {m.heyYouToo}
                  </span>
                </span>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
