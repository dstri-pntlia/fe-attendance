import { container } from 'tsyringe'
import { TOKENS } from '@/common/di/tokens'
import { AuthDataSource } from '@/data/data-sources/auth/auth.data-source'
import { AttendanceDataSource } from '@/data/data-sources/attendance/attendance.data-source'
import { DepartmentDataSource } from '@/data/data-sources/department/department.data-source'
import { EmployeeDataSource } from '@/data/data-sources/employee/employee.data-source'
import { WorkScheduleDataSource } from '@/data/data-sources/work-schedule/work-schedule.data-source'
import { AuthRepository } from '@/data/repositories/auth/auth.repository-impl'
import { AttendanceRepository } from '@/data/repositories/attendance/attendance.repository-impl'
import { DepartmentRepository } from '@/data/repositories/department/department.repository-impl'
import { EmployeeRepository } from '@/data/repositories/employee/employee.repository-impl'
import { WorkScheduleRepository } from '@/data/repositories/work-schedule/work-schedule.repository-impl'

let registered = false

export function registerDependencies(): void {
  if (registered) return
  registered = true

  container.register(TOKENS.AuthDataSource, { useClass: AuthDataSource })
  container.register(TOKENS.AuthRepository, { useClass: AuthRepository })
  container.register(TOKENS.DepartmentDataSource, { useClass: DepartmentDataSource })
  container.register(TOKENS.DepartmentRepository, { useClass: DepartmentRepository })
  container.register(TOKENS.EmployeeDataSource, { useClass: EmployeeDataSource })
  container.register(TOKENS.EmployeeRepository, { useClass: EmployeeRepository })
  container.register(TOKENS.AttendanceDataSource, { useClass: AttendanceDataSource })
  container.register(TOKENS.AttendanceRepository, { useClass: AttendanceRepository })
  container.register(TOKENS.WorkScheduleDataSource, { useClass: WorkScheduleDataSource })
  container.register(TOKENS.WorkScheduleRepository, { useClass: WorkScheduleRepository })
}

registerDependencies()

export { container }
