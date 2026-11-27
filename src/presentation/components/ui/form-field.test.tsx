import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { FormField } from '@/presentation/components/ui/form-field'
import { Input } from '@/presentation/components/ui/input'

describe('FormField', () => {
  it('labels the control and describes it with the hint', () => {
    render(
      <FormField label="Email" hint="Used to sign in.">
        <Input />
      </FormField>,
    )
    const input = screen.getByLabelText('Email')
    expect(input).toHaveAccessibleDescription('Used to sign in.')
    expect(input).not.toHaveAttribute('aria-invalid')
  })

  it('replaces the hint with the error and marks the control invalid', () => {
    render(
      <FormField label="Email" hint="Used to sign in." error="Email is already in use.">
        <Input />
      </FormField>,
    )
    const input = screen.getByLabelText('Email')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Email is already in use.')
    expect(screen.queryByText('Used to sign in.')).not.toBeInTheDocument()
  })
})
