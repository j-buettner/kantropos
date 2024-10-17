import { UseActiveDialogue } from '@/hooks'
import { MpiLogo } from '@/components/Sidebar/MpiLogo'
import { cn, iconPrefixSize } from '@/lib/utils'
import { Button } from '@/components/ui/Button'
import { MessageSquarePlus } from 'lucide-react'
import { TabsPanel } from '@/components/Sidebar/TabsPanel'
import UserProfileDropdown from '@/auth/components/UserProfileDropdown'

interface SidebarProps {
  sendQuestion: UseActiveDialogue['sendQuestion']
  startNewDialogue: UseActiveDialogue['startNewDialogue']
  refetchHistory: UseActiveDialogue['state']['refetchHistory']
}

export function Sidebar(props: SidebarProps) {
  return (
    <div className={cn('flex flex-col gap-y-10 h-full')}>
      <MpiLogo />
      <div className={cn('flex gap-x-3')}>
        <UserProfileDropdown />
        <Button variant='secondary' onClick={props.startNewDialogue}>
          <MessageSquarePlus className={iconPrefixSize('base')} />
          Start new dialogue
        </Button>
      </div>
      <TabsPanel
        sendQuestion={props.sendQuestion}
        refetchHistory={props.refetchHistory}
      />
    </div>
  )
}
