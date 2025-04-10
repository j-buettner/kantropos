import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { ExchangeResponse } from '#lib/dialogue.types.ts'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

type IconPrefixSize = 'small' | 'base' | 'large'
const iconPrefixSizes: Record<IconPrefixSize, string> = {
  small: 'w-4 h-4 mr-2 hidden xl:block',
  base: 'w-5 h-5 mr-2 hidden xl:block',
  large: 'w-6 h-6 mr-2 hidden xl:block',
}
export function iconPrefixSize(size: IconPrefixSize) {
  return iconPrefixSizes[size]
}

export const history = {
  replace(url: string) {
    window.history.replaceState(null, '', url)
  },
  push(url: string) {
    window.history.pushState(null, '', url)
  },
}

export function urlForDialogueId(
  pathname: string,
  dialogueId: ExchangeResponse['dialogueId'],
  searchParams = new URLSearchParams(),
) {
  const updatedSearchParams = updateSearchParams(searchParams, {
    update: {
      did: dialogueId,
    },
  })
  return `${pathname}?${updatedSearchParams.toString()}`
}

interface UpdateSearchParams {
  update?: Record<string, string>
  remove?: string[]
}

export function updateSearchParams(
  current: URLSearchParams,
  entries?: UpdateSearchParams,
) {
  const updatedSearchParams = new URLSearchParams(current)
  const updateEntries = Object.entries(entries?.update ?? {})
  const removeEntries = entries?.remove ?? []

  updateEntries.forEach(([key, value]) => {
    updatedSearchParams.set(key, value)
  })
  removeEntries.forEach((key) => updatedSearchParams.delete(key))

  return updatedSearchParams
}
