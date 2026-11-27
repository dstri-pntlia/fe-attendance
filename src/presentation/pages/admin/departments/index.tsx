import { useId, useState, type SubmitEvent } from 'react'
import { fieldForCode, isAppException, type ApiErrorCode } from '@/core/handler/exception'
import type { Department } from '@/data/models/department.model'
import { Button } from '@/presentation/components/ui/button'
import { Card } from '@/presentation/components/ui/card'
import { ConfirmDialog } from '@/presentation/components/ui/confirm-dialog'
import { DataTable, type Column } from '@/presentation/components/ui/data-table'
import { FormField } from '@/presentation/components/ui/form-field'
import { AlertCircleIcon, BuildingIcon, PencilIcon, PlusIcon, TrashIcon } from '@/presentation/components/ui/icons'
import { Input } from '@/presentation/components/ui/input'
import { Modal } from '@/presentation/components/ui/modal'
import { PageHeader } from '@/presentation/components/ui/page-header'
import { Select } from '@/presentation/components/ui/select'
import { EmptyState } from '@/presentation/components/ui/states'
import { formatWorkDays } from '@/common/lib/work-days'
import { useWorkSchedules } from '@/presentation/queries/work-schedule.queries'
import {
  validateDepartmentForm,
  type DepartmentFormErrors,
  type DepartmentFormValues,
} from '@/presentation/pages/admin/departments/lib/department-form'
import { useToast } from '@/presentation/components/ui/toast-context'
import {
  useCreateDepartment,
  useDeleteDepartment,
  useDepartments,
  useUpdateDepartment,
} from '@/presentation/queries/department.queries'

type FormTarget = { mode: 'create' } | { mode: 'edit'; department: Department }

export default function DepartmentListPage() {
  const departments = useDepartments()
  const schedules = useWorkSchedules()
  const [formTarget, setFormTarget] = useState<FormTarget | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Department | null>(null)

  const scheduleLabel = (row: Department) => {
    if (!row.workScheduleId) return 'Default'
    const schedule = schedules.data?.find((s) => s.id === row.workScheduleId)
    return schedule ? `${schedule.name} (${schedule.startTime}–${schedule.endTime})` : '…'
  }

  const actions = (row: Department) => (
    <div className="flex justify-end gap-1">
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => setFormTarget({ mode: 'edit', department: row })}
        aria-label={`Edit ${row.name}`}
        title="Edit"
      >
        <PencilIcon size={16} />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => setDeleteTarget(row)}
        aria-label={`Delete ${row.name}`}
        title="Delete"
        className="hover:bg-rose-50 hover:text-rose-700"
      >
        <TrashIcon size={16} />
      </Button>
    </div>
  )

  const columns: Column<Department>[] = [
    {
      id: 'code',
      header: 'Code',
      skeletonClassName: 'w-16',
      cell: (row) => <span className="font-mono text-[13px] text-slate-600">{row.code}</span>,
    },
    {
      id: 'name',
      header: 'Name',
      skeletonClassName: 'w-44',
      cell: (row) => <span className="font-medium text-slate-900">{row.name}</span>,
    },
    {
      id: 'schedule',
      header: 'Work schedule',
      hideBelow: 'lg',
      skeletonClassName: 'w-32',
      cell: (row) => <span className="text-slate-600">{scheduleLabel(row)}</span>,
    },
    {
      id: 'actions',
      header: <span className="sr-only">Actions</span>,
      align: 'right',
      skeletonClassName: 'w-16',
      cell: actions,
    },
  ]

  return (
    <>
      <PageHeader
        title="Departments"
        description="Teams that employees belong to."
        actions={
          <Button onClick={() => setFormTarget({ mode: 'create' })} leftIcon={<PlusIcon size={17} />}>
            Add department
          </Button>
        }
      />

      <Card>
        <DataTable
          caption="Departments"
          columns={columns}
          rows={departments.data}
          rowKey={(row) => row.id}
          renderMobileItem={(row) => (
            <div className="flex items-center gap-3 px-4 py-3">
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium text-slate-900">{row.name}</span>
                <span className="block font-mono text-xs text-slate-500">{row.code}</span>
              </span>
              {actions(row)}
            </div>
          )}
          isLoading={departments.isPending}
          isError={departments.isError}
          error={departments.error}
          onRetry={departments.refetch}
          skeletonRows={4}
          empty={
            <EmptyState
              icon={<BuildingIcon size={20} />}
              title="No departments yet"
              description="Add a department before adding employees."
              action={
                <Button size="sm" onClick={() => setFormTarget({ mode: 'create' })} leftIcon={<PlusIcon size={15} />}>
                  Add department
                </Button>
              }
            />
          }
        />
      </Card>

      {formTarget && (
        <DepartmentFormDialog
          key={formTarget.mode === 'edit' ? formTarget.department.id : 'create'}
          target={formTarget}
          onClose={() => setFormTarget(null)}
        />
      )}
      <DeleteDepartmentDialog department={deleteTarget} onClose={() => setDeleteTarget(null)} />
    </>
  )
}

type FormValues = DepartmentFormValues
type FormErrors = DepartmentFormErrors & { workScheduleId?: string }

const CONFLICT_FIELDS: Partial<Record<ApiErrorCode, keyof FormErrors>> = {
  DEPARTMENT_CODE_TAKEN: 'code',
  DEPARTMENT_NAME_TAKEN: 'name',
  WORK_SCHEDULE_NOT_FOUND: 'workScheduleId',
}

