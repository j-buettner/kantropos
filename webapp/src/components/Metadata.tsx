import { Fragment } from 'react'
import { H2, Small } from '@/components/ui/Typography'
import { LLMQuery } from '@/hooks/useLLMQuery'

interface MetadataProps {
  metadata?: LLMQuery['metadata']
}
export function Metadata(props: MetadataProps) {
  if (props.metadata === undefined) {
    return null
  }

  return (
    <Fragment>
      <H2 className='text-base font-bold'>Metainfo</H2>
      <Small className='flex flex-col gap-y-4'>
        {props.metadata.title && <span>Title: {props.metadata.title}</span>}
        {props.metadata.authors && (
          <span>Authors: {props.metadata.authors.join('; ')})</span>
        )}
        {props.metadata.publicationYear && (
          <span>Publication year: {props.metadata.publicationYear}</span>
        )}
        {props.metadata.paperAbstract && (
          <span>
            Abstract: {props.metadata.paperAbstract.substring(0, 150)}...
          </span>
        )}
      </Small>
    </Fragment>
  )
}
