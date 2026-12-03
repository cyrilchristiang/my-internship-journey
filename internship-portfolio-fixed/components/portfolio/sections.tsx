import { ArrowDown, ArrowRight } from 'lucide-react'
import type { PortfolioData, WeeklyReport } from '@/lib/portfolio'
import { primaryButton } from './fields'

function Eyebrow({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`text-xs font-bold uppercase tracking-[0.15em] text-eyebrow ${className}`}>
      {children}
    </p>
  )
}

function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="mb-6">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="mt-1 font-serif text-4xl tracking-tight md:text-5xl">{title}</h2>
    </div>
  )
}

export function Hero({ data }: { data: PortfolioData }) {
  const { profile } = data
  const chips = [profile.name, profile.course, profile.office].filter(Boolean)
  return (
    <header id="home" className="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-12 pb-10 md:grid-cols-2 md:pt-16">
      <div>
        <Eyebrow>A digital journal · Internship portfolio</Eyebrow>
        <h1 className="my-4 font-serif text-6xl leading-[0.95] tracking-tight text-balance md:text-7xl lg:text-8xl">
          My Internship <em className="text-[#284d77]">Journey.</em>
        </h1>
        <p className="max-w-prose text-muted-foreground leading-relaxed">
          A collection of experiences, learnings, and memories — documenting each step, challenge,
          and milestone along the way.
        </p>
        {chips.length > 0 && (
          <ul className="my-5 flex flex-wrap gap-2">
            {chips.map((c) => (
              <li key={c} className="rounded-full border bg-card px-3 py-1 text-sm">
                {c}
              </li>
            ))}
          </ul>
        )}
        <a href="#reports" className={`${primaryButton} mt-2`}>
          Explore my journey
          <ArrowDown className="size-4" aria-hidden="true" />
        </a>
      </div>
      <div className="relative h-64 overflow-hidden rounded-3xl bg-gradient-to-br from-[#c9d9e6] to-[#7f9db9] md:h-96">
        {data.heroUrl && (
          <img
            src={data.heroUrl}
            alt="Featured internship photo"
            className="size-full object-cover"
            width={1440}
            height={960}
            fetchPriority="high"
            decoding="async"
          />
        )}
      </div>
    </header>
  )
}

export function About({ data }: { data: PortfolioData }) {
  const { profile } = data
  const facts = [
    ['Course', profile.course],
    ['School', profile.school],
    ['Office', profile.office],
    ['Duration', profile.duration],
  ] as const
  return (
    <section id="about" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-12">
      <SectionHeading eyebrow="The person behind the journal" title="About Me" />
      <div className="flex flex-col gap-6 rounded-2xl border bg-card p-6 md:flex-row md:p-8">
        {data.profileUrl && (
          <img
            src={data.profileUrl}
            alt={profile.name ? `Portrait of ${profile.name}` : 'Profile photo'}
            className="size-32 shrink-0 rounded-2xl object-cover"
            width={400}
            height={400}
            loading="lazy"
            decoding="async"
          />
        )}
        <div className="flex-1">
          <h3 className="text-2xl font-semibold">{profile.name}</h3>
          {profile.about && (
            <p className="mt-2 leading-relaxed text-muted-foreground">{profile.about}</p>
          )}
          <dl className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {facts.map(([label, value]) => (
              <div key={label} className="rounded-xl bg-background p-3">
                <dt className="text-xs font-bold uppercase tracking-wider text-eyebrow">{label}</dt>
                <dd className="mt-1 text-sm">{value || '—'}</dd>
              </div>
            ))}
          </dl>
          {profile.objectives && (
            <p className="mt-5 leading-relaxed">
              <span className="font-semibold">Objectives: </span>
              {profile.objectives}
            </p>
          )}
        </div>
      </div>
    </section>
  )
}

export function Reports({
  reports,
  onView,
}: {
  reports: WeeklyReport[]
  onView: (r: WeeklyReport) => void
}) {
  return (
    <section id="reports" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-12">
      <SectionHeading eyebrow="A week at a time" title="Weekly Reports" />
      {reports.length === 0 ? (
        <p className="text-muted-foreground">No weekly reports have been published yet.</p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {reports.map((w) => (
            <article
              key={w.id}
              className="flex flex-col overflow-hidden rounded-2xl border bg-card shadow-[0_8px_25px_#14283c08]"
            >
              <div className="h-48 bg-gradient-to-br from-[#c9d9e6] to-[#7f9db9]">
                {w.coverUrl && (
                  <img
                    src={w.coverUrl}
                    alt={`Week ${w.week_number} cover`}
                    className="size-full object-cover"
                    width={800}
                    height={600}
                    loading="lazy"
                    decoding="async"
                  />
                )}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <Eyebrow>
                  Week {w.week_number}
                  {w.date_range ? ` · ${w.date_range}` : ''}
                </Eyebrow>
                <h3 className="mt-1 text-lg font-semibold">{w.title || 'Weekly highlights'}</h3>
                <p className="mt-2 mb-4 line-clamp-3 text-sm text-muted-foreground">{w.summary}</p>
                <button
                  type="button"
                  onClick={() => onView(w)}
                  className={`${primaryButton} mt-auto w-fit`}
                >
                  View report
                  <ArrowRight className="size-4" aria-hidden="true" />
                  <span className="sr-only">for week {w.week_number}</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export function Timeline({ reports }: { reports: WeeklyReport[] }) {
  if (reports.length === 0) return null
  return (
    <section className="mx-auto max-w-6xl px-5 py-12">
      <SectionHeading eyebrow="Progress at a glance" title="My Timeline" />
      <ol className="flex gap-3 overflow-x-auto pb-2">
        {reports.map((w) => (
          <li key={w.id} className="min-w-44 rounded-xl border bg-card p-4">
            <p className="font-semibold">Week {w.week_number}</p>
            <p className="text-sm">{w.title}</p>
            <p className="text-xs text-muted-foreground">{w.date_range}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

export function Gallery({ reports }: { reports: WeeklyReport[] }) {
  const photos = reports.flatMap((w) => w.photos.map((p) => ({ ...p, week: w.week_number })))
  return (
    <section id="gallery" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-12">
      <SectionHeading eyebrow="Snapshots and moments" title="Photo Gallery" />
      {photos.length === 0 ? (
        <p className="text-muted-foreground">No photos have been added yet.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((ph) => (
            <figure key={ph.id} className="overflow-hidden rounded-2xl border bg-card">
              {ph.url && (
                <img
                  src={ph.url}
                  alt={ph.caption || `Week ${ph.week} photo`}
                  className="h-56 w-full object-cover"
                  width={1000}
                  height={750}
                  loading="lazy"
                  decoding="async"
                />
              )}
              <figcaption className="px-4 py-3 text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">Week {ph.week}</span>
                {ph.caption ? ` · ${ph.caption}` : ''}
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </section>
  )
}

export function Reflection({ text }: { text: string | null }) {
  return (
    <section id="reflections" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-12">
      <div className="rounded-3xl bg-primary p-8 text-primary-foreground md:p-12">
        <Eyebrow className="text-[#a9c6e3]">Looking back, moving forward</Eyebrow>
        <h2 className="mt-1 mb-4 font-serif text-4xl tracking-tight md:text-5xl">
          Final Reflection
        </h2>
        <p className="max-w-3xl leading-relaxed text-[#d3dfec]">
          {text || 'The final reflection will appear here once it has been written.'}
        </p>
      </div>
    </section>
  )
}
