import { H2, List } from '#components/ui/Typography.tsx'
import { UseActiveDialogue } from '#hooks/useActiveDialogue/useActiveDialogue.tsx'
import { cn } from '#lib/utils.ts'

interface QuestionListProps {
  title?: string
  questions?: string[]
  sendQuestion: UseActiveDialogue['sendQuestion']
  disableInteraction: boolean
}

export function QuestionList(props: QuestionListProps) {
  const { questions } = props
  if (questions === undefined) {
    return <div>No questions could be found</div>
  }

  return (
    <div>
      {props.title && <H2 className='text-base font-bold'>{props.title}</H2>}
      <List className={'my-0'}>
        {questions.map((question, index) => (
          <li
            key={`question-${index}`}
            className={cn(
              'hover:underline cursor-pointer',
              props.disableInteraction && 'text-muted cursor-not-allowed',
            )}
            onClick={() => {
              if (!props.disableInteraction) {
                void props.sendQuestion(question)
              }
            }}
          >
            {question}
          </li>
        ))}
      </List>
    </div>
  )
}
