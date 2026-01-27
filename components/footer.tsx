import Link from "next/link"
import { FileText } from "lucide-react"

const footerLinks = {
  tools: [
    { name: "Merge PDF", href: "/tools/merge" },
    { name: "Split PDF", href: "/tools/split" },
    { name: "Compress PDF", href: "/tools/compress" },
    { name: "Convert to PDF", href: "/tools/convert" },
  ],
  company: [
    { name: "About", href: "#" },
    { name: "Privacy", href: "#" },
    { name: "Terms", href: "#" },
  ],
}

export function Footer() {
  return (
    <footer className="border-t bg-card">
      <div className="container mx-auto px-4 py-12">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
                <FileText className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold text-foreground">PDFTools</span>
            </Link>
            <p className="text-muted-foreground max-w-sm">
              Free, easy-to-use online PDF tools. Merge, split, compress, and convert your PDFs securely in the browser.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-4">PDF Tools</h3>
            <ul className="space-y-3">
              {footerLinks.tools.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-muted-foreground hover:text-foreground transition-colors">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-4">Company</h3>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.name}>
                  <Link href={link.href} className="text-muted-foreground hover:text-foreground transition-colors">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="border-t mt-12 pt-8 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} PDFTools. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
