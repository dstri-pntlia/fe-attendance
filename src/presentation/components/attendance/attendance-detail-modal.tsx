import type { ReactNode } from 'react'
import type { Attendance, AttendancePhotoType } from '@/data/models/attendance.model'
import { APP_TIMEZONE_LABEL, formatDate, formatTime } from '@/common/lib/datetime'
import { AuthenticatedImage } from '@/presentation/components/attendance/authenticated-image'
import { Avatar } from '@/presentation/components/ui/avatar'
import { LockIcon } from '@/presentation/components/ui/icons'
import { Modal } from '@/presentation/components/ui/modal'
import { StatusBadge } from '@/presentation/components/ui/status-badge'

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <dt className="text-[13px] text-slate-500">{label}</dt>
      <dd className="text-right text-sm font-medium text-slate-800">{children}</dd>
    </div>
  )
}

function ProofPhoto({
  label,
  path,
  type,
  workDate,
}: {
  label: string
  path: string
  type: AttendancePhotoType
  workDate: string
}) {
  return (
    <figure>
      <figcaption className="mb-1.5 text-[13px] font-medium text-slate-600">{label}</figcaption>
      <AuthenticatedImage
        path={path}
        type={type}
        alt={`${label} photo submitted on ${formatDate(workDate)}`}
        className="aspect-[4/3] rounded-xl ring-1 ring-line"
      />
    </figure>
  )
}

export function AttendanceDetailModal({
  attendance,
  onClose,
}: {
  attendance: Attendance | null
  onClose: () => void
}) {
  return (
    <Modal
      open={attendance !== null}
      onClose={onClose}
      size="lg"
      title={attendance ? `Attendance · ${formatDate(attendance.workDate)}` : ''}
      description={attendance?.employee ? undefined : 'Your submitted proof photo and details.'}
    >
      {attendance && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
          <div className="space-y-3">
            <ProofPhoto
              label="Check-in"
              path={attendance.photoUrl}
              type="checkin"
              workDate={attendance.workDate}
            />
            {attendance.checkOutAt && (
              <ProofPhoto
                label="Check-out"
                path={attendance.photoUrl}
                type="checkout"
                workDate={attendance.workDate}
              />
            )}
          </div>
          <div className="flex flex-col">
            {attendance.employee && (
              <div className="mb-3 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                <Avatar name={attendance.employee.fullName} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">{attendance.employee.fullName}</p>
                  <p className="truncate text-xs text-slate-500">
                    {attendance.employee.employeeNumber} · {attendance.employee.department.name}
                  </p>
                </div>
              </div>
            )}
            <dl className="divide-y divide-line">
              <Detail label="Work date">{formatDate(attendance.workDate)}</Detail>
              <Detail label="Check-in">
                <span className="tabular-nums">
                  {formatTime(attendance.checkInAt)} {APP_TIMEZONE_LABEL}
                </span>
              </Detail>
              <Detail label="Check-out">
                {attendance.checkOutAt ? (
                  <span className="tabular-nums">
                    {formatTime(attendance.checkOutAt)} {APP_TIMEZONE_LABEL}
                  </span>
                ) : (
                  <span className="text-slate-400">Not checked out</span>
                )}
              </Detail>
              <Detail label="Status">
                <StatusBadge status={attendance.status} />
              </Detail>
            </dl>
            <div className="mt-3">
              <p className="text-[13px] text-slate-500">Note</p>
              <p className="mt-1 text-sm whitespace-pre-line text-slate-800">
                {attendance.notes ?? <span className="text-slate-400">No note added</span>}
              </p>
            </div>
            <p className="mt-auto flex items-center gap-1.5 pt-5 text-xs text-slate-400">
              <LockIcon size={13} />
              Recorded by the server. Attendance records can’t be changed.
            </p>
          </div>
        </div>
      )}
    </Modal>
  )
}
