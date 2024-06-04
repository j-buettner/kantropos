'use client'

import { Fragment, ReactNode } from 'react'
import { ThemeToggle } from '@/components/ThemeToggle'

interface TemplateProps {
  children: Readonly<ReactNode>
}

export default function Template(props: TemplateProps) {
  return (
    <Fragment>
      <header className='h-16 w-full flex justify-between items-center border-b border-border/40 px-8'>
        <div>
          <span className='text-xl font-semibold'>Kantropos</span>
        </div>
        <div>
          <ThemeToggle />
        </div>
      </header>
      <div className='px-8'>{props.children}</div>
    </Fragment>
  )
}
