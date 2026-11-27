import { useId, useState, type SubmitEvent } from 'react'
import { cn } from '@/common/lib/cn'
import { formatWorkDays, WEEKDAYS } from '@/common/lib/work-days'
import { fieldForCode, isAppException, type ApiErrorCode } from '@/core/handler/exception'
import type { WorkSchedule } from '@/data/models/work-schedule.model'
import type { UpdateWorkScheduleDto } from '@/domain/dto/work-schedule.dto'
import { Button } from '@/presentation/components/ui/button'
import { Card } from '@/presentation/components/ui/card'
import { ConfirmDialog } from '@/presentation/components/ui/confirm-dialog'
import { DataTable, type Column } from '@/presentation/components/ui/data-table'
import { FormField } from '@/presentation/components/ui/form-field'
import { AlertCircleIcon, ClockIcon, PencilIcon, PlusIcon, TrashIcon } from '@/presentation/components/ui/icons'
import { Input } from '@/presentation/components/ui/input'
import { Modal } from '@/presentation/components/ui/modal'
import { PageHeader } from '@/presentation/components/ui/page-header'
import { EmptyState } from '@/presentation/components/ui/states'
import { useToast } from '@/presentation/components/ui/toast-context'
import {
  emptyWorkScheduleForm,
  validateWorkScheduleForm,
  type WorkScheduleFormErrors,
  type WorkScheduleFormValues,
} from '@/presentation/pages/admin/work-schedules/lib/work-schedule-form'
import {
  useCreateWorkSchedule,
  useDeleteWorkSchedule,
  useUpdateWorkSchedule,
  useWorkSchedules,
} from '@/presentation/queries/work-schedule.queries'

type FormTarget = { mode: 'create' } | { mode: 'edit'; schedule: WorkSchedule }

const hours = (s: WorkSchedule) => `${s.startTime}–${s.endTime}`
const tolerance = (s: WorkSchedule) => (s.lateToleranceMinutes ? `${s.lateToleranceMinutes} min` : 'None')

export default function WorkScheduleListPage() {
  const schedules = useWorkSchedules()
  const [formTarget, setFormTarget] = useState<FormTarget | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<WorkSchedule | null>(null)

  const actions = (row: WorkSchedule) => (
    <div className="flex justify-end gap-1">
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => setFormTarget({ mode: 'edit', schedule: row })}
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

  const columns: Column<WorkSchedule>[] = [
    {
      id: 'name',
      header: 'Name',
      skeletonClassName: 'w-36',
      cell: (row) => <span className="font-medium text-slate-900">{row.name}</span>,
    },
    {
      id: 'hours',
      header: 'Hours',
      skeletonClassName: 'w-24',
      cell: (row) => <span className="whitespace-nowrap tabular-nums">{hours(row)}</span>,
    },
    { id: 'days', header: 'Work days', skeletonClassName: 'w-24', cell: (row) => formatWorkDays(row.workDays) },
    { id: 'tolerance', header: 'Late after', hideBelow: 'lg', cell: (row) => tolerance(row) },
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
        title="Work schedules"
        description="Working hours and days. Assign a schedule to a department to apply it to its employees."
        actions={
          <Button onClick={() => setFormTarget({ mode: 'create' })} leftIcon={<PlusIcon size={17} />}>
            Add schedule
          </Button>
        }
      />

      <Card>
        <DataTable
          caption="Work schedules"
          columns={columns}
          rows={schedules.data}
          rowKey={(row) => row.id}
          renderMobileItem={(row) => (
            <div className="flex items-center gap-3 px-4 py-3">
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium text-slate-900">{row.name}</span>
                <span className="block text-[13px] text-slate-500 tabular-nums">
                  {hours(row)} · {formatWorkDays(row.workDays)}
                </span>
              </span>
              {actions(row)}
            </div>
          )}
          isLoading={schedules.isPending}
          isError={schedules.isError}
          error={schedules.error}
          onRetry={schedules.refetch}
          skeletonRows={3}
          empty={
            <EmptyState
              icon={<ClockIcon size={20} />}
              title="No work schedules yet"
              description="Without a schedule, check-ins use the default start time on every day."
              action={
                <Button size="sm" onClick={() => setFormTarget({ mode: 'create' })} leftIcon={<PlusIcon size={15} />}>
                  Add schedule
                </Button>
              }
            />
          }
        />
      </Card>

      {formTarget && (
        <WorkScheduleFormDialog
          key={formTarget.mode === 'edit' ? formTarget.schedule.id : 'create'}
          target={formTarget}
          onClose={() => setFormTarget(null)}
        />
      )}
      <DeleteWorkScheduleDialog schedule={deleteTarget} onClose={() => setDeleteTarget(null)} />
    </>
  )
}

