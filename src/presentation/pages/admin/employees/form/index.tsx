import { useRef, useState, type ReactNode, type SubmitEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { fieldForCode, isAppException, type ApiErrorCode } from '@/core/handler/exception'
import type { Employee } from '@/data/models/employee.model'
import type { UpdateEmployeeDto } from '@/domain/dto/employee.dto'
import { Avatar } from '@/presentation/components/ui/avatar'
import { Button, ButtonLink } from '@/presentation/components/ui/button'
import { Card, CardBody, CardHeader } from '@/presentation/components/ui/card'
import { FormField } from '@/presentation/components/ui/form-field'
import {
  AlertCircleIcon,
  ArrowRightIcon,
  BriefcaseIcon,
  BuildingIcon,
  CalendarIcon,
  ClockIcon,
  EyeIcon,
  EyeOffIcon,
  InfoIcon,
  PowerIcon,
  UsersIcon,
} from '@/presentation/components/ui/icons'
import { Input } from '@/presentation/components/ui/input'
import { PageHeader } from '@/presentation/components/ui/page-header'
import { Select } from '@/presentation/components/ui/select'
import { EmptyState, ErrorState, LoadingBlock, Skeleton } from '@/presentation/components/ui/states'
import { StatusBadge } from '@/presentation/components/ui/status-badge'
import { useToast } from '@/presentation/components/ui/toast-context'
import { useDepartments } from '@/presentation/queries/department.queries'
import { useWorkSchedules } from '@/presentation/queries/work-schedule.queries'
import { formatWorkDays } from '@/common/lib/work-days'
import { useNow } from '@/common/hooks/use-now'
import { addDays, formatDate, formatDateTime, formatTime, todayInJakarta } from '@/common/lib/datetime'
import { EmployeeStatusDialog } from '@/presentation/pages/admin/employees/components/employee-status-dialog'
import {
  emptyEmployeeForm,
  toFormValues,
  validateEmployeeForm,
  type EmployeeFormErrors,
  type EmployeeFormValues,
} from '@/presentation/pages/admin/employees/form/employee-form'
import { useCreateEmployee, useEmployee, useEmployeeAttendances, useUpdateEmployee } from '@/presentation/queries/employee.queries'

const CONFLICT_FIELDS: Partial<Record<ApiErrorCode, keyof EmployeeFormErrors>> = {
  EMPLOYEE_EMAIL_TAKEN: 'email',
  EMPLOYEE_NUMBER_TAKEN: 'employeeNumber',
  DEPARTMENT_NOT_FOUND: 'departmentId',
}

export default function EmployeeFormPage({ mode }: { mode: 'create' | 'edit' }) {
  return mode === 'create' ? <CreateEmployee /> : <EditEmployee />
}

function CreateEmployee() {
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Employees', to: '/admin/employees' }, { label: 'Add employee' }]}
        title="Add employee"
        description="Creates the employee profile and their login account in one step."
      />
      <div className="max-w-3xl">
        <EmployeeForm mode="create" initialValues={emptyEmployeeForm} />
      </div>
    </>
  )
}

