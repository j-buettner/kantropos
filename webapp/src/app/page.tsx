'use client'

import { History } from '@/components/History'
import { useLLMQuery } from '@/hooks/useLLMQuery'
import { ChatDialog } from '@/components/ChatDialog'
import { Metadata } from '@/components/Metadata'

export default function Home() {
  const { sendQuestion, resetDialogue, dialogue, metadata, error } =
    useLLMQuery()

  return (
    <div className='w-full flex gap-x-8'>
      <div className='basis-1/5 shrink-0'>
        <History sendQuestion={sendQuestion} />
      </div>
      <main className='grow flex flex-col gap-y-8'>
        <ChatDialog
          sendQuestion={sendQuestion}
          resetDialogue={resetDialogue}
          dialogue={dialogue}
          error={error}
        />
      </main>
      <div className='basis-1/4 shrink-0'>
        <Metadata metadata={metadata} />
      </div>
    </div>
  )
}
