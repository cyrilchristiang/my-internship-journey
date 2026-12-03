'use client'

import type { WeeklyReport } from '@/lib/portfolio'
import { Modal } from './modal'

export function WeekDialog({
  report,
  onClose,
}: {
  report: WeeklyReport | null
  onClose: () => void
}) {
  return (
    <Modal
      open={!!report}
      onClose={onClose}
      title={report ? `Week ${report.week_number}: ${report.title ?? ''}` : 'Weekly report'}
    >
      {report && (
        <div className="flex flex-col gap-6 leading-relaxed">
          {report.date_range && (
            <p className="w-fit rounded-full border bg-background px-3 py-1 text-sm">
              {report.date_range}
            </p>
          )}
          {report.summary && <p>{report.summary}</p>}
          <Block title="Photo highlights">
            {report.photos.length > 0 ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
                {report.photos.map((ph) => (
                  <figure key={ph.id} className="overflow-hidden rounded-xl border bg-card">
                    {ph.url && (
                      <img
                        src={ph.url}
                        alt={ph.caption || `Week ${report.week_number} photo`}
                        className="h-48 w-full object-cover"
                        width={1000}
                        height={750}
                        loading="lazy"
                        decoding="async"
                      />
                    )}
                    {ph.caption && (
                      <figcaption className="px-3 py-2 text-sm text-muted-foreground">
                        {ph.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">No photos yet.</p>
            )}
          </Block>
        </div>
      )}
    </Modal>
  )
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="mb-2 text-lg font-semibold">{title}</h3>
      {children}
    </section>
  )
}
