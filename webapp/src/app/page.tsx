'use client'

import { useActiveDialogue } from '@/hooks'
import { ActiveDialogue } from '@/components/ActiveDialogue'
import { References } from '@/components/References'
import { Sidebar } from '@/components/Sidebar'
import { cn } from '@/lib/utils'

export default function Home() {
  const activeDialogueStore = useActiveDialogue()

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
          sendQuestion={activeDialogueStore.sendQuestion}
          startNewDialogue={activeDialogueStore.startNewDialogue}
          refetchHistory={activeDialogue.refetchHistory}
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
