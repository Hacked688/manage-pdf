"use client"

import { useState } from "react"
import { Scissors, Download, RefreshCw, Plus, Trash2 } from "lucide-react"
import { ToolLayout } from "@/components/tool-layout"
import { PDFDropzone } from "@/components/pdf-dropzone"
import { ProcessingProgress } from "@/components/processing-progress"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { usePDFProcessor } from "@/hooks/use-pdf-processor"

interface PDFFile {
  id: string
  file: File
  name: string
  size: number
}

interface PageRange {
  id: string
  start: number
  end: number
}

export default function SplitPDFPage() {
  const [files, setFiles] = useState<PDFFile[]>([])
  const [pageRanges, setPageRanges] = useState<PageRange[]>([
    { id: "1", start: 1, end: 1 },
  ])
  const { status, progress, message, splitPDF, reset, downloadResult } = usePDFProcessor()

  const handleSplit = async () => {
    if (files.length !== 1) return
    await splitPDF(
      files[0],
      pageRanges.map((r) => ({ start: r.start, end: r.end }))
    )
  }

  const handleReset = () => {
    setFiles([])
    setPageRanges([{ id: "1", start: 1, end: 1 }])
    reset()
  }

  const addRange = () => {
    setPageRanges([
      ...pageRanges,
      {
        id: Date.now().toString(),
        start: 1,
        end: 1,
      },
    ])
  }

  const removeRange = (id: string) => {
    if (pageRanges.length > 1) {
      setPageRanges(pageRanges.filter((r) => r.id !== id))
    }
  }

  const updateRange = (id: string, field: "start" | "end", value: number) => {
    setPageRanges(
      pageRanges.map((r) =>
        r.id === id ? { ...r, [field]: Math.max(1, value) } : r
      )
    )
  }

  return (
    <ToolLayout
      title="Split PDF"
      description="Extract specific pages or split your PDF into multiple files"
      icon={Scissors}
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
                <div className="flex items-center justify-between">
                  <Label className="text-base font-medium">Page Ranges</Label>
                  <Button variant="outline" size="sm" onClick={addRange}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Range
                  </Button>
                </div>

                <div className="space-y-3">
                  {pageRanges.map((range, index) => (
                    <div
                      key={range.id}
                      className="flex items-center gap-3 rounded-lg border bg-card p-4"
                    >
                      <span className="text-sm font-medium text-muted-foreground">
                        Part {index + 1}:
                      </span>
                      <div className="flex items-center gap-2">
                        <Label htmlFor={`start-${range.id}`} className="sr-only">
                          Start page
                        </Label>
                        <Input
                          id={`start-${range.id}`}
                          type="number"
                          min={1}
                          value={range.start}
                          onChange={(e) =>
                            updateRange(range.id, "start", parseInt(e.target.value) || 1)
                          }
                          className="w-20"
                          placeholder="Start"
                        />
                        <span className="text-muted-foreground">to</span>
                        <Label htmlFor={`end-${range.id}`} className="sr-only">
                          End page
                        </Label>
                        <Input
                          id={`end-${range.id}`}
                          type="number"
                          min={1}
                          value={range.end}
                          onChange={(e) =>
                            updateRange(range.id, "end", parseInt(e.target.value) || 1)
                          }
                          className="w-20"
                          placeholder="End"
                        />
                      </div>
                      {pageRanges.length > 1 && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeRange(range.id)}
                          className="ml-auto"
                        >
                          <Trash2 className="h-4 w-4" />
                          <span className="sr-only">Remove range</span>
                        </Button>
                      )}
                    </div>
                  ))}
                </div>

                <Button size="lg" className="w-full" onClick={handleSplit}>
                  <Scissors className="mr-2 h-5 w-5" />
                  Split PDF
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
                  Download Split PDF
                </Button>
                <Button size="lg" variant="outline" onClick={handleReset}>
                  <RefreshCw className="mr-2 h-5 w-5" />
                  Split Another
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
