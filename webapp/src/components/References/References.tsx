import { H2 } from '@/components/ui/Typography'
import { Info } from 'lucide-react'
import {
  ReferenceDialogContent,
  ReferenceModal,
} from '@/components/References/ReferenceModal'
import { Fragment, useState } from 'react'
import { ReferenceBox } from '@/components/References/ReferenceBox'
import { Spacer } from '@/components/References/Spacer'
import { ActiveDialogueState } from '@/hooks/useActiveDialogue/dialogue.types'

interface ReferencesProps {
  references?: ActiveDialogueState['selectedExchange']['references']
  container: Element | null | undefined
}

export function References(props: ReferencesProps) {
  const [modalContent, setModalContent] = useState<
    ReferenceDialogContent | undefined
  >()

  if (props.references === undefined) {
    return null
  }

  return (
    <div className='flex flex-col h-full max-h-full overflow-auto p-5 xl:p-8'>
      <ReferenceModal container={props.container} content={modalContent}>
        <H2 className='flex items-center py-2 px-4 rounded bg-accent text-base font-bold'>
          <Info className='w-6 h-6 mr-2' />
          References
        </H2>
        {props.references.length === 0 ? (
          <div className='text-sm'>
            The answer was not based on any references
          </div>
        ) : (
          props.references.map((reference) => (
            <Fragment
              key={`${reference.title}-${reference.sourceNodes[0]?.score ?? 0.0}`}
            >
              <Spacer />
              <ReferenceBox
                reference={reference}
                showReferenceDialog={setModalContent}
              />
            </Fragment>
          ))
        )}
      </ReferenceModal>
    </div>
  )
}
