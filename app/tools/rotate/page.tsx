"use client"

import { useState } from "react"
import { RotateCw, Download, RefreshCw } from "lucide-react"
import { ToolLayout } from "@/components/tool-layout"
import { PDFDropzone } from "@/components/pdf-dropzone"
import { ProcessingProgress } from "@/components/processing-progress"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { usePDFProcessor } from "@/hooks/use-pdf-processor"

interface PDFFile {
  id: string
  file: File
  name: string
  size: number
}

const rotationOptions = [
  { value: 90, label: "90° Clockwise" },
  { value: 180, label: "180°" },
  { value: 270, label: "90° Counter-clockwise" },
]

export default function RotatePDFPage() {
  const [files, setFiles] = useState<PDFFile[]>([])
  const [rotation, setRotation] = useState(90)
  const { status, progress, message, rotatePDF, reset, downloadResult } = usePDFProcessor()

  const handleRotate = async () => {
    if (files.length !== 1) return
    await rotatePDF(files[0], rotation)
  }

  const handleReset = () => {
    setFiles([])
    setRotation(90)
    reset()
  }

  return (
    <ToolLayout
      title="Rotate PDF"
      description="Rotate all pages in your PDF document"
      icon={RotateCw}
      iconColor="bg-chart-2"
    >
      <div className="space-y-6">
        {status === "idle" && (
          <>
            <PDFDropzone
              files={files}
              onFilesChange={setFiles}
              multiple={false}
              maxFiles={1}
            />

            {files.length === 1 && (
              <div className="space-y-4">
                <div className="space-y-3">
                  <Label className="text-base font-medium">Rotation Angle</Label>
                  <div className="grid grid-cols-3 gap-3">
                    {rotationOptions.map((option) => (
                      <Button
                        key={option.value}
                        variant={rotation === option.value ? "default" : "outline"}
                        onClick={() => setRotation(option.value)}
                        className="h-auto py-4 flex-col gap-1"
                      >
                        <RotateCw
                          className="h-5 w-5"
                          style={{
                            transform: `rotate(${option.value === 270 ? -90 : option.value}deg)`,
                          }}
                        />
                        <span className="text-xs">{option.label}</span>
                      </Button>
                    ))}
                  </div>
                </div>

                <Button size="lg" className="w-full" onClick={handleRotate}>
                  <RotateCw className="mr-2 h-5 w-5" />
                  Rotate PDF
                </Button>
              </div>
            )}
          </>
        )}

        {status !== "idle" && (
          <>
            <ProcessingProgress
              status={status}
              progress={progress}
              message={message}
            />

            {status === "complete" && (
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button size="lg" className="flex-1" onClick={downloadResult}>
                  <Download className="mr-2 h-5 w-5" />
                  Download Rotated PDF
                </Button>
                <Button size="lg" variant="outline" onClick={handleReset}>
                  <RefreshCw className="mr-2 h-5 w-5" />
                  Rotate Another
                </Button>
              </div>
            )}

            {status === "error" && (
              <Button size="lg" variant="outline" className="w-full bg-transparent" onClick={handleReset}>
                <RefreshCw className="mr-2 h-5 w-5" />
                Try Again
              </Button>
            )}
          </>
        )}
      </div>
    </ToolLayout>
  )
}
