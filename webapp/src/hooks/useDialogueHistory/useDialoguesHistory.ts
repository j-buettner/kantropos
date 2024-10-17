import { useGetToken } from '@/auth/provider/useGetToken'
import { useCallback, useEffect, useState } from 'react'
import { getDialogues } from '@/hooks/useDialogueHistory/getDialogues'
import { DialoguesResponse } from '@/lib/dialogue.types'

export function useDialoguesHistory(refetch?: number) {
  const getToken = useGetToken()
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
