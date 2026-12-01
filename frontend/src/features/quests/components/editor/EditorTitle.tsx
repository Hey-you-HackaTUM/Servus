import { Icon } from '../../../../shared/ui/Icon'

type Props = { isNew: boolean; onPreview: () => void }

/** The heading of the editor, with the link that opens the quest as a citizen sees it. */
export function EditorTitle({ isNew, onPreview }: Props) {
  return (
    <div className="editor-title-row">
      <h2 className="editor-title">
        {isNew ? (
          <>
            New <em>quest</em>
          </>
        ) : (
          <>
            Edit <em>quest</em>
          </>
        )}
      </h2>
      <button type="button" className="link preview-link" onClick={onPreview}>
        Citizen view <Icon name="external" size={13} />
      </button>
    </div>
  )
}
