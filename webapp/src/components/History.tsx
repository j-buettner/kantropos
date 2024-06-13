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
  'List the papers where Carbon Dioxide effects for the  Antarctica  are discussed.',
  'Give me references to articles where the problem of the extinction of species is discussed',
  'What are the main issues of the Anthropocene on the basis of the articles which we provided? include the references',
  'Provide the detailed references to your previous answer.',
  'Please summarize your answer in one sentence.',
  'List the critical arguments about the European Trading System (EU ETS).',
  'What are damages due to mining? Include references',
  'What are the main causes of the emission of greenhouse gases? Include references',
  'Give me the history of our dialogue.',
]
