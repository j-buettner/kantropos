'use client'

import { cn } from '@kantropos/core/utils'
import { ActiveDialogue, References, Sidebar } from '@kantropos/core/components'
import { useActiveDialogue, useDialoguesHistory } from '@kantropos/core/hooks'
import { useGetToken, useUserContext } from '@kantropos/core/auth'
import { MpiLogo } from '#app/MpiLogo.tsx'

export default function Home() {
  const getToken = useGetToken()
  const activeDialogueStore = useActiveDialogue({ getToken })
  const dialogueHistory = useDialoguesHistory(
    { getToken },
    activeDialogueStore.state.refetchHistory,
  )
  const user = useUserContext()
  const activeDialogue = activeDialogueStore.state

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
          Logo={<MpiLogo />}
          dialoguesHistory={dialogueHistory}
          sendQuestion={activeDialogueStore.sendQuestion}
          startNewDialogue={activeDialogueStore.startNewDialogue}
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
          downloadDialogue={activeDialogueStore.downloadDialogue}
        />
      </main>
      <aside className={cn('border-l')}>
        {!activeDialogue.loading && (
          <References
            references={activeDialogue.selectedExchange?.references}
          />
        )}
      </aside>
    </div>
  )
}
