'use client'

import { cn } from '@kantropos/core/utils'
import { ActiveDialogue, References, Sidebar } from '@kantropos/core/components'
import {
  useActiveDialogue,
  useCorpus,
  useDialoguesHistory,
} from '@kantropos/core/hooks'
import { useGetToken, useUserContext } from '@kantropos/core/auth'
import { UolLogo } from '#app/UolLogo.tsx'
import { useMemo } from 'react'

export default function Home() {
  const getToken = useGetToken()
  const corpusQuery = useCorpus({ getToken })
  const activeDialogueStore = useActiveDialogue({ getToken }, corpusQuery)
  const dialogueHistory = useDialoguesHistory(
    { getToken },
    activeDialogueStore.state.refetchHistory,
  )
  const user = useUserContext()
  const activeDialogue = activeDialogueStore.state
  const selectedCorporaDisplayNames = useMemo(() => {
    if (!activeDialogue.selectedExchange?.corpora) return []

    return corpusQuery.availableCorpora
      .filter((corpusData) =>
        activeDialogue.selectedExchange!.corpora.includes(corpusData.corpus),
      )
      .map((corpusData) => corpusData.displayName)
  }, [activeDialogue.selectedExchange, corpusQuery.availableCorpora])
  const disableInteractions =
    (activeDialogue.newExchange !== undefined ||
      (activeDialogue.deepSearch?.followUpQuestionsState &&
        activeDialogue.deepSearch.followUpQuestionsState.status ===
          'pending') ||
      activeDialogue.deepSearch?.deepSearchProcessState?.status ===
        'pending') ??
    false

  return (
    <div
      className={cn(
        'grid grid-cols-[250px_3fr_2fr] xl:grid-cols-[340px_3fr_2fr] grid-rows-1',
        'h-screen max-h-screen',
      )}
    >
      <div className={cn('bg-card border-r p-3', 'overflow-auto')}>
        <Sidebar
          name={user.name}
          logout={user.logout}
          Logo={<UolLogo />}
          dialoguesHistory={dialogueHistory}
          sendQuestion={activeDialogueStore.sendQuestion}
          startNewDialogue={activeDialogueStore.startNewDialogue}
          disableInteraction={disableInteractions}
        />
      </div>
      <main>
        <ActiveDialogue
          sendQuestion={activeDialogueStore.sendQuestion}
          exchanges={activeDialogue.exchanges}
          newExchange={activeDialogue.newExchange}
          dialogueId={activeDialogue.dialogueId}
          fetchReferencesForExchange={
            activeDialogueStore.fetchReferencesForExchange
          }
          selectedExchangeId={activeDialogue.selectedExchange?.exchangeId}
          corpusQuery={corpusQuery}
          downloadDialogue={activeDialogueStore.downloadDialogue}
          deepSearch={activeDialogue.deepSearch}
          getFollowUpQuestions={activeDialogueStore.getFollowUpQuestions}
          sendFollowUpQuestions={activeDialogueStore.sendFollowUpQuestions}
          error={activeDialogue.error}
        />
      </main>
      <aside className={cn('border-l')}>
        {!activeDialogue.loading && (
          <References
            references={activeDialogue.selectedExchange?.references}
            corpora={selectedCorporaDisplayNames}
            viewPDF={activeDialogueStore.viewReferencePDF}
          />
        )}
      </aside>
    </div>
  )
}
