import { Brand } from '../../../shared/ui/Brand'

/** The bar on top of the desk: the brand. Everything to go to is in the panel below (DeskPage). */
export function TopBar() {
  return (
    <header className="topbar">
      <div className="brand">
        <Brand height={50} tone="yellow" />
        <span className="brand-title">
          <strong>Quest desk</strong>
          <span>Challenges, reviews and stickers</span>
        </span>
      </div>
    </header>
  )
}
