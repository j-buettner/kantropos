import { Skeleton } from '@/components/ui/Skeleton'

export function PendingAnswer() {
  return (
    <div className='flex flex-col gap-2'>
      <Skeleton className='h-5 w-[92%]' />
      <Skeleton className='h-5 w-[98%]' />
      <Skeleton className='h-5 w-[99%]' />
      <Skeleton className='h-5 w-[97%]' />
      <Skeleton className='h-5 w-3/4' />
      <Skeleton className='h-5 w-0' />
      <Skeleton className='h-5' />
      <Skeleton className='h-5 w-[97%]' />
      <Skeleton className='h-5 w-[98%]' />
      <Skeleton className='h-5 w-[99%]' />
      <Skeleton className='h-5 w-1/4' />
    </div>
  )
}
