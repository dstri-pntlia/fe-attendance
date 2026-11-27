import { isAppException } from '@/core/handler/exception'
import type { Employee } from '@/data/models/employee.model'
import { ConfirmDialog } from '@/presentation/components/ui/confirm-dialog'
import { useToast } from '@/presentation/components/ui/toast-context'
import { useChangeEmployeeStatus } from '@/presentation/queries/employee.queries'

function statusErrorMessage(error: unknown): string | null {
  if (!error) return null
  if (isAppException(error) && error.code === 'CANNOT_DEACTIVATE_SELF') return 'You can’t deactivate your own account.'
  if (isAppException(error) && error.code === 'NOT_FOUND') return 'This employee no longer exists.'
  return 'The status could not be changed. Please try again.'
}

export function EmployeeStatusDialog({ employee, onClose }: { employee: Employee | null; onClose: () => void }) {
  const toast = useToast()
  const mutation = useChangeEmployeeStatus()
  const deactivating = employee?.status === 'ACTIVE'

  function close() {
    mutation.reset()
    onClose()
  }

  function confirm() {
    if (!employee) return
    const status = deactivating ? 'INACTIVE' : 'ACTIVE'
    mutation.mutate(
      { id: employee.id, status },
      {
        onSuccess: (updated) => {
          toast({
            title: status === 'INACTIVE' ? 'Employee deactivated' : 'Employee reactivated',
            description:
              status === 'INACTIVE'
                ? `${updated.fullName} can no longer sign in. Their history is kept.`
                : `${updated.fullName} can sign in and check in again.`,
          })
          close()
        },
      },
    )
  }

  return (
    <ConfirmDialog
      open={employee !== null}
      title={deactivating ? `Deactivate ${employee?.fullName}?` : `Reactivate ${employee?.fullName}?`}
      description={
        deactivating
          ? 'They will be signed out everywhere and won’t be able to sign in or check in.'
          : 'They will be able to sign in and submit attendance again.'
      }
      confirmLabel={deactivating ? 'Deactivate' : 'Reactivate'}
      tone={deactivating ? 'danger' : 'primary'}
      isPending={mutation.isPending}
      error={statusErrorMessage(mutation.error)}
      onConfirm={confirm}
      onCancel={close}
    >
      {deactivating && (
        <ul className="space-y-1.5 rounded-lg bg-slate-50 px-4 py-3 text-[13px] text-slate-600 ring-1 ring-line">
          <li>• Their attendance history stays visible to HR.</li>
          <li>• Nothing is deleted. You can reactivate them at any time.</li>
        </ul>
      )}
    </ConfirmDialog>
  )
}
