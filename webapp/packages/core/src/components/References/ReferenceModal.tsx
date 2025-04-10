import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '#components/ui/Dialog.tsx'
import { DialogPortalProps } from '@radix-ui/react-dialog'
import { DOMAttributes } from 'react'
import { Markdown } from '#components/shared/Markdown.tsx'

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
    <Dialog>
      <DialogContent
        overlayClassName={'bg-card/90'}
        className='max-h-[80%] flex flex-col'
        container={props.container}
        onCloseAutoFocus={(event) => event.preventDefault()}
      >
        {props.content?.title && (
          <DialogTitle className='max-w-[95%]'>
            {props.content.title}
          </DialogTitle>
        )}
        {props.content?.body && (
          <DialogDescription className='overflow-auto'>
            <Markdown content={props.content?.body} />
          </DialogDescription>
        )}
      </DialogContent>
      {props.children}
    </Dialog>
  )
}
