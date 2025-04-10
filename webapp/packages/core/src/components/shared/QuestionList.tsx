import { H2, List } from '#components/ui/Typography.tsx'

interface QuestionListProps {
  title?: string
  questions?: string[]
  sendQuestion: (question: string) => void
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
            className='hover:underline cursor-pointer'
            onClick={() => props.sendQuestion(question)}
          >
            {question}
          </li>
        ))}
      </List>
    </div>
  )
}
