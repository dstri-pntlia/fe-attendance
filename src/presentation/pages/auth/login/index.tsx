import { zodResolver } from '@hookform/resolvers/zod'
import { isLeft } from 'fp-ts/Either'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useLocation, useNavigate } from 'react-router'
import { useSessionActions } from '@/common/store/hooks/use-session'
import { Button } from '@/presentation/components/ui/button'
import { FormField } from '@/presentation/components/ui/form-field'
import {
  AlertCircleIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  MailIcon,
} from '@/presentation/components/ui/icons'
import { Input } from '@/presentation/components/ui/input'
import type { RedirectState } from '@/presentation/guards/protected-route'
import { canVisit, homeFor } from '@/presentation/guards/role-home'
import { loginErrorMessage, loginSchema, type LoginValues } from '@/presentation/pages/auth/login/login-schema'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useSessionActions()
  const [showPassword, setShowPassword] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const passwordChanged = (location.state as RedirectState | null)?.passwordChanged === true

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null)
    const result = await login(values)
    if (isLeft(result)) {
      setFormError(loginErrorMessage(result.left))
      return
    }
    const from = (location.state as RedirectState | null)?.from
    const { role } = result.right.user
    navigate(from && canVisit(role, from) ? from : homeFor(role), { replace: true })
  })

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Sign in</h1>
      <p className="mt-1.5 text-[15px] text-slate-500">Use the work account HR created for you.</p>

      {passwordChanged && !formError && (
        <div
          role="status"
          className="mt-6 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          <CheckCircleIcon size={18} className="mt-px shrink-0" />
          Your password has been changed. Sign in with the new one.
        </div>
      )}

      {formError && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <AlertCircleIcon size={18} className="mt-px shrink-0" />
          {formError}
        </div>
      )}

      <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
        <FormField label="Email" error={errors.email?.message}>
          <Input
            type="email"
            autoComplete="username"
            inputMode="email"
            placeholder="name@company.com"
            leadingIcon={<MailIcon size={17} />}
            disabled={isSubmitting}
            {...register('email')}
          />
        </FormField>
        <FormField label="Password" error={errors.password?.message}>
          <Input
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="••••••••"
            leadingIcon={<LockIcon size={17} />}
            disabled={isSubmitting}
            {...register('password')}
            trailing={
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                className="flex size-10 items-center justify-center rounded-md sm:size-8 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                {showPassword ? <EyeOffIcon size={17} /> : <EyeIcon size={17} />}
              </button>
            }
          />
        </FormField>
        <Button
          type="submit"
          size="lg"
          className="w-full"
          isLoading={isSubmitting}
          loadingText="Signing in…"
          rightIcon={<ArrowRightIcon size={17} />}
        >
          Sign in
        </Button>
      </form>
    </div>
  )
}
