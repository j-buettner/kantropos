import { cn, iconPrefixSize } from '#lib/utils.ts'
import { Button } from '#components/ui/Button.tsx'
import { MessageSquarePlus } from 'lucide-react'
import { TabsPanel } from '#components/Sidebar/TabsPanel.tsx'
import { UserProfileDropdown } from '#components/shared/UserProfileDropdown.tsx'
import { DialoguesResponse } from '#lib/dialogue.types.ts'
import { UseActiveDialogue } from '#hooks/useActiveDialogue/useActiveDialogue.tsx'
import { ReactNode } from 'react'
import { HistoryBox } from '#components/Sidebar/HistoryBox.tsx'

interface SidebarProps {
  name: string
  logout: () => Promise<void>
  Logo: ReactNode
  dialoguesHistory: DialoguesResponse
  sendQuestion: UseActiveDialogue['sendQuestion']
  startNewDialogue: UseActiveDialogue['startNewDialogue']
  disableInteraction: boolean
}

export function Sidebar(props: SidebarProps) {
  const tabKeys = process.env.TAB_KEYS ?? 'history'
  const showExampleTab = tabKeys.includes('example')

  return (
    <div className={cn('flex flex-col gap-y-10 h-full')}>
      {props.Logo}
      <div className={cn('flex gap-x-3')}>
        <UserProfileDropdown name={props.name} logout={props.logout} />
        <Button
          disabled={props.disableInteraction}
          variant='secondary'
          onClick={props.startNewDialogue}
        >
          <MessageSquarePlus className={iconPrefixSize('base')} />
          Start new dialogue
        </Button>
      </div>
      {showExampleTab ? (
        <TabsPanel
          sendQuestion={props.sendQuestion}
          dialoguesHistory={props.dialoguesHistory}
          disableInteraction={props.disableInteraction}
        />
      ) : (
        <HistoryBox
          dialoguesHistory={props.dialoguesHistory}
          disableInteraction={props.disableInteraction}
        />
      )}
    </div>
  )
}
