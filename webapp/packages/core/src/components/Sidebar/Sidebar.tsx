import { MpiLogo } from '#components/Sidebar/MpiLogo.tsx'
import { cn, iconPrefixSize } from '#lib/utils.ts'
import { Button } from '#components/ui/Button.tsx'
import { MessageSquarePlus } from 'lucide-react'
import { TabsPanel } from '#components/Sidebar/TabsPanel.tsx'
import { UserProfileDropdown } from '#components/shared/UserProfileDropdown.tsx'
import { DialoguesResponse } from '#lib/dialogue.types.ts'
import { UseActiveDialogue } from '#hooks/useActiveDialogue/useActiveDialogue.tsx'

interface SidebarProps {
  name: string
  logout: () => Promise<void>
  dialoguesHistory: DialoguesResponse
  sendQuestion: UseActiveDialogue['sendQuestion']
  startNewDialogue: UseActiveDialogue['startNewDialogue']
}

export function Sidebar(props: SidebarProps) {
  return (
    <div className={cn('flex flex-col gap-y-10 h-full')}>
      <MpiLogo />
      <div className={cn('flex gap-x-3')}>
        <UserProfileDropdown name={props.name} logout={props.logout} />
        <Button variant='secondary' onClick={props.startNewDialogue}>
          <MessageSquarePlus className={iconPrefixSize('base')} />
          Start new dialogue
        </Button>
      </div>
      <TabsPanel
        sendQuestion={props.sendQuestion}
        dialoguesHistory={props.dialoguesHistory}
      />
    </div>
  )
}
