import { baseUrl } from '@/lib/api'
import { ChatAnswer } from '@/hooks/useLLMChat/postChat'

export interface SourceMetadata {
  key: string
  paperAbstract?: string
  title?: string
  authors?: string[]
  publicationYear?: number
}

export type SourcesMetadata = Record<string, SourceMetadata>

export async function getMetadataForAnswer(
  answer: ChatAnswer,
  header: HeadersInit,
): Promise<SourcesMetadata> {
  const keys = answer.sourceNodes.map((sourceNode) => sourceNode.metadataKey)
  if (keys.length === 0) {
    return {}
  }
  const searchParams = new URLSearchParams(keys.map((key) => ['keys', key]))
  const metadataResponse = await fetch(
    `${baseUrl}/metadata?${searchParams.toString()}`,
    { headers: header },
  )
  const metadata: Array<SourceMetadata> = await metadataResponse.json()

  return metadata.reduce<SourcesMetadata>((map, entry) => {
    map[entry.key] = entry
    return map
  }, {})
}
