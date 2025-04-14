'use client'

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '#components/ui/Tabs.tsx'
import { cn, history, iconPrefixSize, updateSearchParams } from '#lib/utils.ts'
import {
  ArrowDownWideNarrow,
  Construction,
  FolderClock,
  Microscope,
} from 'lucide-react'
import { QuestionList } from '#components/shared/QuestionList.tsx'
import { testing } from '#lib/questions.ts'
import { usePathname, useSearchParams } from 'next/navigation'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#components/ui/Select.tsx'
import { useEffect, useState } from 'react'
import { DialogueHistory } from '#components/Sidebar/DialogueHistory.tsx'
import { DialoguesResponse } from '#lib/dialogue.types.ts'
import { UseActiveDialogue } from '#hooks/useActiveDialogue/useActiveDialogue.tsx'

interface TabsPanelProps {
  sendQuestion: UseActiveDialogue['sendQuestion']
  dialoguesHistory: DialoguesResponse
}
export function TabsPanel(props: TabsPanelProps) {
  const { defaultTab, onTabChange } = useTabSearchParam()
  const [questionGroup, setQuestionGroup] = useState<string | undefined>(
    undefined,
  )

  useEffect(() => {
    setQuestionGroup(localStorage.getItem('questionGroup') ?? 'general')
  }, [])

  function onQuestionGroupChange(value: string) {
    setQuestionGroup(value)
    localStorage.setItem('questionGroup', value)
  }

  return (
    <Tabs
      defaultValue={defaultTab}
      className='text-sm grow flex flex-col gap-3'
      onValueChange={onTabChange}
    >
      <TabsList className={cn('grid grid-cols-3 w-full ')}>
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
        <div className='flex items-center'>
          <Construction className={iconPrefixSize('large')} />
          out-of-scope for MVP
        </div>
      </TabsContent>
      <TabsContent value='history'>
        <DialogueHistory history={props.dialoguesHistory} />
      </TabsContent>
      <TabsContent value='testing'>
        {questionGroup && (
          <>
            <Select
              defaultValue={questionGroup}
              onValueChange={onQuestionGroupChange}
            >
              <SelectTrigger className='my-4'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.keys(testing).map((group) => (
                  <SelectItem key={group} value={group}>
                    {group}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <QuestionList
              questions={testing[questionGroup]}
              sendQuestion={props.sendQuestion}
            />
          </>
        )}
      </TabsContent>
    </Tabs>
  )
}

function useTabSearchParam() {
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const tabKey = 'tab'
  const defaultTab = searchParams.get(tabKey) ?? 'history'

  function onTabChange(value: string) {
    const updatedSearchParams = updateSearchParams(searchParams, {
      update: {
        [tabKey]: value,
      },
    })
    history.replace(`${pathname}?${updatedSearchParams.toString()}`)
  }
  return { defaultTab, onTabChange }
}
