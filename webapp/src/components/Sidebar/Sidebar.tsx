import { LLMQuery } from '@/hooks'
import { MpiLogo } from '@/components/Sidebar/MpiLogo'
import { cn, iconPrefixSize } from '@/lib/utils'
import { Button } from '@/components/ui/Button'
import { MessageSquarePlus } from 'lucide-react'
import { TabsPanel } from '@/components/Sidebar/TabsPanel'
import { Suspense } from 'react'

interface SidebarProps {
  sendQuestion: LLMQuery['sendQuestion']
  resetDialogue: LLMQuery['resetDialogue']
}

export function Sidebar(props: SidebarProps) {
  return (
    <div className={cn('flex flex-col gap-y-10')}>
      <MpiLogo />
      <div>
        <Button variant='secondary' onClick={props.resetDialogue}>
          <MessageSquarePlus className={iconPrefixSize('base')} />
          Start new dialogue
        </Button>
      </div>
      <Suspense>
        <TabsPanel sendQuestion={props.sendQuestion} />
      </Suspense>
    </div>
  )
}