const CONFLICT_FIELDS: Partial<Record<ApiErrorCode, keyof WorkScheduleFormValues>> = {
  WORK_SCHEDULE_NAME_TAKEN: 'name',
}

function toFormValues(schedule: WorkSchedule): WorkScheduleFormValues {
  return {
    name: schedule.name,
    startTime: schedule.startTime,
    endTime: schedule.endTime,
    workDays: schedule.workDays,
    lateToleranceMinutes: String(schedule.lateToleranceMinutes),
  }
}

function WorkScheduleFormDialog({ target, onClose }: { target: FormTarget; onClose: () => void }) {
  const formId = useId()
  const toast = useToast()
  const create = useCreateWorkSchedule()
  const update = useUpdateWorkSchedule()
  const [values, setValues] = useState<WorkScheduleFormValues>(
    target.mode === 'edit' ? toFormValues(target.schedule) : emptyWorkScheduleForm,
  )
  const [errors, setErrors] = useState<WorkScheduleFormErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const pending = create.isPending || update.isPending

  function set<K extends keyof WorkScheduleFormValues>(name: K, value: WorkScheduleFormValues[K]) {
    setValues((current) => ({ ...current, [name]: value }))
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }))
  }

  function field(name: 'name' | 'startTime' | 'endTime' | 'lateToleranceMinutes') {
    return {
      name,
      value: values[name],
      onChange: (event: { target: { value: string } }) => set(name, event.target.value),
      disabled: pending,
    }
  }

  function toggleDay(day: number) {
    set(
      'workDays',
      values.workDays.includes(day) ? values.workDays.filter((d) => d !== day) : [...values.workDays, day],
    )
  }

  function handleServerError(error: unknown) {
    const conflict = fieldForCode(error, CONFLICT_FIELDS)
    if (conflict && isAppException(error)) setErrors({ [conflict]: error.message })
    else if (isAppException(error) && error.code === 'NOT_FOUND') setFormError('This schedule no longer exists.')
    else if (isAppException(error) && error.code === 'VALIDATION_FAILED') setFormError(error.message)
    else setFormError('The schedule could not be saved. Please try again.')
  }

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)
    const nextErrors = validateWorkScheduleForm(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const payload = {
      name: values.name.trim(),
      startTime: values.startTime,
      endTime: values.endTime,
      workDays: [...values.workDays].sort((a, b) => a - b),
      lateToleranceMinutes: Number(values.lateToleranceMinutes),
    }
    if (target.mode === 'create') {
      create.mutateAsync(payload).then((created) => {
        toast({ title: 'Schedule added', description: `Assign ${created.name} to a department to use it.` })
        onClose()
      }, handleServerError)
      return
    }

    const original = target.schedule
    const changes: UpdateWorkScheduleDto = {}
    if (payload.name !== original.name) changes.name = payload.name
    if (payload.startTime !== original.startTime) changes.startTime = payload.startTime
    if (payload.endTime !== original.endTime) changes.endTime = payload.endTime
    if (payload.workDays.join() !== [...original.workDays].sort((a, b) => a - b).join()) changes.workDays = payload.workDays
    if (payload.lateToleranceMinutes !== original.lateToleranceMinutes)
      changes.lateToleranceMinutes = payload.lateToleranceMinutes
    if (Object.keys(changes).length === 0) {
      onClose()
      return
    }
    update.mutateAsync({ id: original.id, input: changes }).then((updated) => {
      toast({ title: 'Changes saved', description: `${updated.name} applies from the next check-in.` })
      onClose()
    }, handleServerError)
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={target.mode === 'create' ? 'Add work schedule' : `Edit ${target.schedule.name}`}
      dismissible={!pending}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" form={formId} isLoading={pending} loadingText="Saving…">
            {target.mode === 'create' ? 'Create schedule' : 'Save changes'}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={onSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
        <FormField label="Name" required error={errors.name} className="sm:col-span-2">
          <Input {...field('name')} autoComplete="off" placeholder="e.g. Office Hours" />
        </FormField>
        <FormField label="Start time" required error={errors.startTime}>
          <Input {...field('startTime')} type="time" className="tabular-nums" />
        </FormField>
        <FormField label="End time" required error={errors.endTime}>
          <Input {...field('endTime')} type="time" className="tabular-nums" />
        </FormField>
        <FormField label="Work days" required error={errors.workDays} className="sm:col-span-2">
          <div role="group" aria-label="Work days" className="flex flex-wrap gap-2">
            {WEEKDAYS.map(({ day, short }) => {
              const active = values.workDays.includes(day)
              return (
                <button
                  key={day}
                  type="button"
                  aria-pressed={active}
                  disabled={pending}
                  onClick={() => toggleDay(day)}
                  className={cn(
                    'inline-flex min-h-10 min-w-12 items-center justify-center rounded-full px-3 text-sm font-medium ring-1 transition-colors ring-inset sm:min-h-8 sm:text-[13px]',
                    active
                      ? 'bg-brand-50 text-brand-800 ring-brand-600/25'
                      : 'bg-surface text-slate-600 ring-line hover:bg-slate-50 hover:text-slate-900',
                  )}
                >
                  {short}
                </button>
              )
            })}
          </div>
        </FormField>
        <FormField
          label="Late tolerance (minutes)"
          required
          error={errors.lateToleranceMinutes}
          hint="A check-in counts as late only after start time plus this many minutes."
          className="sm:col-span-2"
        >
          <Input {...field('lateToleranceMinutes')} type="number" inputMode="numeric" min={0} max={240} />
        </FormField>
        {formError && (
          <p role="alert" className="flex items-start gap-2 text-sm text-rose-700 sm:col-span-2">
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
  if (isAppException(error) && error.code === 'WORK_SCHEDULE_IN_USE')
    return 'A department still uses this schedule. Assign it another schedule first.'
  if (isAppException(error) && error.code === 'NOT_FOUND') return 'This schedule no longer exists.'
  return 'The schedule could not be deleted. Please try again.'
}

function DeleteWorkScheduleDialog({ schedule, onClose }: { schedule: WorkSchedule | null; onClose: () => void }) {
  const toast = useToast()
  const mutation = useDeleteWorkSchedule()

  function close() {
    mutation.reset()
    onClose()
  }

  function confirm() {
    if (!schedule) return
    mutation.mutate(schedule.id, {
      onSuccess: () => {
        toast({ title: 'Schedule deleted', description: `${schedule.name} has been removed.` })
        close()
      },
    })
  }

  return (
    <ConfirmDialog
      open={schedule !== null}
      title={`Delete ${schedule?.name}?`}
      description="This can’t be undone. A schedule that a department still uses can’t be deleted."
      confirmLabel="Delete"
      tone="danger"
      isPending={mutation.isPending}
      error={deleteErrorMessage(mutation.error)}
      onConfirm={confirm}
      onCancel={close}
    />
  )
}
