'use client'

import { H2 } from '@/components/ui/Typography'
import { History } from '@/components/History'
import { useLLMQuery } from '@/hooks/useLLMQuery'
import { Dialogue } from '@/components/Dialogue'

export default function Home() {
  const { query, question, answer, loading } = useLLMQuery()

  return (
    <div className='w-full flex gap-x-8'>
      <div className='basis-1/5 shrink-0'>
        <History sendQuestion={query} />
      </div>
      <main className='grow flex flex-col gap-y-8'>
        <Dialogue
          sendQuestion={query}
          question={question}
          answer={answer}
          loading={loading}
        />
      </main>
      <div className='basis-1/4 shrink-0'>
        <H2 className='text-base font-bold'>Metainfo</H2>
      </div>
    </div>
  )
}
