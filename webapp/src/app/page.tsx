'use client'

import { H2 } from '@/components/ui/Typography'
import { History } from '@/components/History'
import { useLLMQuery } from '@/hooks/useLLMQuery'
import { ChatDialog } from '@/components/ChatDialog'

export default function Home() {
  const { sendQuestion, resetDialogue, dialogue } = useLLMQuery()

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
        />
      </main>
      <div className='basis-1/4 shrink-0'>
        <H2 className='text-base font-bold'>Metainfo</H2>
      </div>
    </div>
  )
}
