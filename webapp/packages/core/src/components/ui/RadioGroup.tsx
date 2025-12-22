import * as RadioGroupPrimitive from '@radix-ui/react-radio-group'
import { cn } from '#lib/utils.ts'
import { ReactNode } from 'react'
import { CorpusQuery } from '#lib/corpus.types.ts'

export function RadioGroup(props: CorpusQuery) {
  return (
    <RadioGroupPrimitive.Root defaultValue={props.selectedCorpus.corpus}>
      <h2>Choose a corpus</h2>
      {props.availableCorpora.length > 0 ? (
        <div className={cn('py-8 flex flex-col gap-2')}>
          {props.availableCorpora.map((option) => {
            return (
              <RadioGroupItem
                key={option.corpus}
                value={option.corpus}
                onClick={() => props.onCorpusChange(option.corpus)}
              >
                <h2 className='text-sm font-medium text-gray-900'>
                  {option.displayName}
                </h2>
                <div className='text-sm text-gray-500'>
                  {option.description}
                </div>
              </RadioGroupItem>
            )
          })}
        </div>
      ) : (
        <div>No corpus available..</div>
      )}
    </RadioGroupPrimitive.Root>
  )
}

function RadioGroupItem(props: {
  value: string
  children: ReactNode
  onClick: () => void
}) {
  return (
    <RadioGroupPrimitive.Item
      value={props.value}
      onClick={props.onClick}
      className='
    flex items-center gap-4 rounded-lg border p-4 cursor-pointer
    hover:bg-gray-50
    focus:outline-none focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2
    data-[state=checked]:border-primary
    data-[state=checked]:bg-[hsla(var(--primary)/25%)]
  '
    >
      <div
        className='
    h-5 w-5 shrink-0 rounded-full border border-[hsla(var(--primary)/50%)]
      flex items-center justify-center
      data-[state=checked]:border-primary
    '
      >
        <RadioGroupPrimitive.Indicator className='h-2.5 w-2.5 rounded-full bg-primary' />
      </div>

      <div className='flex items-start flex-col gap-1'>{props.children}</div>
    </RadioGroupPrimitive.Item>
  )
}
