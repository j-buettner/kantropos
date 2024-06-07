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
  'How can you help me?',
  'Please give me a list of my questions',
  'Please summarize your last answer in one sentence.',
  'Please summarize our dialog.',
  'Please summarize the article by Yiqiang Zhong',
  'Who are the authors of the publication with the title: Carbon emission from urban takeway delivery in China?',
  'give a summary of this aricle',
  'Summarize the  article by Matthis et al about the Carbon diioxide effects of Antarctic stratification.',
  'What is the model used in this article?',
  'what subject addressed in the article by Gupta et. al about the impact of the driver-pressure-state-impact-response framework.',
  'what is highlighted in this article?',
  'Summarize the article by David Klenert et al.with the title "Making Carbon Pricing Work for Citizens"',
  'According to this article,  what have economic analyses recommended about carbon pricing',
]