function EditEmployee() {
  const { id = '' } = useParams()
  const employee = useEmployee(id)
  const [statusTarget, setStatusTarget] = useState<Employee | null>(null)

  const crumbs = [{ label: 'Employees', to: '/admin/employees' }, { label: employee.data?.fullName ?? 'Employee' }]

  if (employee.isError) {
    const notFound = isAppException(employee.error) && employee.error.code === 'NOT_FOUND'
    return (
      <>
        <PageHeader breadcrumbs={crumbs} title={notFound ? 'Employee not found' : 'Employee'} />
        <Card>
          {notFound ? (
            <EmptyState
              icon={<UsersIcon size={20} />}
              title="This employee doesn’t exist"
              description="The link may be outdated. Find the employee in the list instead."
              action={
                <ButtonLink to="/admin/employees" variant="secondary" size="sm">
                  Back to employees
                </ButtonLink>
              }
            />
          ) : (
            <ErrorState error={employee.error} onRetry={employee.refetch} />
          )}
        </Card>
      </>
    )
  }

  if (employee.isPending || !employee.data) {
    return (
      <LoadingBlock label="Loading employee">
        <Skeleton className="mb-3 h-4 w-40" />
        <Skeleton className="mb-8 h-8 w-64" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
          <Skeleton className="h-[560px] rounded-xl" />
          <Skeleton className="h-80 rounded-xl" />
        </div>
      </LoadingBlock>
    )
  }

  const data = employee.data
  return (
    <>
      <PageHeader
        breadcrumbs={crumbs}
        title={data.fullName}
        description={`${data.position} · ${data.department.name}`}
        actions={<StatusBadge status={data.status} />}
      />
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <EmployeeForm key={data.updatedAt} mode="edit" employee={data} initialValues={toFormValues(data)} />
        <div className="space-y-6 lg:sticky lg:top-24">
          <ProfileCard employee={data} onChangeStatus={() => setStatusTarget(data)} />
          <RecentAttendance employee={data} />
        </div>
      </div>
      <EmployeeStatusDialog employee={statusTarget} onClose={() => setStatusTarget(null)} />
    </>
  )
}

function Section({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section className="grid grid-cols-1 gap-5 border-b border-line px-4 py-5 last:border-b-0 sm:px-6 sm:py-6 md:grid-cols-[200px_minmax(0,1fr)] md:gap-8">
      <div>
        <h2 className="text-[15px] font-semibold text-slate-900">{title}</h2>
        <p className="mt-1 text-[13px] text-slate-500">{description}</p>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">{children}</div>
    </section>
  )
}

