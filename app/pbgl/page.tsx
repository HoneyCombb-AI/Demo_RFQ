import * as React from "react"
import Link from "next/link"
import { getPartsList, getPartSets, groupCatalog } from "@/lib/server-data"
import { Badge } from "@/components/ui/badge"
import { ChevronLeft } from "lucide-react"
import { ReportLinkCard } from "@/components/report/ReportLinkCard"

export const metadata = {
  title: "PBGL Reports | RFQ Viewer",
}

export default async function PbglReportsListPage() {
  const [parts, sets] = await Promise.all([getPartsList("pbgl"), getPartSets("pbgl")])
  const entries = groupCatalog(parts, sets)

  return (
    <div className="min-h-screen bg-muted/20 p-8 md:p-12">
      <div className="max-w-5xl mx-auto space-y-8">
        <header>
          <Link
            href="/"
            className="inline-flex items-center text-xs font-semibold text-muted-foreground hover:text-foreground mb-4 transition-colors group"
          >
            <ChevronLeft className="w-4 h-4 mr-1 group-hover:-translate-x-0.5 transition-transform" />
            Back to Organizations
          </Link>

          <div className="flex items-center gap-2 mb-2">
            <Badge variant="outline" className="text-xs uppercase tracking-wider font-semibold border-blue-500/30 text-blue-600 bg-blue-500/5">
              PBGL
            </Badge>
          </div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">RFQ Analysis Reports</h1>
          <p className="text-muted-foreground">Select a part to view its detailed manufacturing analysis report.</p>
        </header>

        {entries.length === 0 ? (
          <div className="p-12 text-center bg-card rounded-lg border border-dashed">
            <p className="text-muted-foreground">No reports found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {entries.map((entry) =>
              entry.kind === "set" ? (
                <ReportLinkCard
                  key={`set-${entry.set.slug}`}
                  href={`/pbgl/set/${entry.set.slug}`}
                  title={entry.set.name}
                  badges={entry.set.members.map((member) => member.drawingNumber)}
                  action="View Set"
                />
              ) : (
                <ReportLinkCard
                  key={entry.part.slug}
                  href={`/pbgl/${entry.part.slug}`}
                  title={entry.part.partName}
                  badges={[entry.part.drawingNumber]}
                />
              ),
            )}
          </div>
        )}
      </div>
    </div>
  )
}
