import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { AppException } from '@/core/handler/exception'
import { DataTable, type Column } from '@/presentation/components/ui/data-table'

interface Row {
  id: string
  name: string
}

const columns: Column<Row>[] = [{ id: 'name', header: 'Name', sortField: 'name', cell: (row) => row.name }]

function renderTable(props: Partial<Parameters<typeof DataTable<Row>>[0]> = {}) {
  return render(
    <DataTable<Row>
      caption="People"
      columns={columns}
      rows={[{ id: '1', name: 'Budi' }]}
      rowKey={(row) => row.id}
      renderMobileItem={(row) => <span>{row.name}</span>}
      empty={<p>Nothing here</p>}
      {...props}
    />,
  )
}

describe('DataTable', () => {
  it('renders rows in both the table and the phone list', () => {
    renderTable()
    expect(screen.getByRole('table', { name: 'People' })).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'People' })).toBeInTheDocument()
    expect(screen.getAllByText('Budi')).toHaveLength(2)
  })

  it('offers a sort control on phones, where sortable headers are hidden', async () => {
    const onSortChange = vi.fn()
    renderTable({
      sort: 'name:asc',
      onSortChange,
      sortOptions: [
        { value: 'name:asc', label: 'Name (A–Z)' },
        { value: 'name:desc', label: 'Name (Z–A)' },
      ],
    })
    const select = screen.getByLabelText('Sort')
    expect(select).toHaveValue('name:asc')
    await userEvent.selectOptions(select, 'name:desc')
    expect(onSortChange).toHaveBeenCalledWith('name:desc')
  })

  it('announces loading with a skeleton', () => {
    renderTable({ rows: undefined, isLoading: true })
    expect(screen.getByRole('status')).toHaveTextContent('Loading people')
  })

  it('shows the empty state when there are no rows', () => {
    renderTable({ rows: [] })
    expect(screen.getByText('Nothing here')).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('shows an error with retry', async () => {
    const onRetry = vi.fn()
    renderTable({
      isError: true,
      error: new AppException({ status: 0, code: 'NETWORK_ERROR', message: 'offline' }),
      onRetry,
    })
    expect(screen.getByRole('alert')).toHaveTextContent('Cannot reach the server')
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onRetry).toHaveBeenCalledOnce()
  })

  it('toggles sort direction on sortable headers', async () => {
    const onSortChange = vi.fn()
    renderTable({ sort: 'name:asc', onSortChange })
    expect(screen.getByRole('columnheader', { name: /name/i })).toHaveAttribute('aria-sort', 'ascending')
    await userEvent.click(screen.getByRole('button', { name: /name/i }))
    expect(onSortChange).toHaveBeenCalledWith('name:desc')
  })
})
