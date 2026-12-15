import { WarningIcon } from '@phosphor-icons/react'
import type { ComponentProps } from 'react'

type InputProps = ComponentProps<'input'> & {
  id: string
  label: string
  error?: string
  prefix?: string
}

export function Input({ id, label, error, prefix, ...props }: InputProps) {
  const errorId = `${id}-error`

  return (
    <div className="group flex flex-col gap-2" data-error={Boolean(error)}>
      <label
        htmlFor={id}
        className="text-gray-500 text-xs uppercase transition-colors group-focus-within:font-bold group-focus-within:text-blue-base group-data-[error=true]:font-bold group-data-[error=true]:text-danger"
      >
        {label}
      </label>

      <div className="flex h-12 items-center rounded-lg border border-gray-300 px-4 transition-colors group-focus-within:border-blue-base group-focus-within:shadow-[inset_0_0_0_0.5px_var(--color-blue-base)] group-data-[error=true]:border-danger group-data-[error=true]:shadow-[inset_0_0_0_0.5px_var(--color-danger)]">
        {prefix && (
          <span className="select-none text-gray-400 text-md">{prefix}</span>
        )}

        <input
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className="h-full w-full min-w-0 bg-transparent text-gray-600 text-md caret-blue-base outline-none placeholder:text-gray-400"
          {...props}
        />
      </div>

      {error && (
        <p
          id={errorId}
          role="alert"
          className="flex items-center gap-2 text-gray-500 text-sm"
        >
          <WarningIcon size={16} className="shrink-0 text-danger" />
          {error}
        </p>
      )}
    </div>
  )
}
