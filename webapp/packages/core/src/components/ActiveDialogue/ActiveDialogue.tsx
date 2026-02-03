import { AskQuestion } from '#components/ActiveDialogue/AskQuestion.tsx'
import { cn } from '#lib/utils.ts'
import { Dialogue } from '#components/ActiveDialogue/Dialogue.tsx'
import { ExampleQuestions } from '#components/ActiveDialogue/ExampleQuestions.tsx'
import { examples } from '#lib/questions.ts'
import { useEffect, useRef } from 'react'
import { UseActiveDialogue } from '#hooks/useActiveDialogue/useActiveDialogue.tsx'
import { ActiveDialogueState } from '#hooks/useActiveDialogue/activeDialogueReducer.ts'
import { Dialog } from '#components/ui/Dialog.tsx'
import { CorpusQuery } from '#lib/corpus.types.ts'
import { CorpusSelector } from '#components/CorpusSelector/CorpusSelectorModal.tsx'
import { ErrorAlert } from '#components/ui/ErrorAlert.tsx'

interface ActiveDialogueProps {
  sendQuestion: UseActiveDialogue['sendQuestion']
  fetchReferencesForExchange: UseActiveDialogue['fetchReferencesForExchange']
  exchanges: ActiveDialogueState['exchanges']
  newExchange: ActiveDialogueState['newExchange']
  dialogueId: ActiveDialogueState['dialogueId']
  selectedExchangeId?: ActiveDialogueState['exchanges'][number]['id']
  corpusQuery: CorpusQuery
  downloadDialogue: UseActiveDialogue['downloadDialogue']
  deepSearch: ActiveDialogueState['deepSearch']
  getFollowUpQuestions: UseActiveDialogue['getFollowUpQuestions']
  sendFollowUpQuestions: UseActiveDialogue['sendFollowUpQuestions']
  dialogueError?: ActiveDialogueState['error']
  corpusError?: CorpusQuery['error']
}

export function ActiveDialogue(props: ActiveDialogueProps) {
  const sharedPadding = 'px-5 xl:px-8'
  const scrollDownContainerRef = useScrollDown(props)
  const showDialogue = props.dialogueId !== undefined || props.newExchange
  const disableInteractions =
    props.newExchange !== undefined ||
    props.deepSearch?.followUpQuestionsState?.status === 'pending' ||
    props.deepSearch?.deepSearchProcessState?.status === 'pending' ||
    props.corpusQuery.loading

  return (
    <div
      className={cn('grid grid-cols-1 grid-rows-[auto_min-content]', 'h-full')}
    >
      <div
        ref={scrollDownContainerRef}
        className={cn(
          'overflow-y-auto pt-8',
          sharedPadding,
          props.corpusError && 'flex flex-col items-center gap-y-4',
        )}
      >
        {showDialogue ? (
          <Dialogue
            fetchReferencesForExchange={props.fetchReferencesForExchange}
            exchanges={props.exchanges}
            newExchange={props.newExchange}
            selectedExchangeId={props.selectedExchangeId}
            deepSearch={props.deepSearch}
            getFollowUpQuestions={props.getFollowUpQuestions}
            sendFollowUpQuestions={props.sendFollowUpQuestions}
            error={props.dialogueError}
          />
        ) : (
          <ExampleQuestions
            questions={examples}
            sendQuestion={props.sendQuestion}
          />
        )}
        {props.corpusError && (
          <ErrorAlert classNames={'w-full max-w-2xl'} message={props.corpusError} />
        )}
      </div>
      <div
        className={cn(
          sharedPadding,
          'pb-8 pt-4 xl:pt-4',
          'flex justify-center',
        )}
      >
        <Dialog>
          <AskQuestion
            sendQuestion={props.sendQuestion}
            selectedCorpus={props.corpusQuery.selectedCorpus}
            downloadDialogue={props.downloadDialogue}
            dialogueId={props.dialogueId}
            disableInteraction={disableInteractions}
            onOpenCorpusSelector={props.corpusQuery.fetchAvailableCorpora}
          />
          <CorpusSelector {...props.corpusQuery} />
        </Dialog>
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
  }, [
    props.exchanges,
    props.newExchange,
    props.deepSearch,
    props.dialogueError,
    props.corpusError,
  ])

  return containerRef
}
