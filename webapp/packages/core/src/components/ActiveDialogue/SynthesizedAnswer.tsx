import { Brain } from 'lucide-react'
import { Markdown } from '#components/shared/Markdown.tsx'

export function SynthesizedAnswer(props: { content: string }) {
  return (
    <div
      className={
        'p-4 bg-primary/25 rounded grid grid-rows-[min-content,_1fr] p-4 gap-y-4'
      }
    >
      <div className={'grid grid-cols-[min-content,_1fr] gap-x-2 items-center'}>
        <Brain className={'h-5 w-5'} />{' '}
        <div className={'text-xl'}>Deep Search - Synthesized Answer</div>
      </div>
      <div className={'pl-7 overflow-x-auto'}>
        <Markdown content={props.content} />
      </div>
    </div>
  )
}
