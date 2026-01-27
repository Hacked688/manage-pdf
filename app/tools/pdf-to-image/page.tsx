"use client"

import { useState } from "react"
import { FileImage, Info } from "lucide-react"
import { ToolLayout } from "@/components/tool-layout"
import { PDFDropzone } from "@/components/pdf-dropzone"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface PDFFile {
  id: string
  file: File
  name: string
  size: number
}

const formatOptions = [
  { value: "jpg", label: "JPG" },
  { value: "png", label: "PNG" },
]

export default function PDFToImagePage() {
  const [files, setFiles] = useState<PDFFile[]>([])
  const [format, setFormat] = useState("jpg")

  return (
    <ToolLayout
      title="PDF to Image"
      description="Convert PDF pages to JPG or PNG images"
      icon={FileImage}
      iconColor="bg-chart-3"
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
            <div className="space-y-3">
              <Label className="text-base font-medium">Output Format</Label>
              <div className="flex gap-3">
                {formatOptions.map((option) => (
                  <Button
                    key={option.value}
                    variant={format === option.value ? "default" : "outline"}
                    onClick={() => setFormat(option.value)}
                    className="flex-1"
                  >
                    {option.label}
                  </Button>
                ))}
              </div>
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
                  PDF to image conversion requires rendering capabilities that are being implemented. 
                  This feature will be available soon. In the meantime, you can use our other PDF tools.
                </CardDescription>
              </CardContent>
            </Card>

            <Button size="lg" className="w-full" disabled>
              <FileImage className="mr-2 h-5 w-5" />
              Convert to {format.toUpperCase()} (Coming Soon)
            </Button>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
