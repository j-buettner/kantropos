import { DialoguesResponse } from '#lib/dialogue.types.ts'
import { DialogueHistory } from '#components/Sidebar/DialogueHistory.tsx'
import { iconPrefixSize } from '#lib/utils.ts'
import { FolderClock } from 'lucide-react'

interface HistoryBoxProps {
  dialoguesHistory: DialoguesResponse
  disableInteraction: boolean
}

export function HistoryBox(props: HistoryBoxProps) {
  return (
    <div className={'text-sm'}>
      <div
        className={
          'flex flex-row font-medium justify-center mb-2 bg-secondary text-secondary-foreground rounded-md p-2'
        }
      >
        <FolderClock className={iconPrefixSize('small')} />
        History
      </div>
      <DialogueHistory history={props.dialoguesHistory} disableInteraction={props.disableInteraction} />
    </div>
  )
}
