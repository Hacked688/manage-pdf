"use client"

import React from "react"

import { useCallback, useState } from "react"
import { Upload, FileText, X, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface PDFFile {
  id: string
  file: File
  name: string
  size: number
}

interface PDFDropzoneProps {
  files: PDFFile[]
  onFilesChange: (files: PDFFile[]) => void
  multiple?: boolean
  maxFiles?: number
  maxSize?: number // in MB
  accept?: string[]
}

export function PDFDropzone({
  files,
  onFilesChange,
  multiple = true,
  maxFiles = 20,
  maxSize = 100,
  accept = [".pdf"],
}: PDFDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const validateFiles = useCallback(
    (newFiles: File[]): { valid: File[]; errors: string[] } => {
      const valid: File[] = []
      const errors: string[] = []
      const maxSizeBytes = maxSize * 1024 * 1024

      for (const file of newFiles) {
        const ext = `.${file.name.split(".").pop()?.toLowerCase()}`
        if (!accept.includes(ext) && !accept.includes(file.type)) {
          errors.push(`${file.name}: Invalid file type`)
          continue
        }
        if (file.size > maxSizeBytes) {
          errors.push(`${file.name}: File too large (max ${maxSize}MB)`)
          continue
        }
        valid.push(file)
      }

      return { valid, errors }
    },
    [accept, maxSize]
  )

  const addFiles = useCallback(
    (newFiles: File[]) => {
      setError(null)
      const { valid, errors } = validateFiles(newFiles)

      if (errors.length > 0) {
        setError(errors.join(", "))
      }

      if (valid.length === 0) return

      const remainingSlots = maxFiles - files.length
      const filesToAdd = multiple ? valid.slice(0, remainingSlots) : [valid[0]]

      if (valid.length > remainingSlots && multiple) {
        setError(`Maximum ${maxFiles} files allowed`)
      }

      const newPDFFiles: PDFFile[] = filesToAdd.map((file) => ({
        id: `${file.name}-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
        file,
        name: file.name,
        size: file.size,
      }))

      if (multiple) {
        onFilesChange([...files, ...newPDFFiles])
      } else {
        onFilesChange(newPDFFiles)
      }
    },
    [files, maxFiles, multiple, onFilesChange, validateFiles]
  )

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)
      const droppedFiles = Array.from(e.dataTransfer.files)
      addFiles(droppedFiles)
    },
    [addFiles]
  )

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selectedFiles = e.target.files ? Array.from(e.target.files) : []
      addFiles(selectedFiles)
      e.target.value = ""
    },
    [addFiles]
  )

  const removeFile = useCallback(
    (id: string) => {
      onFilesChange(files.filter((f) => f.id !== id))
      setError(null)
    },
    [files, onFilesChange]
  )

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  return (
    <div className="space-y-4">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-12 transition-all",
          isDragging
            ? "border-primary bg-primary/5"
            : "border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50",
          files.length >= maxFiles && "pointer-events-none opacity-50"
        )}
      >
        <input
          type="file"
          accept={accept.join(",")}
          multiple={multiple}
          onChange={handleFileSelect}
          className="absolute inset-0 cursor-pointer opacity-0"
          disabled={files.length >= maxFiles}
        />
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
          <Upload className="h-8 w-8 text-primary" />
        </div>
        <p className="mt-4 text-lg font-medium text-foreground">
          Drop your {accept.includes(".pdf") ? "PDF" : ""} files here
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          or click to browse from your device
        </p>
        <p className="mt-3 text-xs text-muted-foreground">
          {multiple ? `Up to ${maxFiles} files, ` : ""}max {maxSize}MB per file
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {files.length > 0 && (
        <div className="space-y-2">
          {files.map((file) => (
            <div
              key={file.id}
              className="flex items-center gap-3 rounded-lg border bg-card p-3"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="truncate font-medium text-foreground">{file.name}</p>
                <p className="text-sm text-muted-foreground">
                  {formatFileSize(file.size)}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => removeFile(file.id)}
                className="shrink-0"
              >
                <X className="h-4 w-4" />
                <span className="sr-only">Remove file</span>
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
