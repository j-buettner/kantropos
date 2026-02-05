'use client'

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '#components/ui/Tabs.tsx'
import { cn, history, iconPrefixSize, updateSearchParams } from '#lib/utils.ts'
import { FolderClock, Microscope } from 'lucide-react'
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
  disableInteraction: boolean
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
      <TabsList className={cn('grid grid-cols-2 w-full ')}>
        <TabsTrigger value='history'>
          <FolderClock className={iconPrefixSize('small')} />
          History
        </TabsTrigger>
        <TabsTrigger value='example'>
          <Microscope className={iconPrefixSize('small')} />
          Example
        </TabsTrigger>
      </TabsList>
      <TabsContent value='history'>
        <DialogueHistory
          history={props.dialoguesHistory}
          disableInteraction={props.disableInteraction}
        />
      </TabsContent>
      <TabsContent value='example'>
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
              disableInteraction={props.disableInteraction}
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
  const tabParam = searchParams.get(tabKey)
  const defaultTab = getDefaultTab(tabParam)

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

function getDefaultTab(tabParam: string | null): string {
  const tabKeys = process.env.TAB_KEYS ?? 'history'
  if (tabParam === null || !tabKeys.includes(tabParam)) {
    return 'history'
  }
  return tabParam
}
