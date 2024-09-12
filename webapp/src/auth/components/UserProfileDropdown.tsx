import React from 'react'
import { useKeycloak } from '../provider/KeycloakProvider'
import { Button } from '@/components/ui/Button'
import { UserRound } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu'

export function UserProfileDropdown() {
  const { logout, user } = useKeycloak()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant={'secondary'} size={'icon'}>
          <UserRound />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align={'start'}>
        <DropdownMenuItem
          onClick={logout}
        >{`Logout '${user?.name}'`}</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default UserProfileDropdown
