import { LLMQuery } from '@/hooks/useLLMQuery'
import { MpiLogo } from '@/components/Sidebar/MpiLogo'
import { cn, iconPrefixSize } from '@/lib/utils'
import { Button } from '@/components/ui/Button'
import { MessageSquarePlus } from 'lucide-react'
import { TabsPanel } from '@/components/Sidebar/TabsPanel'

interface SidebarProps {
  sendQuestion: LLMQuery['sendQuestion']
  resetDialogue: LLMQuery['resetDialogue']
}

export function Sidebar(props: SidebarProps) {
  return (
    <div className={cn('flex flex-col gap-y-8')}>
      <MpiLogo />
      <div>
        <Button variant='secondary' onClick={props.resetDialogue}>
          <MessageSquarePlus className={iconPrefixSize('base')} />
          Start new dialogue
        </Button>
      </div>
      <TabsPanel sendQuestion={props.sendQuestion} />
    </div>
  )
}
