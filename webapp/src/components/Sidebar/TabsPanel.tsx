'use client'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs'
import { cn, iconPrefixSize } from '@/lib/utils'
import {
  ArrowDownWideNarrow,
  Construction,
  FolderClock,
  Microscope,
} from 'lucide-react'
import { QuestionList } from '@/components/shared/QuestionList'
import { testing } from '@/lib/questions'
import { LLMQuery } from '@/hooks/useLLMQuery'
import { usePathname, useSearchParams, useRouter } from 'next/navigation'

interface TabsPanelProps {
  sendQuestion: LLMQuery['sendQuestion']
}
export function TabsPanel(props: TabsPanelProps) {
  const { defaultTab, onTabChange } = useTabSearchParam()
  return (
    <Tabs
      defaultValue={defaultTab}
      className='text-sm'
      onValueChange={onTabChange}
    >
      <TabsList className={cn('grid grid-cols-3 w-full')}>
        <TabsTrigger value='timeline'>
          <ArrowDownWideNarrow className={iconPrefixSize('small')} />
          Timeline
        </TabsTrigger>
        <TabsTrigger value='history'>
          <FolderClock className={iconPrefixSize('small')} />
          History
        </TabsTrigger>
        <TabsTrigger value='testing'>
          <Microscope className={iconPrefixSize('small')} />
          Testing
        </TabsTrigger>
      </TabsList>
      <TabsContent value='timeline'>
        Start a dialogue to show your list of questions.
      </TabsContent>
      <TabsContent value='history'>
        <div className='flex items-center'>
          <Construction className={iconPrefixSize('large')} />
          out-of-scope for MVP
        </div>
      </TabsContent>
      <TabsContent value='testing'>
        <QuestionList questions={testing} sendQuestion={props.sendQuestion} />
      </TabsContent>
    </Tabs>
  )
}

function useTabSearchParam() {
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const router = useRouter()
  const tabKey = 'tab'
  const defaultTab = searchParams.get(tabKey) ?? 'testing'

  function onTabChange(value: string) {
    router.push(`${pathname}?${tabKey}=${value}`)
  }
  return { defaultTab, onTabChange }
}
