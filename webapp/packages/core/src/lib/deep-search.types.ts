export interface FollowUpQuestion {
  question: string
  justification: string
}

export interface DeepSearchResponse {
  status: 'pending' | 'error' | 'success'
  payload: string | FollowUpQuestion[]
}

