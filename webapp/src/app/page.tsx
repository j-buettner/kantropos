'use client'

import { useActiveDialogue } from '@/hooks'
import { ActiveDialogue } from '@/components/ActiveDialogue'
import { References } from '@/components/References'
import { Sidebar } from '@/components/Sidebar'
import { cn } from '@/lib/utils'
import { useState } from 'react'

export default function Home() {
  const activeDialogueStore = useActiveDialogue()
  const [container, setContainer] = useState<HTMLElement | null>(null)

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
        />
      </div>
      <main>
        <ActiveDialogue
          sendQuestion={activeDialogueStore.sendQuestion}
          exchanges={activeDialogueStore.state.exchanges}
          newExchange={activeDialogueStore.state.newExchange}
        />
      </main>
      <aside ref={setContainer} className={cn('border-l contain-strict')}>
        <References
          references={activeDialogueStore.state.selectedExchange.references}
          container={container}
        />
      </aside>
    </div>
  )
}
