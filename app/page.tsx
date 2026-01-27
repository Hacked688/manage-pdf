import { Header } from "@/components/header"
import { Hero } from "@/components/hero"
import { ToolsGrid } from "@/components/tools-grid"
import { Footer } from "@/components/footer"

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <Hero />
        <div id="tools">
          <ToolsGrid />
        </div>
      </main>
      <Footer />
    </div>
  )
}
