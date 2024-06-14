import { LLMQuery } from '@/hooks/useLLMQuery'
import { AskQuestion } from '@/components/ChatDialogue/AskQuestion'
import { cn } from '@/lib/utils'
import { Dialogue } from '@/components/ChatDialogue/Dialogue'
import { ExampleQuestions } from '@/components/ChatDialogue/ExampleQuestions'
import { examples } from '@/lib/questions'
import { useEffect, useRef } from 'react'

interface ChatDialogueProps {
  sendQuestion: LLMQuery['sendQuestion']
  dialogue: LLMQuery['dialogue']
  error: LLMQuery['error']
}

export function ChatDialogue(props: ChatDialogueProps) {
  const sharedPadding = 'px-5 xl:px-8'
  const containerRef = useScrollDown(props.dialogue)
  return (
    <div
      className={cn('grid grid-cols-1 grid-rows-[auto_min-content]', 'h-full')}
    >
      <div
        ref={containerRef}
        className={cn('overflow-y-auto pt-8', sharedPadding)}
      >
        {props.dialogue.length > 0 ? (
          <Dialogue dialogue={props.dialogue} />
        ) : (
          <ExampleQuestions
            questions={examples}
            sendQuestion={props.sendQuestion}
          />
        )}
      </div>
      <div
        className={cn(
          sharedPadding,
          'pb-8 pt-4 xl:pt-4',
          'flex justify-center',
        )}
      >
        <AskQuestion sendQuestion={props.sendQuestion} />
      </div>
    </div>
  )
}

function useScrollDown(dialogue: LLMQuery['dialogue']) {
  const containerRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (containerRef.current === null) {
      return
    }
    containerRef.current.scrollTop = containerRef.current.scrollHeight
  }, [dialogue])
  return containerRef
}
