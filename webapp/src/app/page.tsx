'use client'

import { useLLMChat } from '@/hooks'
import { ChatDialogue } from '@/components/ChatDialogue'
import { References } from '@/components/References'
import { Sidebar } from '@/components/Sidebar'
import { cn } from '@/lib/utils'
import { useState } from 'react'

export default function Home() {
  const query = useLLMChat()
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
      <aside ref={setContainer} className={cn('border-l contain-strict')}>
        <References references={query.references} container={container} />
      </aside>
    </div>
  )
}
