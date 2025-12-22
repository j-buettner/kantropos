import { baseApiUrl } from '#lib/api.ts'

export interface GetPDFParams {
  filename: string
  corpus: string
}

export async function getPDF(args: GetPDFParams, token: string): Promise<Blob> {
  const url = `${baseApiUrl}/corpora/${args.corpus}/${args.filename}`

  const queryResponse = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  })

  if (queryResponse.status !== 200) {
    throw Error(`errorCode: ${queryResponse.status}`)
  }

  return await queryResponse.blob()
}
