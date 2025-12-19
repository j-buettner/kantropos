import { baseApiUrl } from '#lib/api.ts'

interface GetDialogueParams {
  dialogueId: string
}
export async function getDialogueAsPdf(
  args: GetDialogueParams,
  token: string,
): Promise<void> {
  const url = `${baseApiUrl}/dialogues/${args.dialogueId}/pdf`

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: `application/pdf`,
    },
  })

  if (response.status !== 200) {
    throw Error(`errorCode: ${response.status}`)
  }

  const blob = await response.blob()

  let filename = 'kantropos.pdf'
  const disposition = response.headers.get('Content-Disposition')
  if (disposition) {
    const match = disposition.match(/filename=([^;]+)/)
    if (match && match[1]) {
      filename = match[1]
    }
  }

  const downloadUrl = window.URL.createObjectURL(blob)

  const tmpElement = document.createElement('a')
  tmpElement.href = downloadUrl
  tmpElement.download = filename
  document.body.appendChild(tmpElement)
  tmpElement.click()

  tmpElement.remove()
  window.URL.revokeObjectURL(downloadUrl)
}
