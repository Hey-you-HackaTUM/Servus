import type { QuestStatus } from '../../../domain/quest'

type Props = {
  isNew: boolean
  status: QuestStatus
  dirty: boolean
  valid: boolean // enough is filled in to save
  onSave: (status?: QuestStatus) => void
}

/** Saving: a new quest or a draft can be kept as a draft or published; a published quest saves its changes. */
export function EditorFooter({ isNew, status, dirty, valid, onSave }: Props) {
  return (
    <footer className="editor-foot">
      {isNew || status === 'draft' ? (
        <>
          <button type="button" className="btn btn-ghost" disabled={!valid} onClick={() => onSave('draft')}>
            Save draft
          </button>
          <button type="button" className="btn btn-primary" disabled={!valid} onClick={() => onSave('live')}>
            Publish
          </button>
        </>
      ) : (
        <>
          <span className="unsaved">{dirty ? 'Unsaved changes' : 'All changes saved'}</span>
          <button type="button" className="btn btn-primary" disabled={!dirty || !valid} onClick={() => onSave()}>
            Save changes
          </button>
        </>
      )}
    </footer>
  )
}