function EmployeeForm({
  mode,
  employee,
  initialValues,
}: {
  mode: 'create' | 'edit'
  employee?: Employee
  initialValues: EmployeeFormValues
}) {
  const navigate = useNavigate()
  const toast = useToast()
  const today = todayInJakarta(useNow(60_000))
  const departments = useDepartments()
  const create = useCreateEmployee()
  const update = useUpdateEmployee()
  const formRef = useRef<HTMLFormElement>(null)
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState<EmployeeFormErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const pending = create.isPending || update.isPending

  function field<K extends keyof EmployeeFormValues>(name: K) {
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

  function focusFirstError() {
    window.requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
  }

  function handleServerError(error: unknown) {
    const field = fieldForCode(error, CONFLICT_FIELDS)
    if (field && isAppException(error)) {
      setErrors({ [field]: error.message })
      focusFirstError()
    } else if (isAppException(error) && error.code === 'VALIDATION_FAILED') {
      setFormError(error.message)
    } else {
      setFormError('The employee could not be saved. Please try again.')
    }
  }

  function changedFields(): UpdateEmployeeDto {
    const changes: UpdateEmployeeDto = {}
    const keys = ['employeeNumber', 'fullName', 'email', 'phone', 'position', 'departmentId', 'hireDate'] as const
    for (const key of keys) {
      if (values[key].trim() !== initialValues[key].trim()) {
        if (key === 'phone') changes.phone = values.phone.trim() || null
        else changes[key] = values[key].trim()
      }
    }
    return changes
  }

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)
    const nextErrors = validateEmployeeForm(values, mode, today)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      focusFirstError()
      return
    }

    if (mode === 'create') {
      create
        .mutateAsync({
          employeeNumber: values.employeeNumber.trim(),
          fullName: values.fullName.trim(),
          email: values.email.trim(),
          phone: values.phone.trim() || undefined,
          position: values.position.trim(),
          departmentId: values.departmentId,
          hireDate: values.hireDate,
          password: values.password,
        })
        .then((created) => {
          toast({ title: 'Employee added', description: `${created.fullName} can now sign in with their email.` })
          navigate('/admin/employees')
        }, handleServerError)
      return
    }

    if (!employee) return
    const changes = changedFields()
    if (Object.keys(changes).length === 0) {
      toast({ title: 'No changes to save', tone: 'info' })
      return
    }
    update.mutateAsync({ id: employee.id, input: changes }).then((updated) => {
      toast({ title: 'Changes saved', description: `${updated.fullName}’s profile is up to date.` })
    }, handleServerError)
  }

  return (
    <Card>
      <form ref={formRef} onSubmit={onSubmit} noValidate>
        <Section title="Personal details" description="Name and contact information.">
          <FormField label="Full name" required error={errors.fullName} className="sm:col-span-2">
            <Input {...field('fullName')} autoComplete="off" placeholder="e.g. Siti Rahma" />
          </FormField>
          <FormField
            label="Work email"
            required
            error={errors.email}
            hint={mode === 'edit' ? 'Changing this also changes their login email.' : 'Used to sign in.'}
          >
            <Input {...field('email')} type="email" autoComplete="off" placeholder="name@company.com" />
          </FormField>
          <FormField label="Phone" error={errors.phone} hint="Optional">
            <Input {...field('phone')} type="tel" inputMode="tel" autoComplete="off" placeholder="0812…" />
          </FormField>
        </Section>

        <Section title="Employment" description="Role and team within the company.">
          <FormField label="Employee number" required error={errors.employeeNumber} hint="Letters, digits and dashes.">
            <Input {...field('employeeNumber')} autoComplete="off" placeholder="EMP-0027" className="font-mono uppercase" />
          </FormField>
          <FormField label="Department" required error={errors.departmentId}>
            <Select
              {...field('departmentId')}
              placeholder={departments.isPending ? 'Loading departments…' : 'Select a department'}
              options={(departments.data ?? []).map((d) => ({ value: d.id, label: d.name }))}
            />
          </FormField>
          <FormField label="Position" required error={errors.position}>
            <Input {...field('position')} autoComplete="off" placeholder="e.g. Accountant" />
          </FormField>
          <FormField label="Hire date" required error={errors.hireDate}>
            <Input {...field('hireDate')} type="date" max={addDays(today, 365)} className="tabular-nums" />
          </FormField>
        </Section>

        <Section
          title="Account"
          description={mode === 'create' ? 'They sign in with their email and this password.' : 'Login access.'}
        >
          {mode === 'create' ? (
            <FormField
              label="Initial password"
              required
              error={errors.password}
              hint="At least 8 characters, with a letter and a digit. Share it with the employee securely."
              className="sm:col-span-2"
            >
              <Input
                {...field('password')}
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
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
          ) : (
            <p className="flex items-start gap-2 rounded-lg bg-slate-50 px-3.5 py-3 text-[13px] text-slate-600 ring-1 ring-line sm:col-span-2">
              <InfoIcon size={16} className="mt-px shrink-0 text-slate-400" />
              Role and password can’t be changed here. Use the access controls to activate or deactivate this
              account.
            </p>
          )}
        </Section>

        <div className="space-y-3 rounded-b-xl border-t border-line bg-slate-50/70 px-5 py-4 sm:px-6">
          {formError && (
            <p role="alert" className="flex items-start gap-2 text-sm text-rose-700">
              <AlertCircleIcon size={17} className="mt-px shrink-0" />
              {formError}
            </p>
          )}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <ButtonLink to="/admin/employees" variant="secondary">
              Cancel
            </ButtonLink>
            <Button type="submit" isLoading={pending} loadingText="Saving…">
              {mode === 'create' ? 'Create employee' : 'Save changes'}
            </Button>
          </div>
        </div>
      </form>
    </Card>
  )
}

