export interface DepartmentFormValues {
  code: string
  name: string
}

export type DepartmentFormErrors = Partial<Record<keyof DepartmentFormValues, string>>

// Mirrors the backend DTO rules so most mistakes never reach the server.
export function validateDepartmentForm(values: DepartmentFormValues): DepartmentFormErrors {
  const errors: DepartmentFormErrors = {}
  if (!/^[A-Z0-9-]{2,20}$/.test(values.code.trim().toUpperCase())) {
    errors.code = 'Use 2–20 letters, digits or dashes.'
  }
  const name = values.name.trim()
  if (name.length < 2 || name.length > 100) errors.name = 'Enter a name of 2–100 characters.'
  return errors
}
