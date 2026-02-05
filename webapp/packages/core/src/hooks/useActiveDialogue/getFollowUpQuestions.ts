import { FollowUpQuestion } from '#lib/deep-search.types.ts'
import { baseApiUrl } from '#lib/api.ts'

interface GetFollowUpQuestionsParams {
  dialogueId: string
  exchangeId: number
}

export async function getFollowUpQuestions(
  args: GetFollowUpQuestionsParams,
  token: string,
): Promise<{ followUpQuestions: FollowUpQuestion[] }> {
  const url = `${baseApiUrl}/dialogues/${args.dialogueId}/exchanges/${args.exchangeId}/follow-up-questions`

  const queryResponse = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    method: 'GET',
  })

  if (queryResponse.status !== 200) {
    throw Error(`errorCode: ${queryResponse.status}`)
  }

  const followUpQuestionsResponse =
    (await queryResponse.json()) as FollowUpQuestion[]

  return {
    followUpQuestions: followUpQuestionsResponse,
  }
}
