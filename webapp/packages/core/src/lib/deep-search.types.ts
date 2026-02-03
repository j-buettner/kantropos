export interface FollowUpQuestion {
  question: string
  justification: string
}

export interface FollowUpQuestionsState {
  status: 'pending' | 'error' | 'success'
  payload: string | FollowUpQuestion[]
  exchangeId: number
}

export type DeepSearchProcessState =
  | {
      status: 'pending'
      process: 'followUps'
      progress: { counter: number; total: number }
    }
  | { status: 'pending'; process: 'synthesizedAnswer' }
  | { status: 'error' }

export interface DeepSearchState {
  followUpQuestionsState?: FollowUpQuestionsState
  deepSearchProcessState?: DeepSearchProcessState
}
