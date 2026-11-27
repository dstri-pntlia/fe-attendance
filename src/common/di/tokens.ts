export const TOKENS = {
  AuthDataSource: 'IAuthDataSource',
  AuthRepository: 'IAuthRepository',
  DepartmentDataSource: 'IDepartmentDataSource',
  DepartmentRepository: 'IDepartmentRepository',
  EmployeeDataSource: 'IEmployeeDataSource',
  EmployeeRepository: 'IEmployeeRepository',
  AttendanceDataSource: 'IAttendanceDataSource',
  AttendanceRepository: 'IAttendanceRepository',
} as const

export type Token = (typeof TOKENS)[keyof typeof TOKENS]
