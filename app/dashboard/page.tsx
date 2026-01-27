import { redirect } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { 
  Combine, 
  Scissors, 
  FileDown, 
  FileUp, 
  RotateCw, 
  Clock,
  FileText,
  User,
  ArrowRight,
} from "lucide-react"

const quickTools = [
  { name: "Merge", href: "/tools/merge", icon: Combine, color: "bg-chart-1" },
  { name: "Split", href: "/tools/split", icon: Scissors, color: "bg-chart-2" },
  { name: "Compress", href: "/tools/compress", icon: FileDown, color: "bg-chart-3" },
  { name: "Convert", href: "/tools/convert", icon: FileUp, color: "bg-chart-4" },
  { name: "Rotate", href: "/tools/rotate", icon: RotateCw, color: "bg-chart-2" },
]

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Get recent documents
  const { data: recentDocs } = await supabase
    .from("pdf_documents")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(5)

  // Get document count
  const { count: totalDocs } = await supabase
    .from("pdf_documents")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id)

  const userName = user.user_metadata?.full_name || user.email?.split("@")[0] || "User"

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 py-8">
        <div className="container mx-auto px-4">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">
              Welcome back, {userName}
            </h1>
            <p className="mt-1 text-muted-foreground">
              Here&apos;s an overview of your PDF activity
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid gap-4 md:grid-cols-3 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Documents
                </CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalDocs || 0}</div>
                <p className="text-xs text-muted-foreground">
                  PDFs processed
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Account Status
                </CardTitle>
                <User className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">Free</div>
                <p className="text-xs text-muted-foreground">
                  Unlimited access
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Last Activity
                </CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {recentDocs && recentDocs.length > 0
                    ? new Date(recentDocs[0].created_at).toLocaleDateString()
                    : "No activity"}
                </div>
                <p className="text-xs text-muted-foreground">
                  Most recent operation
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-8 lg:grid-cols-2">
            {/* Quick Tools */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Tools</CardTitle>
                <CardDescription>
                  Access your most-used PDF tools
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-5 gap-2">
                  {quickTools.map((tool) => (
                    <Link
                      key={tool.href}
                      href={tool.href}
                      className="group flex flex-col items-center gap-2 rounded-lg p-3 transition-colors hover:bg-muted"
                    >
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-lg ${tool.color} transition-transform group-hover:scale-110`}
                      >
                        <tool.icon className="h-6 w-6 text-primary-foreground" />
                      </div>
                      <span className="text-xs font-medium text-foreground">
                        {tool.name}
                      </span>
                    </Link>
                  ))}
                </div>
                <div className="mt-4 pt-4 border-t">
                  <Button variant="outline" asChild className="w-full bg-transparent">
                    <Link href="/#tools">
                      View All Tools
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>
                  Your recently processed documents
                </CardDescription>
              </CardHeader>
              <CardContent>
                {recentDocs && recentDocs.length > 0 ? (
                  <div className="space-y-3">
                    {recentDocs.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center gap-3 rounded-lg border p-3"
                      >
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                          <FileText className="h-5 w-5 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="truncate font-medium text-foreground">
                            {doc.original_name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {doc.operation_type} •{" "}
                            {new Date(doc.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2 py-1 text-xs font-medium ${
                            doc.status === "completed"
                              ? "bg-green-500/10 text-green-600"
                              : doc.status === "failed"
                              ? "bg-destructive/10 text-destructive"
                              : "bg-primary/10 text-primary"
                          }`}
                        >
                          {doc.status}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
                      <FileText className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <p className="font-medium text-foreground">No documents yet</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Start by processing your first PDF
                    </p>
                    <Button asChild className="mt-4">
                      <Link href="/#tools">
                        Get Started
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
