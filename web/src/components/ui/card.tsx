import type { ComponentProps } from 'react'
import { twMerge } from 'tailwind-merge'

export function Card({ className, ...props }: ComponentProps<'section'>) {
  return (
    <section
      className={twMerge('rounded-lg bg-gray-100 p-6 lg:p-8', className)}
      {...props}
    />
  )
}
