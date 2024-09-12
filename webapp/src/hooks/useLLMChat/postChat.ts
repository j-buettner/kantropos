import { baseUrl } from '@/lib/api'

interface ChatResponse {
  response: string
  source_nodes: Array<{
    node: {
      metadata: {
        filename: string
      }
      text: string
    }
    score: number
  }>
}

export interface ChatAnswer {
  value: string
  sourceNodes: Array<{
    metadataKey: string
    excerpt: string
    score: number
  }>
}

export async function postChat(
  question: string,
  header: HeadersInit,
): Promise<ChatAnswer> {
  const queryResponse = await fetch(`${baseUrl}/chat`, {
    headers: header,
    method: 'POST',
    body: question,
  })
  const query: ChatResponse = await queryResponse.json()
  const sourceNodes = query.source_nodes.map((source) => ({
    metadataKey: source.node.metadata.filename.substring(0, 8),
    excerpt: source.node.text,
    score: source.score,
  }))

  return {
    value: query.response,
    sourceNodes,
  }
}
