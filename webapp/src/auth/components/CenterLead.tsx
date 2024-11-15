import { cn } from '@/lib/utils'
import { Lead } from '@/components/ui/Typography'
import React, { PropsWithChildren } from 'react'

export function CenterLead(props: PropsWithChildren) {
  return (
    <div
      className={cn(
        'h-screen max-h-screen',
        'flex',
        'justify-center',
        'items-center',
      )}
    >
      <Lead> {props.children} </Lead>
    </div>
  )
}
