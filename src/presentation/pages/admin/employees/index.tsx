import { useState } from 'react'
import { Link } from 'react-router'
import type { Employee, EmployeeStatus } from '@/data/models/employee.model'
import { Avatar } from '@/presentation/components/ui/avatar'
import { Button, ButtonLink } from '@/presentation/components/ui/button'
import { Card } from '@/presentation/components/ui/card'
import { DataTable, type Column } from '@/presentation/components/ui/data-table'
import { FilterXIcon, PencilIcon, PowerIcon, UserPlusIcon, UsersIcon } from '@/presentation/components/ui/icons'
import { PageHeader } from '@/presentation/components/ui/page-header'
import { Pagination } from '@/presentation/components/ui/pagination'
import { SearchInput } from '@/presentation/components/ui/search-input'
import { Select } from '@/presentation/components/ui/select'
import { EmptyState } from '@/presentation/components/ui/states'
import { StatusBadge } from '@/presentation/components/ui/status-badge'
import { useDepartments } from '@/presentation/queries/department.queries'
import { useUrlParams } from '@/common/hooks/use-url-params'
import { formatDate } from '@/common/lib/datetime'
import { EmployeeStatusDialog } from '@/presentation/pages/admin/employees/components/employee-status-dialog'
import { useEmployees } from '@/presentation/queries/employee.queries'

const PAGE_SIZE = 10
const FILTER_KEYS = ['search', 'departmentId', 'status']
const statusOptions = [
  { value: 'ACTIVE', label: 'Active' },
  { value: 'INACTIVE', label: 'Inactive' },
]
const SORT_OPTIONS = [
  { value: 'fullName:asc', label: 'Name (A–Z)' },
  { value: 'fullName:desc', label: 'Name (Z–A)' },
  { value: 'employeeNumber:asc', label: 'Employee number' },
  { value: 'hireDate:desc', label: 'Newest hires' },
]

