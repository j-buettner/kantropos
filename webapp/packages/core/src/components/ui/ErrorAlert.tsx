import { cn } from '#lib/utils.ts'
import React from 'react'

export function ErrorAlert(props: { classNames?: string; message: string }) {
  return (
    <div
      className={cn([
        props.classNames,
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
