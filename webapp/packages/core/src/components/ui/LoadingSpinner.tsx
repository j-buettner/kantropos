'use client'

import { cn } from '#lib/utils.ts'
import { forwardRef, HTMLAttributes } from 'react'

const spinnerVariants =
  'w-5 h-5 border-2 border-t-2 border-gray-200 border-t-primary rounded-full animate-spin'

interface LoadingSpinnerProps extends HTMLAttributes<HTMLDivElement> {
  className?: string
}

const LoadingSpinner = forwardRef<HTMLDivElement, LoadingSpinnerProps>(
  (props, ref) => {
    const { className } = props
    return (
      <div className='inline-flex items-center gap-2'>
        <div ref={ref} className={cn(spinnerVariants, className)} />
        {props.children}
      </div>
    )
  },
)

LoadingSpinner.displayName = 'LoadingSpinner'

export { LoadingSpinner }
