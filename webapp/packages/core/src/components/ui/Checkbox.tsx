import * as CheckboxPrimitive from '@radix-ui/react-checkbox'
import { Check } from 'lucide-react'

export function Checkbox(props: { id: string, checked: boolean, onChange: () => void }) {
  return (
    <CheckboxPrimitive.Root
      className={
        'bg-gray-50 rounded hover:bg-[hsla(var(--primary)/25%)] focus:outline-none focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 data-[state=checked]:border-primary data-[state=checked]:bg-[hsla(var(--primary)/25%)] h-5 w-5'
      }
      checked={props.checked}
      onClick={props.onChange}
      id={props.id}
    >
      <CheckboxPrimitive.Indicator>
        <Check className={'h-5 w-5'} />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}
