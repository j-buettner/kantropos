import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/Dialog'
import { DialogPortalProps } from '@radix-ui/react-dialog'
import { DOMAttributes } from 'react'

export interface ReferenceDialogContent {
  title?: string
  body: string
}

interface ReferenceDialogProps extends DOMAttributes<HTMLDivElement> {
  container: DialogPortalProps['container']
  content?: ReferenceDialogContent
}

export function ReferenceModal(props: ReferenceDialogProps) {
  return (
    <Dialog modal={true}>
      <DialogContent
        overlayClassName={'bg-card/90'}
        className='max-h-[80%] flex flex-col'
        container={props.container}
      >
        {props.content?.title && (
          <DialogTitle className='max-w-[95%]'>
            {props.content.title}
          </DialogTitle>
        )}
        {props.content?.body && (
          <DialogDescription
            className='overflow-auto'
            dangerouslySetInnerHTML={{ __html: props.content?.body }}
          />
        )}
      </DialogContent>
      {props.children}
    </Dialog>
  )
}
