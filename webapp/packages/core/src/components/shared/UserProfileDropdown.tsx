import React from 'react'
import { Button } from '#components/ui/Button.tsx'
import { UserRound } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '#components/ui/DropdownMenu.tsx'

interface UserProfileDropdownProps {
  name: string
  logout: () => Promise<void>
}

export function UserProfileDropdown(props: UserProfileDropdownProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant={'secondary'} size={'icon'}>
          <UserRound />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align={'start'}>
        <DropdownMenuItem
          onClick={props.logout}
        >{`Logout '${props.name}'`}</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
