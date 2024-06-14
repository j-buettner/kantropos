'use client'

import { useLLMQuery } from '@/hooks/useLLMQuery'
import { ChatDialogue } from '@/components/ChatDialogue'
import { References } from '@/components/References'
import { Sidebar } from '@/components/Sidebar'
import { cn } from '@/lib/utils'

export default function Home() {
  const query = useLLMQuery()

  return (
    <div
      className={cn(
        'grid grid-cols-[250px_3fr_2fr] xl:grid-cols-[340px_3fr_2fr] grid-rows-1',
        'h-screen max-h-screen',
      )}
    >
      <div className={cn('bg-card border-r p-3', 'overflow-auto')}>
        <Sidebar
          sendQuestion={query.sendQuestion}
          resetDialogue={query.resetDialogue}
        />
      </div>
      <main>
        <ChatDialogue
          sendQuestion={query.sendQuestion}
          dialogue={query.dialogue}
          error={query.error}
        />
      </main>
      <aside className={cn('border-l')}>
        <References reference={query.reference} />
      </aside>
    </div>
  )
}
