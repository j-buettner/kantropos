import { AskQuestion } from '#components/ActiveDialogue/AskQuestion.tsx'
import { cn } from '#lib/utils.ts'
import { Dialogue } from '#components/ActiveDialogue/Dialogue.tsx'
import { ExampleQuestions } from '#components/ActiveDialogue/ExampleQuestions.tsx'
import { examples } from '#lib/questions.ts'
import { useEffect, useRef } from 'react'
import { UseActiveDialogue } from '#hooks/useActiveDialogue/useActiveDialogue.tsx'
import { ActiveDialogueState } from '#hooks/useActiveDialogue/activeDialogueReducer.ts'

interface ActiveDialogueProps {
  sendQuestion: UseActiveDialogue['sendQuestion']
  fetchReferencesForExchange: UseActiveDialogue['fetchReferencesForExchange']
  exchanges: ActiveDialogueState['exchanges']
  newExchange: ActiveDialogueState['newExchange']
  dialogueId: ActiveDialogueState['dialogueId']
  selectedExchangeId?: ActiveDialogueState['exchanges'][number]['id']
  downloadDialogue: UseActiveDialogue['downloadDialogue']
}

export function ActiveDialogue(props: ActiveDialogueProps) {
  const sharedPadding = 'px-5 xl:px-8'
  const scrollDownContainerRef = useScrollDown(props)
  const showDialogue = props.dialogueId !== undefined || props.newExchange

  return (
    <div
      className={cn('grid grid-cols-1 grid-rows-[auto_min-content]', 'h-full')}
    >
      <div
        ref={scrollDownContainerRef}
        className={cn('overflow-y-auto pt-8', sharedPadding)}
      >
        {showDialogue ? (
          <Dialogue
            fetchReferencesForExchange={props.fetchReferencesForExchange}
            exchanges={props.exchanges}
            newExchange={props.newExchange}
            selectedExchangeId={props.selectedExchangeId}
          />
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
        <AskQuestion
          sendQuestion={props.sendQuestion}
          downloadDialogue={props.downloadDialogue}
          dialogueId={props.dialogueId}
        />
      </div>
    </div>
  )
}

function useScrollDown(props: ActiveDialogueProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (containerRef.current === null) {
      return
    }
    containerRef.current.scrollTop = containerRef.current.scrollHeight
  }, [props.exchanges, props.newExchange])

  return containerRef
}
