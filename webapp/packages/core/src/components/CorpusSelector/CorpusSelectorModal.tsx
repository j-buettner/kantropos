import { DialogContent, DialogDescription, DialogTitle } from '#components/ui/Dialog.tsx'
import { CorpusSelectorRadioGroup } from '#components/CorpusSelector/CorpusSelectorRadioGroup.tsx'
import { CorpusQuery } from '#lib/corpus.types.ts'

export function CorpusSelector(props: CorpusQuery) {
  return (
    <DialogContent>
      <DialogTitle>Choose a corpus</DialogTitle>
      <DialogDescription>
        <CorpusSelectorRadioGroup {...props} />
      </DialogDescription>
    </DialogContent>
  )
}