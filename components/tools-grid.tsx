import Link from "next/link"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { 
  Combine, 
  Scissors, 
  FileDown, 
  FileUp,
  Lock,
  Unlock,
  RotateCw,
  FileImage,
} from "lucide-react"

const tools = [
  {
    title: "Merge PDF",
    description: "Combine multiple PDFs into a single document",
    href: "/tools/merge",
    icon: Combine,
    color: "bg-chart-1",
  },
  {
    title: "Split PDF",
    description: "Extract pages or split a PDF into multiple files",
    href: "/tools/split",
    icon: Scissors,
    color: "bg-chart-2",
  },
  {
    title: "Compress PDF",
    description: "Reduce file size while maintaining quality",
    href: "/tools/compress",
    icon: FileDown,
    color: "bg-chart-3",
  },
  {
    title: "Convert to PDF",
    description: "Convert images and documents to PDF format",
    href: "/tools/convert",
    icon: FileUp,
    color: "bg-chart-4",
  },
  {
    title: "Protect PDF",
    description: "Add password protection to your PDF",
    href: "/tools/protect",
    icon: Lock,
    color: "bg-chart-5",
  },
  {
    title: "Unlock PDF",
    description: "Remove password protection from PDF",
    href: "/tools/unlock",
    icon: Unlock,
    color: "bg-chart-1",
  },
  {
    title: "Rotate PDF",
    description: "Rotate pages in your PDF document",
    href: "/tools/rotate",
    icon: RotateCw,
    color: "bg-chart-2",
  },
  {
    title: "PDF to Image",
    description: "Convert PDF pages to JPG or PNG images",
    href: "/tools/pdf-to-image",
    icon: FileImage,
    color: "bg-chart-3",
  },
]

export function ToolsGrid() {
  return (
    <section className="py-16 px-4">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-foreground mb-4">All PDF Tools</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Everything you need to work with PDFs. Select a tool below to get started.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {tools.map((tool) => (
            <Link key={tool.href} href={tool.href} className="group">
              <Card className="h-full transition-all hover:shadow-lg hover:border-primary/50">
                <CardHeader>
                  <div className={`w-12 h-12 rounded-lg ${tool.color} flex items-center justify-center mb-4 transition-transform group-hover:scale-110`}>
                    <tool.icon className="h-6 w-6 text-primary-foreground" />
                  </div>
                  <CardTitle className="text-lg">{tool.title}</CardTitle>
                  <CardDescription>{tool.description}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
