import { cn } from '#lib/utils.ts'
import { MessageCircleQuestion } from 'lucide-react'
import { UseActiveDialogue } from '#hooks/useActiveDialogue/useActiveDialogue.tsx'

interface ExampleQuestionProps {
  questions: string[]
  sendQuestion: UseActiveDialogue['sendQuestion']
}

export function ExampleQuestions(props: ExampleQuestionProps) {
  return (
    <div className='grid place-content-center h-full'>
      <div className={cn('flex flex-col max-w-[500px] gap-4')}>
        {props.questions.map((question, index) => (
          <div
            key={`question-${index}`}
            className={cn(
              'py-2 px-3 border rounded',
              'bg-card text-sm cursor-pointer',
              'grid grid-cols-[min-content,_1fr] gap-x-2',
            )}
            onClick={() => props.sendQuestion(question)}
          >
            <MessageCircleQuestion className='h-5 w-5' />
            <span>{question}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
