import Link from "next/link"
import { notFound } from "next/navigation"
import { getPartSet, getPartSets } from "@/lib/server-data"
import { Badge } from "@/components/ui/badge"
import { ChevronLeft } from "lucide-react"
import { ReportLinkCard } from "@/components/report/ReportLinkCard"
import { Metadata } from "next"

type Props = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const set = await getPartSet("pbgl", slug)
  if (!set) return { title: "Set Not Found" }
  return {
    title: `${set.name} | RFQ Reports`,
    description: `Parts in ${set.name}`,
  }
}

export async function generateStaticParams() {
  const sets = await getPartSets("pbgl")
  return sets.map((set) => ({ slug: set.slug }))
}

export default async function PartSetPage({ params }: Props) {
  const { slug } = await params
  const set = await getPartSet("pbgl", slug)
  if (!set) notFound()

  return (
    <div className="min-h-screen bg-muted/20 p-8 md:p-12">
      <div className="max-w-5xl mx-auto space-y-8">
        <header>
          <Link
            href="/pbgl"
            className="inline-flex items-center text-xs font-semibold text-muted-foreground hover:text-foreground mb-4 transition-colors group"
          >
            <ChevronLeft className="w-4 h-4 mr-1 group-hover:-translate-x-0.5 transition-transform" />
            All Reports
          </Link>

          <div className="flex items-center gap-2 mb-2">
            <Badge variant="outline" className="text-xs uppercase tracking-wider font-semibold border-blue-500/30 text-blue-600 bg-blue-500/5">
              PBGL
            </Badge>
          </div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">{set.name}</h1>
          <p className="text-muted-foreground">Select a part. Each one keeps its own report.</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {set.members.map((part) => (
            <ReportLinkCard
              key={part.slug}
              href={`/pbgl/${part.slug}`}
              title={part.partName}
              badges={[part.drawingNumber]}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
