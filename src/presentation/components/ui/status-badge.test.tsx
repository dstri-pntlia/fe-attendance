import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { StatusBadge } from '@/presentation/components/ui/status-badge'

describe('StatusBadge', () => {
  it.each([
    ['ON_TIME', 'On time'],
    ['LATE', 'Late'],
    ['ACTIVE', 'Active'],
    ['INACTIVE', 'Inactive'],
    ['NOT_CHECKED_IN', 'Not checked in'],
  ] as const)('shows a text label for %s, not colour alone', (status, label) => {
    render(<StatusBadge status={status} />)
    expect(screen.getByText(label)).toBeInTheDocument()
  })
})
