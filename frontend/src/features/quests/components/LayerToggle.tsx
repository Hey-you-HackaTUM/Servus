import { Icon } from '../../../shared/ui/Icon'

/** Switches one kind of open-data place on the map on or off, with the number of places. */
export function LayerToggle({ on, onClick, icon, label, count }: { on: boolean; onClick: () => void; icon: 'bench' | 'drop'; label: string; count: number }) {
  return (
    <button type="button" className={`layer ${on ? 'is-on' : ''}`} aria-pressed={on} onClick={onClick}>
      <Icon name={icon} size={15} strokeWidth={2.2} />
      {label} <small>{count}</small>
    </button>
  )
}
