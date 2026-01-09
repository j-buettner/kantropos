import { DialogTrigger } from '#components/ui/Dialog.tsx'
import {
  InlineButton,
  InlineButtonProps,
} from '#components/References/InlineButton.tsx'

export function ShowMore(props: InlineButtonProps) {
  return (
    <DialogTrigger asChild>
      <InlineButton {...props} />
    </DialogTrigger>
  )
}
