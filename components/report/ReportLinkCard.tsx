import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { FileText, ArrowRight } from "lucide-react"

export function ReportLinkCard({
  href,
  title,
  badges,
  action = "View Report",
}: {
  href: string
  title: string
  badges: string[]
  action?: string
}) {
  return (
    <Link href={href} className="block group">
      <Card className="h-full transition-all hover:shadow-md hover:border-primary/50 group-hover:-translate-y-1 duration-200">
        <CardHeader className="pb-3">
          <div className="flex justify-between items-start mb-2 gap-2">
            <div className="bg-primary/10 p-2 rounded-md shrink-0">
              <FileText className="w-5 h-5 text-primary" />
            </div>
            <div className="flex flex-wrap justify-end gap-1">
              {badges.map((badge) => (
                <Badge key={badge} variant="secondary" className="font-mono text-[10px]">
                  {badge}
                </Badge>
              ))}
            </div>
          </div>
          <CardTitle className="text-lg">{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center text-xs font-semibold text-primary uppercase tracking-widest mt-auto pt-2 opacity-0 group-hover:opacity-100 transition-opacity">
            {action} <ArrowRight className="w-3 h-3 ml-1" />
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
