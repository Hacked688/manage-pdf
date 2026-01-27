"use client"

import { useState, useCallback } from "react"
import { FileUp, Download, RefreshCw, Loader2 } from "lucide-react"
import { ToolLayout } from "@/components/tool-layout"
import { PDFDropzone } from "@/components/pdf-dropzone"
import { ProcessingProgress } from "@/components/processing-progress"
import { Button } from "@/components/ui/button"
import { PDFDocument } from "pdf-lib"

interface PDFFile {
  id: string
  file: File
  name: string
  size: number
}

type ProcessingStatus = "idle" | "processing" | "complete" | "error"

export default function ConvertToPDFPage() {
  const [files, setFiles] = useState<PDFFile[]>([])
  const [status, setStatus] = useState<ProcessingStatus>("idle")
  const [progress, setProgress] = useState(0)
  const [message, setMessage] = useState("")
  const [resultBlob, setResultBlob] = useState<Blob | null>(null)

  const convertImages = useCallback(async () => {
    if (files.length === 0) return

    setStatus("processing")
    setProgress(0)
    setMessage("Starting conversion...")

    try {
      const pdfDoc = await PDFDocument.create()
      const totalFiles = files.length

      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        setProgress(Math.round(((i + 0.5) / totalFiles) * 100))
        setMessage(`Converting ${file.name}...`)

        const arrayBuffer = await file.file.arrayBuffer()
        const uint8Array = new Uint8Array(arrayBuffer)

        let image
        if (file.name.toLowerCase().endsWith(".png")) {
          image = await pdfDoc.embedPng(uint8Array)
        } else {
          image = await pdfDoc.embedJpg(uint8Array)
        }

        const page = pdfDoc.addPage([image.width, image.height])
        page.drawImage(image, {
          x: 0,
          y: 0,
          width: image.width,
          height: image.height,
        })

        setProgress(Math.round(((i + 1) / totalFiles) * 100))
      }

      setMessage("Finalizing PDF...")
      const pdfBytes = await pdfDoc.save()
      const blob = new Blob([pdfBytes], { type: "application/pdf" })

      setResultBlob(blob)
      setStatus("complete")
      setMessage(`Converted ${totalFiles} image${totalFiles !== 1 ? "s" : ""} to PDF`)
    } catch (error) {
      setStatus("error")
      setMessage(error instanceof Error ? error.message : "Failed to convert images")
    }
  }, [files])

  const handleReset = () => {
    setFiles([])
    setStatus("idle")
    setProgress(0)
    setMessage("")
    setResultBlob(null)
  }

  const downloadResult = () => {
    if (resultBlob) {
      const url = URL.createObjectURL(resultBlob)
      const a = document.createElement("a")
      a.href = url
      a.download = "converted.pdf"
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    }
  }

  return (
    <ToolLayout
      title="Convert to PDF"
      description="Convert images (JPG, PNG) to PDF format"
      icon={FileUp}
      iconColor="bg-chart-4"
    >
      <div className="space-y-6">
        {status === "idle" && (
          <>
            <PDFDropzone
              files={files}
              onFilesChange={setFiles}
              multiple
              maxFiles={20}
              accept={[".jpg", ".jpeg", ".png", "image/jpeg", "image/png"]}
            />

            {files.length > 0 && (
              <Button size="lg" className="w-full" onClick={convertImages}>
                <FileUp className="mr-2 h-5 w-5" />
                Convert {files.length} Image{files.length !== 1 ? "s" : ""} to PDF
              </Button>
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
                  Download PDF
                </Button>
                <Button size="lg" variant="outline" onClick={handleReset}>
                  <RefreshCw className="mr-2 h-5 w-5" />
                  Convert More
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
