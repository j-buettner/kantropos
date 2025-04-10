import { useCallback, useEffect, useState } from 'react'
import { getDialogues } from '#hooks/useDialogueHistory/getDialogues.ts'
import { DialoguesResponse } from '#lib/dialogue.types.ts'
import { UseGetToken } from '#lib/auth.types.ts'

export function useDialoguesHistory(auth: UseGetToken, refetch?: number) {
  const getToken = auth.getToken
  const [dialogues, setDialogues] = useState<DialoguesResponse>([])

  const fetchDialogues = useCallback(async () => {
    try {
      const token = await getToken()
      const dialoguesResponse = await getDialogues(token)
      setDialogues(dialoguesResponse)
    } catch (e: unknown) {
      setDialogues([])
    }
  }, [getToken])

  useEffect(() => {
    void fetchDialogues()
  }, [fetchDialogues, refetch])

  return dialogues
}