function ProfileCard({ employee, onChangeStatus }: { employee: Employee; onChangeStatus: () => void }) {
  const active = employee.status === 'ACTIVE'
  const schedules = useWorkSchedules()
  const scheduleId = employee.department.workScheduleId
  const schedule = schedules.data?.find((s) => s.id === scheduleId)
  const scheduleText = !scheduleId
    ? 'Default schedule'
    : schedule
      ? `${schedule.name} · ${schedule.startTime}–${schedule.endTime}, ${formatWorkDays(schedule.workDays)}`
      : 'Loading schedule…'
  return (
    <Card>
      <div className="flex flex-col items-center px-5 pt-6 pb-5 text-center">
        <Avatar name={employee.fullName} size="xl" muted={!active} />
        <p className="mt-3 text-base font-semibold text-slate-900">{employee.fullName}</p>
        <p className="font-mono text-xs text-slate-500">{employee.employeeNumber}</p>
      </div>
      <dl className="space-y-3 border-t border-line px-5 py-4 text-sm">
        {[
          { icon: BuildingIcon, label: 'Department', value: employee.department.name },
          { icon: BriefcaseIcon, label: 'Position', value: employee.position },
          { icon: CalendarIcon, label: 'Hired', value: formatDate(employee.hireDate) },
          { icon: ClockIcon, label: 'Work schedule', value: scheduleText },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-center gap-3">
            <Icon size={16} className="shrink-0 text-slate-400" />
            <dt className="sr-only">{label}</dt>
            <dd className="truncate text-slate-700">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="border-t border-line px-5 py-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-slate-900">Account access</p>
            <p className="text-xs text-slate-500">{active ? 'Can sign in and check in' : 'Sign-in disabled'}</p>
          </div>
          <Button
            variant={active ? 'secondary' : 'subtle'}
            size="sm"
            onClick={onChangeStatus}
            leftIcon={<PowerIcon size={15} />}
            className={active ? 'text-rose-700 hover:bg-rose-50 hover:text-rose-800' : undefined}
          >
            {active ? 'Deactivate' : 'Reactivate'}
          </Button>
        </div>
      </div>
      <p className="rounded-b-xl border-t border-line bg-slate-50/60 px-5 py-3 text-2xs text-slate-500">
        Created {formatDateTime(employee.createdAt)} · Updated {formatDateTime(employee.updatedAt)}
      </p>
    </Card>
  )
}

function RecentAttendance({ employee }: { employee: Employee }) {
  const today = todayInJakarta(useNow(60_000))
  const range = { from: addDays(today, -29), to: today }
  const attendance = useEmployeeAttendances(employee.id, range)

  return (
    <Card>
      <CardHeader title="Recent attendance" description="Last 30 days" />
      {attendance.isError ? (
        <ErrorState error={attendance.error} onRetry={attendance.refetch} compact />
      ) : attendance.isPending ? (
        <LoadingBlock label="Loading recent attendance" className="space-y-3 px-5 pb-5">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-9 w-full" />
          ))}
        </LoadingBlock>
      ) : attendance.data?.data.length === 0 ? (
        <EmptyState compact title="No check-ins in the last 30 days" />
      ) : (
        <CardBody className="pb-3">
          <ul className="divide-y divide-line">
            {attendance.data?.data.map((record) => (
              <li key={record.id} className="flex items-center justify-between gap-3 py-2.5">
                <span className="text-sm text-slate-700">{formatDate(record.workDate)}</span>
                <span className="ml-auto text-sm text-slate-500 tabular-nums">{formatTime(record.checkInAt)}</span>
                <StatusBadge status={record.status} size="sm" />
              </li>
            ))}
          </ul>
        </CardBody>
      )}
      <div className="border-t border-line px-5 py-3">
        <Link
          to={`/admin/attendances?search=${encodeURIComponent(employee.employeeNumber)}&from=${range.from}&to=${range.to}`}
          className="inline-flex items-center gap-1 text-[13px] font-medium text-brand-700 hover:underline underline-offset-4"
        >
          Open in attendance monitoring <ArrowRightIcon size={14} />
        </Link>
      </div>
    </Card>
  )
}