export default function EmployeeListPage() {
  const url = useUrlParams()
  const search = url.get('search')
  const departmentId = url.get('departmentId')
  const status = url.get('status') as EmployeeStatus | ''
  const sort = url.get('sort', 'fullName:asc')
  const page = url.getPage()
  const [statusTarget, setStatusTarget] = useState<Employee | null>(null)

  const departments = useDepartments()
  const employees = useEmployees({
    page,
    limit: PAGE_SIZE,
    search: search || undefined,
    departmentId: departmentId || undefined,
    status: status || undefined,
    sort,
  })

  const filtered = Boolean(search || departmentId || status)

  const columns: Column<Employee>[] = [
    {
      id: 'name',
      header: 'Employee',
      sortField: 'fullName',
      skeletonClassName: 'w-44',
      cell: (row) => (
        <div className="flex min-w-0 items-center gap-3">
          <Avatar name={row.fullName} muted={row.status === 'INACTIVE'} />
          <div className="min-w-0">
            <Link
              to={`/admin/employees/${row.id}/edit`}
              className="block truncate font-medium text-slate-900 hover:text-brand-700 hover:underline underline-offset-4"
            >
              {row.fullName}
            </Link>
            <p className="truncate text-[13px] text-slate-500">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      id: 'number',
      header: 'Number',
      sortField: 'employeeNumber',
      hideBelow: 'lg',
      skeletonClassName: 'w-20',
      cell: (row) => <span className="font-mono text-[13px] text-slate-600">{row.employeeNumber}</span>,
    },
    {
      id: 'department',
      header: 'Department',
      hideBelow: 'lg',
      cell: (row) => row.department.name,
    },
    {
      id: 'position',
      header: 'Position',
      hideBelow: 'lg',
      skeletonClassName: 'w-32',
      cell: (row) => <span className="whitespace-nowrap">{row.position}</span>,
    },
    {
      id: 'hireDate',
      header: 'Hire date',
      sortField: 'hireDate',
      hideBelow: 'xl',
      cell: (row) => <span className="whitespace-nowrap tabular-nums">{formatDate(row.hireDate)}</span>,
    },
    {
      id: 'status',
      header: 'Status',
      skeletonClassName: 'w-16',
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      id: 'actions',
      header: <span className="sr-only">Actions</span>,
      align: 'right',
      skeletonClassName: 'w-16',
      cell: (row) => (
        <div className="flex justify-end gap-1">
          <ButtonLink
            to={`/admin/employees/${row.id}/edit`}
            variant="ghost"
            size="icon-sm"
            aria-label={`Edit ${row.fullName}`}
            title="Edit"
          >
            <PencilIcon size={16} />
          </ButtonLink>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setStatusTarget(row)}
            aria-label={`${row.status === 'ACTIVE' ? 'Deactivate' : 'Reactivate'} ${row.fullName}`}
            title={row.status === 'ACTIVE' ? 'Deactivate' : 'Reactivate'}
            className={row.status === 'ACTIVE' ? 'hover:bg-rose-50 hover:text-rose-700' : 'hover:bg-emerald-50 hover:text-emerald-700'}
          >
            <PowerIcon size={16} />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="Employees"
        description="Manage employee profiles and their access to the attendance app."
        actions={
          <ButtonLink to="/admin/employees/new" leftIcon={<UserPlusIcon size={17} />}>
            Add employee
          </ButtonLink>
        }
      />

      <Card>
        <div className="flex flex-col gap-3 border-b border-line p-4 sm:p-5 lg:flex-row lg:items-center">
          <SearchInput
            label="Search employees"
            placeholder="Search employees"
            value={search}
            onChange={(value) => url.set({ search: value })}
            className="lg:max-w-sm lg:flex-1"
          />
          <div className="grid grid-cols-2 gap-3 lg:flex">
            <Select
              aria-label="Filter by department"
              placeholder="All departments"
              options={(departments.data ?? []).map((d) => ({ value: d.id, label: d.name }))}
              value={departmentId}
              onChange={(event) => url.set({ departmentId: event.target.value })}
              className="lg:w-48"
            />
            <Select
              aria-label="Filter by status"
              placeholder="All statuses"
              options={statusOptions}
              value={status}
              onChange={(event) => url.set({ status: event.target.value })}
              className="lg:w-40"
            />
          </div>
          {filtered && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => url.clear(FILTER_KEYS)}
              leftIcon={<FilterXIcon size={15} />}
              className="self-start lg:ml-auto lg:self-center"
            >
              Clear filters
            </Button>
          )}
        </div>

        <DataTable
          caption="Employees"
          columns={columns}
          rows={employees.data?.data}
          rowKey={(row) => row.id}
          renderMobileItem={(row) => (
            <div className="flex items-start gap-3 px-4 py-3">
              <Link
                to={`/admin/employees/${row.id}/edit`}
                className="flex min-w-0 flex-1 items-start gap-3 rounded-lg py-1 focus-visible:-outline-offset-2"
              >
                <Avatar name={row.fullName} muted={row.status === 'INACTIVE'} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium text-slate-900">{row.fullName}</span>
                  <span className="block truncate text-[13px] text-slate-500">{row.email}</span>
                  <span className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                    <StatusBadge status={row.status} size="sm" />
                    <span className="font-mono">{row.employeeNumber}</span>
                    <span className="truncate">{row.department.name}</span>
                  </span>
                </span>
              </Link>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setStatusTarget(row)}
                aria-label={`${row.status === 'ACTIVE' ? 'Deactivate' : 'Reactivate'} ${row.fullName}`}
                className={
                  row.status === 'ACTIVE'
                    ? 'hover:bg-rose-50 hover:text-rose-700'
                    : 'hover:bg-emerald-50 hover:text-emerald-700'
                }
              >
                <PowerIcon size={16} />
              </Button>
            </div>
          )}
          isLoading={employees.isPending}
          isError={employees.isError}
          error={employees.error}
          onRetry={employees.refetch}
          sort={sort}
          onSortChange={(next) => url.set({ sort: next === 'fullName:asc' ? null : next })}
          sortOptions={SORT_OPTIONS}
          skeletonRows={PAGE_SIZE}
          rowClassName={(row) => (row.status === 'INACTIVE' ? 'text-slate-500' : undefined)}
          empty={
            filtered ? (
              <EmptyState
                icon={<FilterXIcon size={20} />}
                title="No employees match your filters"
                description="Try a different search term, or clear the filters."
                action={
                  <Button variant="secondary" size="sm" onClick={() => url.clear(FILTER_KEYS)}>
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <EmptyState
                icon={<UsersIcon size={20} />}
                title="No employees yet"
                description="Add your first employee to create their login account."
                action={
                  <ButtonLink to="/admin/employees/new" size="sm" leftIcon={<UserPlusIcon size={15} />}>
                    Add employee
                  </ButtonLink>
                }
              />
            )
          }
        />

        {employees.data && (
          <Pagination
            meta={employees.data.meta}
            noun={employees.data.meta.total === 1 ? 'employee' : 'employees'}
            onPageChange={(next) => url.set({ page: next })}
          />
        )}
      </Card>

      <EmployeeStatusDialog employee={statusTarget} onClose={() => setStatusTarget(null)} />
    </>
  )
}
