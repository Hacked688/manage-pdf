"use client"

import { useState } from "react"
import { Combine, Download, RefreshCw, GripVertical } from "lucide-react"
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

export default function MergePDFPage() {
  const [files, setFiles] = useState<PDFFile[]>([])
  const { status, progress, message, mergePDFs, reset, downloadResult } = usePDFProcessor()

  const handleMerge = async () => {
    if (files.length < 2) return
    await mergePDFs(files)
  }

  const handleReset = () => {
    setFiles([])
    reset()
  }

  const moveFile = (index: number, direction: "up" | "down") => {
    const newFiles = [...files]
    const newIndex = direction === "up" ? index - 1 : index + 1
    if (newIndex < 0 || newIndex >= files.length) return
    ;[newFiles[index], newFiles[newIndex]] = [newFiles[newIndex], newFiles[index]]
    setFiles(newFiles)
  }

  return (
    <ToolLayout
      title="Merge PDF"
      description="Combine multiple PDF files into a single document. Drag to reorder."
      icon={Combine}
      iconColor="bg-chart-1"
    >
      <div className="space-y-6">
        {status === "idle" && (
          <>
            <PDFDropzone
              files={files}
              onFilesChange={setFiles}
              multiple
              maxFiles={20}
            />

            {files.length > 1 && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-foreground">
                  Merge order (drag to reorder):
                </p>
                <div className="space-y-2">
                  {files.map((file, index) => (
                    <div
                      key={file.id}
                      className="flex items-center gap-3 rounded-lg border bg-card p-3"
                    >
                      <div className="flex flex-col gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-5 w-5"
                          onClick={() => moveFile(index, "up")}
                          disabled={index === 0}
                        >
                          <GripVertical className="h-3 w-3 rotate-90" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-5 w-5"
                          onClick={() => moveFile(index, "down")}
                          disabled={index === files.length - 1}
                        >
                          <GripVertical className="h-3 w-3 rotate-90" />
                        </Button>
                      </div>
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary">
                        {index + 1}
                      </span>
                      <span className="flex-1 truncate text-foreground">{file.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {files.length > 0 && (
              <Button
                size="lg"
                className="w-full"
                onClick={handleMerge}
                disabled={files.length < 2}
              >
                <Combine className="mr-2 h-5 w-5" />
                Merge {files.length} PDF{files.length !== 1 ? "s" : ""}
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
                  Download Merged PDF
                </Button>
                <Button size="lg" variant="outline" onClick={handleReset}>
                  <RefreshCw className="mr-2 h-5 w-5" />
                  Merge More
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
