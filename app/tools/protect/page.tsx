"use client"

import { useState } from "react"
import { Lock, Shield, Info } from "lucide-react"
import { ToolLayout } from "@/components/tool-layout"
import { PDFDropzone } from "@/components/pdf-dropzone"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface PDFFile {
  id: string
  file: File
  name: string
  size: number
}

export default function ProtectPDFPage() {
  const [files, setFiles] = useState<PDFFile[]>([])
  const [password, setPassword] = useState("")

  return (
    <ToolLayout
      title="Protect PDF"
      description="Add password protection to secure your PDF"
      icon={Lock}
      iconColor="bg-chart-5"
    >
      <div className="space-y-6">
        <PDFDropzone
          files={files}
          onFilesChange={setFiles}
          multiple={false}
          maxFiles={1}
        />

        {files.length === 1 && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter a strong password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <Card className="border-primary/20 bg-primary/5">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Info className="h-4 w-4" />
                  Coming Soon
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Password protection for PDFs requires advanced encryption that is being implemented. 
                  This feature will be available soon. In the meantime, you can use our other PDF tools.
                </CardDescription>
              </CardContent>
            </Card>

            <Button size="lg" className="w-full" disabled>
              <Shield className="mr-2 h-5 w-5" />
              Protect PDF (Coming Soon)
            </Button>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
