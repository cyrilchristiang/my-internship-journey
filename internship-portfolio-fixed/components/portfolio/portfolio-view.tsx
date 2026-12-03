'use client'

import { useState } from 'react'
import useSWR from 'swr'
import type { User } from '@supabase/supabase-js'
import { loadPortfolio, type WeeklyReport } from '@/lib/portfolio'
import { ADMIN_EMAIL, getSupabase } from '@/lib/supabase'
import { outlineButton, primaryButton } from './fields'
import { About, Gallery, Hero, Reports, Timeline } from './sections'
import { WeekDialog } from './week-dialog'
import { ManageDialog } from './manage-dialog'
import { ReportEditor } from './report-editor'

const NAV = [
  ['#home', 'Home'],
  ['#about', 'About'],
  ['#reports', 'Reports'],
  ['#gallery', 'Gallery'],
]

export function PortfolioView({ user }: { user: User | null }) {
  const isAdmin = user?.email?.toLowerCase() === ADMIN_EMAIL
  const { data, error, isLoading, mutate } = useSWR(
    ['portfolio', user?.id ?? 'public'],
    loadPortfolio,
  )
  const [viewing, setViewing] = useState<WeeklyReport | null>(null)
  const [manageOpen, setManageOpen] = useState(false)
  const [editor, setEditor] = useState<{ open: boolean; report: WeeklyReport | null }>({
    open: false,
    report: null,
  })

  function openEditor(report: WeeklyReport | null) {
    setManageOpen(false)
    setEditor({ open: true, report })
  }

  return (
    <>
      <nav className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b bg-background/90 px-[5%] py-3 backdrop-blur-md">
        <a href="#home" className="text-sm font-extrabold tracking-wider">
          MY INTERNSHIP JOURNEY
        </a>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {NAV.map(([href, label]) => (
              <li key={href}>
                <a href={href} className="hover:underline underline-offset-4">
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex gap-2">
            {isAdmin && data && (
              <button type="button" onClick={() => setManageOpen(true)} className={outlineButton}>
                Manage
              </button>
            )}
            {user && (
              <button
                type="button"
                onClick={() => getSupabase().auth.signOut()}
                className={primaryButton}
              >
                Sign out
              </button>
            )}
          </div>
        </div>
      </nav>

      <main>
        {isLoading && (
          <p role="status" className="px-5 py-24 text-center text-muted-foreground">
            Loading portfolio…
          </p>
        )}
        {error && (
          <div role="alert" className="mx-auto max-w-xl px-5 py-24 text-center">
            <p className="font-semibold">Could not load portfolio</p>
            <p className="mt-1 text-sm text-muted-foreground">{error.message}</p>
            <button type="button" onClick={() => mutate()} className={`${outlineButton} mt-4`}>
              Try again
            </button>
          </div>
        )}
        {data && (
          <>
            <Hero data={data} />
            <About data={data} />
            <Reports reports={data.reports} onView={setViewing} />
            <Timeline reports={data.reports} />
            <Gallery reports={data.reports} />
          </>
        )}
      </main>

      <footer className="px-5 py-8 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} My Internship Journey · A personal learning portfolio
        {!user && (
          <>
            {' · '}
            <a href="/admin" className="underline-offset-4 hover:underline">
              Admin
            </a>
          </>
        )}
      </footer>

      <WeekDialog report={viewing} onClose={() => setViewing(null)} />

      {isAdmin && user && data && (
        <>
          <ManageDialog
            open={manageOpen}
            data={data}
            userId={user.id}
            onClose={() => setManageOpen(false)}
            onChanged={() => mutate()}
            onAddReport={() => openEditor(null)}
            onEditReport={openEditor}
          />
          <ReportEditor
            open={editor.open}
            report={editor.report}
            nextWeek={data.reports.length + 1}
            userId={user.id}
            onClose={() => {
              setEditor({ open: false, report: null })
              setManageOpen(true)
            }}
            onSaved={() => mutate()}
          />
        </>
      )}
    </>
  )
}
