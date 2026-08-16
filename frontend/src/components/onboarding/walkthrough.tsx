import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BriefcaseBusiness,
  Check,
  FileText,
  GitBranch,
  Route,
  Search,
  Sparkles,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useUIStore } from '@/stores/ui-store'

const journey = [
  { label: 'Resume', icon: FileText },
  { label: 'Search', icon: Search },
  { label: 'Matches', icon: BriefcaseBusiness },
  { label: 'Applications', icon: GitBranch },
  { label: 'Progress', icon: BarChart3 },
]

const slides = [
  {
    eyebrow: 'Welcome to JobFinder',
    title: 'One clear path through your job search.',
    body: 'JobFinder finds roles, compares them with your resume, and keeps every application organized. You only need to follow these five stops.',
    icon: Route,
  },
  {
    eyebrow: 'Stop 1 · Your resume',
    title: 'Give JobFinder something to match against.',
    body: 'Upload a PDF or DOCX. The active resume becomes the reference point for match scores and personalized suggestions.',
    icon: FileText,
    note: 'Start here so the first jobs you review already have useful match scores.',
  },
  {
    eyebrow: 'Stop 2 · Job searches',
    title: 'Describe the roles you want once.',
    body: 'Choose a job title, location, and a few preferences. JobFinder can run the search now or repeat it on a schedule.',
    icon: Search,
    note: 'You can create more than one search—for example, local product roles and remote engineering roles.',
  },
  {
    eyebrow: 'Stop 3 · Job matches',
    title: 'Review the strongest opportunities first.',
    body: 'Open a role to see why it matches, bookmark it, get resume suggestions, or mark it as skipped, saved, or applied.',
    icon: BriefcaseBusiness,
    note: 'A match score is a sorting aid, not a verdict. Your judgment always comes first.',
  },
  {
    eyebrow: 'Stop 4 · Applications',
    title: 'Keep the next step visible.',
    body: 'Applied roles move into your application board. Add interview stages, notes, and contacts so nothing goes quiet by accident.',
    icon: GitBranch,
    note: 'Update a job when something changes; the board and progress view update with it.',
  },
  {
    eyebrow: 'You’re ready',
    title: 'The Overview page will always point you forward.',
    body: 'If you forget what comes next, return to Overview. It reads your current setup and recommends one useful action.',
    icon: Sparkles,
    note: 'You can reopen this guide anytime from “How this works” in the navigation or the ? button up top.',
  },
]

export function Walkthrough() {
  const walkthroughOpen = useUIStore((s) => s.walkthroughOpen)
  const closeWalkthrough = useUIStore((s) => s.closeWalkthrough)
  const [step, setStep] = useState(0)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (!walkthroughOpen) return
    setStep(0)
    const previouslyFocused = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.setTimeout(() => closeButtonRef.current?.focus(), 0)

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeWalkthrough()
      if (event.key === 'ArrowRight') setStep((current) => Math.min(current + 1, slides.length - 1))
      if (event.key === 'ArrowLeft') setStep((current) => Math.max(current - 1, 0))
      if (event.key === 'Tab') {
        const dialog = closeButtonRef.current?.closest('[role="dialog"]')
        const focusable = Array.from(dialog?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ) || []).filter((element) => element.offsetParent !== null)
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last?.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first?.focus()
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
      previouslyFocused?.focus()
    }
  }, [walkthroughOpen, closeWalkthrough])

  if (!walkthroughOpen) return null

  const slide = slides[step]
  const SlideIcon = slide.icon
  const isLast = step === slides.length - 1

  const finish = () => {
    closeWalkthrough()
    navigate('/')
  }

  return (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950/55 p-3 backdrop-blur-sm sm:p-6" role="presentation">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="walkthrough-title"
        aria-describedby="walkthrough-description"
        className="walkthrough-enter relative max-h-[calc(100vh-24px)] w-full max-w-4xl overflow-y-auto rounded-[28px] border border-white/10 bg-card shadow-2xl sm:max-h-[calc(100vh-48px)]"
      >
        <button
          ref={closeButtonRef}
          onClick={closeWalkthrough}
          className="icon-button absolute right-4 top-4 z-10 bg-card/80"
          aria-label="Close walkthrough"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid min-h-[560px] md:grid-cols-[0.82fr_1.18fr]">
          <div className="relative hidden overflow-hidden bg-[hsl(var(--primary))] p-6 text-primary-foreground sm:p-8 md:block">
            <div className="absolute -right-24 -top-20 h-64 w-64 rounded-full border border-white/10" />
            <div className="absolute -right-12 -top-10 h-44 w-44 rounded-full border border-white/10" />
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/65">The JobFinder route</p>
            <div className="relative mt-8 space-y-2">
              {journey.map(({ label, icon: Icon }, index) => {
                const activeJourneyIndex = step === 0 ? -1 : Math.min(step - 1, journey.length - 1)
                const completed = activeJourneyIndex > index || isLast
                const active = activeJourneyIndex === index && !isLast
                return (
                  <div key={label} className="relative flex items-center gap-3 py-2">
                    {index < journey.length - 1 && <span className="absolute left-[17px] top-10 h-5 w-px bg-white/20" />}
                    <div className={cn(
                      'grid h-9 w-9 shrink-0 place-items-center rounded-full border transition-all',
                      completed && 'border-mint bg-mint text-slate-950',
                      active && 'scale-110 border-white bg-white text-primary shadow-lg',
                      !completed && !active && 'border-white/20 bg-white/5 text-white/55',
                    )}>
                      {completed ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                    </div>
                    <div>
                      <p className={cn('text-sm font-bold', !completed && !active && 'text-white/55')}>{label}</p>
                      {active && <p className="text-xs text-white/65">You are here</p>}
                    </div>
                  </div>
                )
              })}
            </div>
            <p className="absolute bottom-7 left-8 text-xs text-white/55">Use ← and → to move through the guide</p>
          </div>

          <div className="flex flex-col p-6 sm:p-10">
            <div className="flex-1 pt-8 sm:pt-5" aria-live="polite">
              <div className="mb-6 grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary">
                <SlideIcon className="h-7 w-7" />
              </div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-primary">{slide.eyebrow}</p>
              <h2 id="walkthrough-title" className="mt-3 max-w-xl text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] sm:text-4xl">
                {slide.title}
              </h2>
              <p id="walkthrough-description" className="mt-5 max-w-xl text-base leading-7 text-muted-foreground">
                {slide.body}
              </p>
              {slide.note && (
                <div className="mt-7 rounded-2xl border border-primary/15 bg-primary/[0.045] p-4">
                  <p className="text-sm font-medium leading-6">{slide.note}</p>
                </div>
              )}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3 border-t pt-5">
              <div className="mr-auto flex items-center gap-1.5" aria-label={`Step ${step + 1} of ${slides.length}`}>
                {slides.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setStep(index)}
                    className={cn('h-2 rounded-full transition-all', index === step ? 'w-7 bg-primary' : 'w-2 bg-muted-foreground/25')}
                    aria-label={`Go to walkthrough step ${index + 1}`}
                  />
                ))}
              </div>
              {step > 0 && (
                <button onClick={() => setStep((current) => current - 1)} className="secondary-button">
                  <ArrowLeft className="h-4 w-4" /> Back
                </button>
              )}
              <button
                onClick={() => isLast ? finish() : setStep((current) => current + 1)}
                className="primary-button"
              >
                {isLast ? 'Go to overview' : step === 0 ? 'Show me around' : 'Next'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
