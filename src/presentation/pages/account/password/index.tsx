import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { useSessionActions } from '@/common/store/hooks/use-session'
import { Button } from '@/presentation/components/ui/button'
import { Card, CardBody, CardFooter, CardHeader } from '@/presentation/components/ui/card'
import { FormField } from '@/presentation/components/ui/form-field'
import { AlertCircleIcon, EyeIcon, EyeOffIcon, LockIcon, ShieldCheckIcon } from '@/presentation/components/ui/icons'
import { Input } from '@/presentation/components/ui/input'
import { PageHeader } from '@/presentation/components/ui/page-header'
import { useChangePassword } from '@/presentation/queries/auth.queries'
import {
  changePasswordSchema,
  describeChangePasswordError,
  CURRENT_PASSWORD_INCORRECT_MESSAGE,
  type ChangePasswordValues,
} from '@/presentation/pages/account/password/password-schema'

function RevealButton({ shown, onToggle }: { shown: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={shown ? 'Hide password' : 'Show password'}
      aria-pressed={shown}
      className="flex size-10 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 sm:size-8"
    >
      {shown ? <EyeOffIcon size={17} /> : <EyeIcon size={17} />}
    </button>
  )
}

export default function ChangePasswordPage({ backTo }: { backTo: string }) {
  const navigate = useNavigate()
  const { endSession } = useSessionActions()
  const changePassword = useChangePassword()
  const [shown, setShown] = useState({ current: false, next: false, confirm: false })
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  })

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null)
    try {
      await changePassword.mutateAsync({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      })
    } catch (error) {
      const view = describeChangePasswordError(error)
      if (view.field) setError(view.field, { message: CURRENT_PASSWORD_INCORRECT_MESSAGE }, { shouldFocus: true })
      else setFormError(view.message)
      return
    }
    endSession()
    navigate('/login', { replace: true, state: { passwordChanged: true } })
  })

  return (
    <>
      <PageHeader
        title="Change password"
        description="Pick a password you do not use anywhere else."
        breadcrumbs={[{ label: 'Home', to: backTo }, { label: 'Change password' }]}
      />

      <form onSubmit={onSubmit} noValidate className="max-w-xl">
        <Card>
          <CardHeader
            title="New password"
            description="At least 8 characters, with a letter and a digit."
            icon={<LockIcon size={18} />}
          />
          <CardBody className="space-y-5">
            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
              >
                <AlertCircleIcon size={18} className="mt-px shrink-0" />
                {formError}
              </div>
            )}

            <FormField label="Current password" error={errors.currentPassword?.message} required>
              <Input
                type={shown.current ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="••••••••"
                leadingIcon={<LockIcon size={17} />}
                disabled={isSubmitting}
                {...register('currentPassword')}
                trailing={
                  <RevealButton
                    shown={shown.current}
                    onToggle={() => setShown((state) => ({ ...state, current: !state.current }))}
                  />
                }
              />
            </FormField>

            <FormField
              label="New password"
              error={errors.newPassword?.message}
              hint="8–128 characters, including at least one letter and one digit."
              required
            >
              <Input
                type={shown.next ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="••••••••"
                leadingIcon={<LockIcon size={17} />}
                disabled={isSubmitting}
                {...register('newPassword')}
                trailing={
                  <RevealButton
                    shown={shown.next}
                    onToggle={() => setShown((state) => ({ ...state, next: !state.next }))}
                  />
                }
              />
            </FormField>

            <FormField label="Confirm new password" error={errors.confirmPassword?.message} required>
              <Input
                type={shown.confirm ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="••••••••"
                leadingIcon={<LockIcon size={17} />}
                disabled={isSubmitting}
                {...register('confirmPassword')}
                trailing={
                  <RevealButton
                    shown={shown.confirm}
                    onToggle={() => setShown((state) => ({ ...state, confirm: !state.confirm }))}
                  />
                }
              />
            </FormField>

            <p className="flex items-start gap-2 text-[13px] text-slate-500">
              <ShieldCheckIcon size={15} className="mt-0.5 shrink-0" />
              Changing your password signs you out everywhere. You will sign in again with the new one.
            </p>
          </CardBody>
          <CardFooter className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="secondary" size="lg" onClick={() => navigate(backTo)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" size="lg" isLoading={isSubmitting} loadingText="Saving…">
              Change password
            </Button>
          </CardFooter>
        </Card>
      </form>
    </>
  )
}
