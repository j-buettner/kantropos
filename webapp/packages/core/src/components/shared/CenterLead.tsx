import { Lead } from '#components/ui/Typography.tsx'
import React, { PropsWithChildren } from 'react'
import { cn } from '#lib/utils.ts'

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
