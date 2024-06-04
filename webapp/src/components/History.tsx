import { H2, List } from '@/components/ui/Typography'
import { Fragment } from 'react'

interface HistoryProps {
  sendQuestion: (question: string) => void
}

export function History(props: HistoryProps) {
  return (
    <Fragment>
      <H2 className='text-base font-bold'>Example questions</H2>
      <List className={'my-0'}>
        {questions.map((question, index) => (
          <li
            key={`question-${index}`}
            className='hover:underline cursor-pointer italic'
            onClick={() => props.sendQuestion(question)}
          >
            {question}
          </li>
        ))}
      </List>
    </Fragment>
  )
}

const questions: string[] = [
  '"What did the author do growing up?"',
  '"What is the name of the author?"',
  '"Give me a summary of the article by Wunderling et al. and compare it with the article by Chalk et al."',
  '"Please give me a list of my questions"',
  '"Where did he study AI?"',
  '"Please summarize your last answer in one sentence."',
  '"Please summarize our dialog."',
  '"What do you know?"'
]
