import type { ComponentProps } from 'react'
import { tv, type VariantProps } from 'tailwind-variants'

const buttonVariants = tv({
  base: 'flex cursor-pointer items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-base disabled:cursor-not-allowed disabled:opacity-50',

  variants: {
    variant: {
      primary:
        'h-12 w-full gap-2 rounded-lg bg-blue-base px-5 font-semibold text-md text-white enabled:hover:bg-blue-dark',
      secondary:
        'h-8 gap-1.5 rounded-sm border border-transparent bg-gray-200 px-2 font-semibold text-gray-500 text-sm enabled:hover:border-blue-base',
      icon: 'size-8 shrink-0 rounded-sm border border-transparent bg-gray-200 text-gray-600 enabled:hover:border-blue-base',
    },
  },

  defaultVariants: {
    variant: 'primary',
  },
})

type ButtonProps = ComponentProps<'button'> &
  VariantProps<typeof buttonVariants>

export function Button({
  variant,
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonVariants({ variant, className })}
      {...props}
    />
  )
}
