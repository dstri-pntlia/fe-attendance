import { Outlet } from 'react-router'
import {
  CameraIcon,
  CheckCircleIcon,
  ClockIcon,
  LockIcon,
  LogoMark,
  ShieldCheckIcon,
} from '@/presentation/components/ui/icons'

const highlights = [
  { icon: ClockIcon, text: 'Check-in time is recorded by the server, in WIB.' },
  { icon: CameraIcon, text: 'A photo is attached as proof of each WFH day.' },
  { icon: LockIcon, text: 'Submitted records are read-only, for everyone.' },
]

function PreviewCard() {
  return (
    <div aria-hidden="true" className="w-full max-w-sm rounded-2xl bg-white/[0.04] p-2 ring-1 ring-white/10 backdrop-blur">
      <div className="rounded-xl bg-white p-5 shadow-overlay">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium text-slate-500">Today’s attendance</p>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-2xs font-medium text-emerald-800 ring-1 ring-emerald-600/20 ring-inset">
            <CheckCircleIcon size={12} strokeWidth={2} /> On time
          </span>
        </div>
        <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">08:42</p>
        <p className="text-xs text-slate-500">Checked in · WIB</p>
        <div className="mt-4 flex gap-1.5">
          {['M', 'T', 'W', 'T', 'F'].map((day, index) => (
            <div key={index} className="flex flex-1 flex-col items-center gap-1.5">
              <span
                className={`h-8 w-full rounded-md ${index === 2 ? 'bg-amber-200' : index === 4 ? 'bg-brand-500' : 'bg-brand-200'}`}
              />
              <span className="text-2xs text-slate-400">{day}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function AuthLayout() {
  return (
    <div className="grid min-h-dvh grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <aside className="relative hidden overflow-hidden bg-ink-950 lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:radial-gradient(rgb(255_255_255/0.09)_1px,transparent_1px)] [background-size:22px_22px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 -bottom-40 size-[520px] rounded-full bg-brand-500/15 blur-3xl"
        />
        <div className="relative flex items-center gap-3">
          <LogoMark size={36} />
          <span className="text-lg font-semibold tracking-tight text-white">WorkTrack</span>
        </div>

        <div className="relative space-y-10">
          <div className="max-w-md">
            <h2 className="text-[34px] leading-tight font-semibold tracking-tight text-white">
              Remote attendance your team can trust.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-slate-400">
              Employees check in from home in seconds. HR sees who’s working, when they started, and the proof
              behind every record.
            </p>
          </div>
          <PreviewCard />
        </div>

        <ul className="relative space-y-3">
          {highlights.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 text-sm text-slate-300">
              <span className="flex size-7 items-center justify-center rounded-lg bg-white/5 text-brand-300 ring-1 ring-white/10">
                <Icon size={15} />
              </span>
              {text}
            </li>
          ))}
        </ul>
      </aside>

      <main className="flex flex-col bg-surface">
        <div className="flex items-center gap-2.5 px-6 pt-6 lg:hidden">
          <LogoMark size={30} />
          <span className="text-base font-semibold tracking-tight">WorkTrack</span>
        </div>
        <div className="flex flex-1 items-center justify-center px-6 py-12 sm:px-10">
          <div className="w-full max-w-sm">
            <Outlet />
          </div>
        </div>
        <p className="flex items-center justify-center gap-1.5 px-6 pb-6 text-xs text-slate-400">
          <ShieldCheckIcon size={14} />
          Accounts are created by HR. There is no self sign-up.
        </p>
      </main>
    </div>
  )
}
