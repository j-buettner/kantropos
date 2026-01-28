import { cn } from '#lib/utils.ts'
import React from 'react'

export function ErrorAlert(props: { message: string }) {
  return (
    <div
      className={cn([
        'bg-red-50',
        'rounded',
        'px-2',
        'border',
        'border-red-800',
        'text-red-800',
      ])}
    >
      {props.message}
    </div>
  )
}
