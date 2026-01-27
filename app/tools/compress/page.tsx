"use client"

import { useState } from "react"
import { FileDown, Download, RefreshCw } from "lucide-react"
import { ToolLayout } from "@/components/tool-layout"
import { PDFDropzone } from "@/components/pdf-dropzone"
import { ProcessingProgress } from "@/components/processing-progress"
import { Button } from "@/components/ui/button"
import { usePDFProcessor } from "@/hooks/use-pdf-processor"

interface PDFFile {
  id: string
  file: File
  name: string
  size: number
}

export default function CompressPDFPage() {
  const [files, setFiles] = useState<PDFFile[]>([])
  const { status, progress, message, compressPDF, reset, downloadResult } = usePDFProcessor()

  const handleCompress = async () => {
    if (files.length !== 1) return
    await compressPDF(files[0])
  }

  const handleReset = () => {
    setFiles([])
    reset()
  }

  return (
    <ToolLayout
      title="Compress PDF"
      description="Reduce your PDF file size while maintaining quality"
      icon={FileDown}
      iconColor="bg-chart-3"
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
              <Button size="lg" className="w-full" onClick={handleCompress}>
                <FileDown className="mr-2 h-5 w-5" />
                Compress PDF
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
                  Download Compressed PDF
                </Button>
                <Button size="lg" variant="outline" onClick={handleReset}>
                  <RefreshCw className="mr-2 h-5 w-5" />
                  Compress Another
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
