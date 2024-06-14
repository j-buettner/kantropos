import { LLMQuery } from '@/hooks/useLLMQuery'
import { cn } from '@/lib/utils'
import { DialogueEntry } from '@/components/ChatDialogue/DialogueEntry'

interface DialogueProps {
  dialogue: LLMQuery['dialogue']
}

export function Dialogue(props: DialogueProps) {
  return (
    <div className={cn('flex flex-col-reverse items-center min-h-full')}>
      <div className='w-full max-w-2xl flex flex-col gap-y-12'>
        {props.dialogue.map((entry, index) => {
          const isLast = index === props.dialogue.length - 1
          return (
            <DialogueEntry key={entry.key} highlight={isLast} entry={entry} />
          )
        })}
      </div>
    </div>
  )
}
