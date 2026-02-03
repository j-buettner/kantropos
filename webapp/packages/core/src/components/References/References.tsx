import { H2 } from '#components/ui/Typography.tsx'
import { Info } from 'lucide-react'
import {
  ReferenceDialogContent,
  ReferenceModal,
} from '#components/References/ReferenceModal.tsx'
import { Fragment, useState } from 'react'
import { ReferenceBox } from '#components/References/ReferenceBox.tsx'
import { Spacer } from '#components/References/Spacer.tsx'
import { Exchange, Reference } from '#lib/dialogue.types.ts'
import { UseActiveDialogue } from '#hooks/useActiveDialogue/useActiveDialogue.tsx'

interface ReferencesProps {
  references?: Reference[]
  corpora?: Exchange['corpora']
  viewPDF: UseActiveDialogue['viewReferencePDF']
}

export function References(props: ReferencesProps) {
  const [modalContainer, setModalContainer] = useState<HTMLElement | null>(null)
  const [modalContent, setModalContent] = useState<
    ReferenceDialogContent | undefined
  >()

  if (props.references === undefined) {
    return null
  }

  return (
    <div ref={setModalContainer} className='contain-strict h-full'>
      <div className='flex flex-col h-full overflow-auto p-5 xl:p-8'>
        <ReferenceModal container={modalContainer} content={modalContent}>
          <H2 className='flex items-center py-2 px-4 rounded bg-card border text-base font-bold'>
            <Info className='w-6 h-6 mr-2' />
            References
            {props.corpora &&
              <div className='ml-2 text-sm font-normal italic'>
                ({props.corpora.join(', ')})
              </div>
            }
          </H2>
          {props.references.length === 0 ? (
            <div className='text-sm py-2 px-4'>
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
                  viewPDF={props.viewPDF}
                />
              </Fragment>
            ))
          )}
        </ReferenceModal>
      </div>
    </div>
  )
}
