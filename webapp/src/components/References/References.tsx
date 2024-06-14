import { H2 } from '@/components/ui/Typography'
import { LLMQuery } from '@/hooks/useLLMQuery'
import { cn } from '@/lib/utils'
import { Info } from 'lucide-react'

interface ReferencesProps {
  reference?: LLMQuery['reference']
}
export function References(props: ReferencesProps) {
  if (props.reference === undefined) {
    return null
  }
  const { title, publicationYear, authors, paperAbstract } = props.reference
  return (
    <div className='flex flex-col gap-4 max-h-full overflow-auto p-5 xl:p-8'>
      <H2 className='flex items-center py-2 px-4 rounded bg-accent text-base font-bold'>
        <Info className='w-6 h-6 mr-2' />
        References
      </H2>
      <div
        className={cn(
          'p-4 border-2 border-dashed',
          'flex flex-col gap-y-4',
          'text-sm font-normal',
        )}
      >
        {title && (
          <div className='font-bold'>
            {title}
            {publicationYear && ` (${publicationYear})`}
          </div>
        )}
        {paperAbstract && (
          <div className='border-l-2 pl-2'>
            {paperAbstract.substring(0, 150)}...
          </div>
        )}
        {authors && <div className='italic'>{authors.join('; ')}</div>}
      </div>
    </div>
  )
}