function DepartmentFormDialog({ target, onClose }: { target: FormTarget; onClose: () => void }) {
  const formId = useId()
  const toast = useToast()
  const create = useCreateDepartment()
  const update = useUpdateDepartment()
  const schedules = useWorkSchedules()
  const initial = target.mode === 'edit' ? target.department : { code: '', name: '', workScheduleId: null }
  const [values, setValues] = useState<FormValues>({ code: initial.code, name: initial.name })
  // '' means no schedule: the backend falls back to its default start time.
  const [workScheduleId, setWorkScheduleId] = useState(initial.workScheduleId ?? '')
  const [errors, setErrors] = useState<FormErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const pending = create.isPending || update.isPending

  function field(name: keyof FormValues) {
    return {
      name,
      value: values[name],
      onChange: (event: { target: { value: string } }) => {
        setValues((current) => ({ ...current, [name]: event.target.value }))
        if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }))
      },
      disabled: pending,
    }
  }

  function handleServerError(error: unknown) {
    const conflict = fieldForCode(error, CONFLICT_FIELDS)
    if (conflict && isAppException(error)) setErrors({ [conflict]: error.message })
    else if (isAppException(error) && error.code === 'NOT_FOUND') setFormError('This department no longer exists.')
    else if (isAppException(error) && error.code === 'VALIDATION_FAILED') setFormError(error.message)
    else setFormError('The department could not be saved. Please try again.')
  }

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)
    const nextErrors = validateDepartmentForm(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const payload = {
      code: values.code.trim().toUpperCase(),
      name: values.name.trim(),
      workScheduleId: workScheduleId || null,
    }
    if (target.mode === 'create') {
      create.mutateAsync(payload).then((created) => {
        toast({ title: 'Department added', description: `${created.name} is ready for employees.` })
        onClose()
      }, handleServerError)
      return
    }

    const changes = {
      ...(payload.code !== target.department.code && { code: payload.code }),
      ...(payload.name !== target.department.name && { name: payload.name }),
      ...(payload.workScheduleId !== target.department.workScheduleId && { workScheduleId: payload.workScheduleId }),
    }
    if (Object.keys(changes).length === 0) {
      onClose()
      return
    }
    update.mutateAsync({ id: target.department.id, input: changes }).then((updated) => {
      toast({ title: 'Changes saved', description: `${updated.name} is up to date.` })
      onClose()
    }, handleServerError)
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={target.mode === 'create' ? 'Add department' : `Edit ${target.department.name}`}
      size="sm"
      dismissible={!pending}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" form={formId} isLoading={pending} loadingText="Saving…">
            {target.mode === 'create' ? 'Create department' : 'Save changes'}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={onSubmit} noValidate className="space-y-4">
        <FormField label="Code" required error={errors.code} hint="Short unique code, e.g. ENG.">
          <Input {...field('code')} autoComplete="off" placeholder="ENG" className="font-mono uppercase" />
        </FormField>
        <FormField label="Name" required error={errors.name}>
          <Input {...field('name')} autoComplete="off" placeholder="e.g. Engineering" />
        </FormField>
        <FormField
          label="Work schedule"
          error={errors.workScheduleId}
          hint="Sets start time, late tolerance and work days for everyone in this department."
        >
          <Select
            name="workScheduleId"
            value={workScheduleId}
            onChange={(event) => {
              setWorkScheduleId(event.target.value)
              if (errors.workScheduleId) setErrors((current) => ({ ...current, workScheduleId: undefined }))
            }}
            disabled={pending}
            placeholder={schedules.isPending ? 'Loading schedules…' : 'Default (no schedule)'}
            options={(schedules.data ?? []).map((s) => ({
              value: s.id,
              label: `${s.name} · ${s.startTime}–${s.endTime}, ${formatWorkDays(s.workDays)}`,
            }))}
          />
        </FormField>
        {formError && (
          <p role="alert" className="flex items-start gap-2 text-sm text-rose-700">
            <AlertCircleIcon size={17} className="mt-px shrink-0" />
            {formError}
          </p>
        )}
      </form>
    </Modal>
  )
}

function deleteErrorMessage(error: unknown): string | null {
  if (!error) return null
  if (isAppException(error) && error.code === 'DEPARTMENT_IN_USE')
    return 'Employees still belong to this department. Move them to another department first.'
  if (isAppException(error) && error.code === 'NOT_FOUND') return 'This department no longer exists.'
  return 'The department could not be deleted. Please try again.'
}

function DeleteDepartmentDialog({ department, onClose }: { department: Department | null; onClose: () => void }) {
  const toast = useToast()
  const mutation = useDeleteDepartment()

  function close() {
    mutation.reset()
    onClose()
  }

  function confirm() {
    if (!department) return
    mutation.mutate(department.id, {
      onSuccess: () => {
        toast({ title: 'Department deleted', description: `${department.name} has been removed.` })
        close()
      },
    })
  }

  return (
    <ConfirmDialog
      open={department !== null}
      title={`Delete ${department?.name}?`}
      description="This can’t be undone. A department that still has employees can’t be deleted."
      confirmLabel="Delete"
      tone="danger"
      isPending={mutation.isPending}
      error={deleteErrorMessage(mutation.error)}
      onConfirm={confirm}
      onCancel={close}
    />
  )
}
