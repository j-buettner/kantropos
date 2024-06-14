import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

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
