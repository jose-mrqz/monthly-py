import type { FC } from 'hono/jsx'

type FieldErrorProps = {
  message?: string
}

export const FieldError: FC<FieldErrorProps> = ({ message }) => {
  if (!message) return null
  return (
    <p class="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-error">
      <span aria-hidden="true" class="inline-block size-1.5 rounded-full bg-error"></span>
      {message}
    </p>
  )
}

type FieldProps = {
  label: string
  name: string
  type?: 'text' | 'number'
  placeholder?: string
  required?: boolean
  step?: string
  min?: string
  value: string
  error?: string
  numeric?: boolean
}

export const Field: FC<FieldProps> = ({ label, name, type = 'text', placeholder, required, step, min, value, error, numeric }) => {
  return (
    <label class="form-control w-full">
      <div class="label py-1">
        <span class="label-text text-sm font-medium text-base-content">{label}</span>
      </div>
      <input
        type={type}
        name={name}
        placeholder={placeholder}
        required={required}
        step={step}
        min={min}
        value={value}
        class={`input input-bordered w-full ${error ? 'input-error' : ''} ${numeric ? 'tnum' : ''}`}
      />
      <FieldError message={error} />
    </label>
  )
}

type FormBannerProps = {
  message?: string
  tone?: 'info' | 'error'
}

export const FormBanner: FC<FormBannerProps> = ({ message, tone = 'info' }) => {
  if (!message) return null
  const palette = tone === 'error'
    ? { border: 'border-error/30', bg: 'bg-error/10', dot: 'bg-error', text: 'text-base-content/80' }
    : { border: 'border-info/30', bg: 'bg-info/10', dot: 'bg-info', text: 'text-base-content/80' }
  return (
    <div class={`flex items-start gap-3 rounded-box border ${palette.border} ${palette.bg} px-4 py-3 text-sm ${palette.text}`}>
      <span aria-hidden="true" class={`mt-0.5 inline-block size-1.5 shrink-0 rounded-full ${palette.dot}`}></span>
      <span>{message}</span>
    </div>
  )
}

type FormFooterProps = {
  label?: string
}

export const FormFooter: FC<FormFooterProps> = ({ label = 'Guardar' }) => {
  return (
    <div class="pt-2">
      <button type="submit" class="btn btn-primary w-full normal-case">
        {label}
        <span aria-hidden="true">→</span>
      </button>
    </div>
  )
}
