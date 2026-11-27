import { ButtonLink } from '@/presentation/components/ui/button'
import { ArrowLeftIcon, LogoMark } from '@/presentation/components/ui/icons'

export default function NotFoundPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-canvas px-6 text-center">
      <LogoMark size={40} />
      <p className="mt-8 text-sm font-semibold text-brand-700 tabular-nums">404</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">Page not found</h1>
      <p className="mt-2 max-w-sm text-[15px] text-slate-500">
        The page you’re looking for doesn’t exist, or you don’t have access to it.
      </p>
      <ButtonLink to="/" variant="secondary" className="mt-8" leftIcon={<ArrowLeftIcon size={16} />}>
        Back to home
      </ButtonLink>
    </main>
  )
}
