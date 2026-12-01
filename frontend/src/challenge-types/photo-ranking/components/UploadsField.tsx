import type { PhotoRankingSettings } from '../../../api/generated/model'

type Props = { settings: PhotoRankingSettings; onChange: (settings: PhotoRankingSettings) => void }

/** Whether visitors may add their own photos to the ranking. */
export function UploadsField({ settings, onChange }: Props) {
  return (
    <label className="switch">
      <input type="checkbox" checked={settings.uploadsOpen ?? false} onChange={(event) => onChange({ ...settings, uploadsOpen: event.target.checked })} />
      <span className="switch-track" />
      <span>
        Visitors can upload photos <small>Each upload is reviewed before it joins the ranking. Your own photos take part at once.</small>
      </span>
    </label>
  )
}
