import { Link } from 'react-router-dom'
import { ArrowRight, ClipboardList, Activity, CheckCircle2, Zap, ShieldCheck, LineChart } from 'lucide-react'
import { Button } from '@/components/ui/Button'

const workflow = [
  {
    step: '01',
    title: 'Report',
    icon: ClipboardList,
    description: 'Submit a facility issue in under a minute — category, location, priority, and a photo if you have one.',
  },
  {
    step: '02',
    title: 'Track',
    icon: Activity,
    description: 'Follow every status change and admin note on a live timeline, from submission to close-out.',
  },
  {
    step: '03',
    title: 'Resolve',
    icon: CheckCircle2,
    description: 'Facilities teams triage, act, and mark issues resolved — with a full record kept for every report.',
  },
]

const features = [
  {
    icon: Zap,
    title: 'Built for speed',
    description: 'A reporting flow short enough that people actually use it — three fields and a photo, submitted from any device.',
  },
  {
    icon: ShieldCheck,
    title: 'Role-based control',
    description: 'Residents and staff report and track. Administrators triage, prioritize, and manage the full queue.',
  },
  {
    icon: LineChart,
    title: 'Real visibility',
    description: 'Live counts of open, in-progress, and resolved issues — no spreadsheets, no lost email threads.',
  },
]

export function Landing() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="mx-auto grid max-w-[1600px] grid-cols-1 lg:grid-cols-12">
          <div className="flex flex-col justify-center px-4 py-20 sm:px-8 sm:py-28 lg:col-span-7 lg:py-36">
            <p className="mb-6 text-xs font-semibold uppercase tracking-[0.3em] text-paper/50">
              Facilities Management Platform
            </p>
            <h1 className="font-display text-[15vw] leading-[0.85] tracking-tightest sm:text-7xl md:text-8xl lg:text-8xl xl:text-9xl">
              Report.
              <br />
              Track.
              <br />
              Resolve.
            </h1>
            <p className="mt-8 max-w-md text-base text-paper/60 sm:text-lg">
              FixIt is the single place to log a broken outlet, a leaking pipe, or a failed AC unit —
              and watch it get fixed. Built for universities, offices, hospitals, and residential
              communities.
            </p>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Button as={Link} to="/issues/new" size="lg">
                Report an Issue
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button as={Link} to="/login" variant="secondary" size="lg">
                Sign In
              </Button>
            </div>
          </div>

          <div className="relative min-h-[320px] lg:col-span-5 lg:min-h-0">
            <div className="grid h-full grid-cols-2 gap-px bg-line">
              <img
                src="https://picsum.photos/seed/fixit-hero-1/800/1200"
                alt="Facilities maintenance in progress"
                className="h-full w-full object-cover"
              />
              <div className="flex flex-col gap-px">
                <img
                  src="https://picsum.photos/seed/fixit-hero-2/800/600"
                  alt="Reported electrical fault"
                  className="h-1/2 w-full object-cover"
                />
                <img
                  src="https://picsum.photos/seed/fixit-hero-3/800/600"
                  alt="Maintenance technician resolving an issue"
                  className="h-1/2 w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Workflow */}
      <section className="border-b border-line">
        <div className="mx-auto max-w-[1600px] px-4 py-20 sm:px-8 sm:py-28">
          <h2 className="font-display text-4xl sm:text-5xl">How It Works</h2>
          <div className="mt-14 grid grid-cols-1 gap-px bg-line md:grid-cols-3">
            {workflow.map(({ step, title, icon: Icon, description }) => (
              <div key={step} className="bg-ink p-8 sm:p-10">
                <div className="flex items-center justify-between">
                  <span className="font-display text-lg text-paper/30">{step}</span>
                  <Icon className="h-6 w-6 text-paper/60" strokeWidth={1.5} />
                </div>
                <h3 className="mt-8 font-display text-3xl">{title}</h3>
                <p className="mt-3 text-sm text-paper/60">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-b border-line">
        <div className="mx-auto max-w-[1600px] px-4 py-20 sm:px-8 sm:py-28">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 className="font-display text-4xl sm:text-5xl">
                Made for the people who keep buildings running.
              </h2>
            </div>
            <div className="lg:col-span-8">
              <div className="grid grid-cols-1 gap-10 sm:grid-cols-3">
                {features.map(({ icon: Icon, title, description }) => (
                  <div key={title}>
                    <Icon className="h-6 w-6 text-paper/70" strokeWidth={1.5} />
                    <h3 className="mt-5 text-sm font-semibold uppercase tracking-widest">{title}</h3>
                    <p className="mt-3 text-sm text-paper/60">{description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative overflow-hidden">
        <img
          src="https://picsum.photos/seed/fixit-cta/1800/900"
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div className="relative mx-auto max-w-[1600px] px-4 py-24 text-center sm:px-8 sm:py-32">
          <h2 className="font-display text-5xl sm:text-7xl">Something Broken?</h2>
          <p className="mx-auto mt-5 max-w-md text-paper/60">
            Get it in front of the people who can fix it — in under a minute.
          </p>
          <div className="mt-10">
            <Button as={Link} to="/issues/new" size="lg">
              Report an Issue
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
