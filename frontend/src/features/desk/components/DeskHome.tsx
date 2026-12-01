import { Link } from 'react-router'
import { Icon } from '../../../shared/ui/Icon'

/** What the desk shows while no challenge is open. */
export function DeskHome() {
  return (
    <div className="work-empty">
      <h1>
        Pick a <em>challenge</em>
      </h1>
      <p>Open one from the list to see how it is doing, review what people sent, and manage its stickers. Or start a new one.</p>
      <Link className="btn btn-primary" to="/new">
        <Icon name="plus" size={16} /> New challenge
      </Link>
    </div>
  )
}
