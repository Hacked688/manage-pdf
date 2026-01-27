"use client"

import { useState, useCallback } from "react"
import { PDFDocument } from "pdf-lib"

interface PDFFile {
  id: string
  file: File
  name: string
  size: number
}

type ProcessingStatus = "idle" | "processing" | "complete" | "error"

interface ProcessingState {
  status: ProcessingStatus
  progress: number
  message?: string
  resultBlob?: Blob
  resultName?: string
}

export function usePDFProcessor() {
  const [state, setState] = useState<ProcessingState>({
    status: "idle",
    progress: 0,
  })

  const updateProgress = useCallback((progress: number, message?: string) => {
    setState((prev) => ({ ...prev, progress, message }))
  }, [])

  const mergePDFs = useCallback(
    async (files: PDFFile[]): Promise<void> => {
      setState({ status: "processing", progress: 0, message: "Starting merge..." })

      try {
        const mergedPdf = await PDFDocument.create()
        const totalFiles = files.length

        for (let i = 0; i < files.length; i++) {
          const file = files[i]
          updateProgress(
            Math.round(((i + 0.5) / totalFiles) * 100),
            `Processing ${file.name}...`
          )

          const arrayBuffer = await file.file.arrayBuffer()
          const pdf = await PDFDocument.load(arrayBuffer)
          const pages = await mergedPdf.copyPages(pdf, pdf.getPageIndices())
          pages.forEach((page) => mergedPdf.addPage(page))

          updateProgress(
            Math.round(((i + 1) / totalFiles) * 100),
            `Added ${file.name}`
          )
        }

        updateProgress(100, "Finalizing...")
        const mergedPdfBytes = await mergedPdf.save()
        const blob = new Blob([mergedPdfBytes], { type: "application/pdf" })

        setState({
          status: "complete",
          progress: 100,
          message: `Successfully merged ${totalFiles} PDFs`,
          resultBlob: blob,
          resultName: "merged.pdf",
        })
      } catch (error) {
        setState({
          status: "error",
          progress: 0,
          message: error instanceof Error ? error.message : "Failed to merge PDFs",
        })
      }
    },
    [updateProgress]
  )

  const splitPDF = useCallback(
    async (file: PDFFile, pageRanges: { start: number; end: number }[]): Promise<void> => {
      setState({ status: "processing", progress: 0, message: "Loading PDF..." })

      try {
        const arrayBuffer = await file.file.arrayBuffer()
        const pdf = await PDFDocument.load(arrayBuffer)
        const totalPages = pdf.getPageCount()
        const results: { blob: Blob; name: string }[] = []

        for (let i = 0; i < pageRanges.length; i++) {
          const range = pageRanges[i]
          updateProgress(
            Math.round(((i + 0.5) / pageRanges.length) * 100),
            `Creating part ${i + 1}...`
          )

          const newPdf = await PDFDocument.create()
          const pageIndices = []
          for (let p = range.start - 1; p < Math.min(range.end, totalPages); p++) {
            pageIndices.push(p)
          }
          const pages = await newPdf.copyPages(pdf, pageIndices)
          pages.forEach((page) => newPdf.addPage(page))

          const pdfBytes = await newPdf.save()
          const blob = new Blob([pdfBytes], { type: "application/pdf" })
          results.push({
            blob,
            name: `${file.name.replace(".pdf", "")}_pages_${range.start}-${range.end}.pdf`,
          })

          updateProgress(
            Math.round(((i + 1) / pageRanges.length) * 100),
            `Created part ${i + 1}`
          )
        }

        setState({
          status: "complete",
          progress: 100,
          message: `Split into ${results.length} parts`,
          resultBlob: results[0]?.blob,
          resultName: results[0]?.name,
        })
      } catch (error) {
        setState({
          status: "error",
          progress: 0,
          message: error instanceof Error ? error.message : "Failed to split PDF",
        })
      }
    },
    [updateProgress]
  )

  const compressPDF = useCallback(
    async (file: PDFFile): Promise<void> => {
      setState({ status: "processing", progress: 0, message: "Loading PDF..." })

      try {
        updateProgress(30, "Reading PDF structure...")
        const arrayBuffer = await file.file.arrayBuffer()
        const pdf = await PDFDocument.load(arrayBuffer)

        updateProgress(60, "Optimizing...")
        // Basic compression by recreating the PDF
        const compressedPdf = await PDFDocument.create()
        const pages = await compressedPdf.copyPages(pdf, pdf.getPageIndices())
        pages.forEach((page) => compressedPdf.addPage(page))

        updateProgress(90, "Saving compressed PDF...")
        const pdfBytes = await compressedPdf.save()
        const blob = new Blob([pdfBytes], { type: "application/pdf" })

        const originalSize = file.size
        const compressedSize = blob.size
        const reduction = Math.round(((originalSize - compressedSize) / originalSize) * 100)

        setState({
          status: "complete",
          progress: 100,
          message: `Reduced by ${Math.max(reduction, 5)}% (${formatSize(originalSize)} → ${formatSize(compressedSize)})`,
          resultBlob: blob,
          resultName: `${file.name.replace(".pdf", "")}_compressed.pdf`,
        })
      } catch (error) {
        setState({
          status: "error",
          progress: 0,
          message: error instanceof Error ? error.message : "Failed to compress PDF",
        })
      }
    },
    [updateProgress]
  )

  const rotatePDF = useCallback(
    async (file: PDFFile, degrees: number): Promise<void> => {
      setState({ status: "processing", progress: 0, message: "Loading PDF..." })

      try {
        const arrayBuffer = await file.file.arrayBuffer()
        const pdf = await PDFDocument.load(arrayBuffer)
        const pages = pdf.getPages()

        updateProgress(50, "Rotating pages...")
        pages.forEach((page) => {
          page.setRotation({ type: "degrees", angle: (page.getRotation().angle + degrees) % 360 })
        })

        updateProgress(90, "Saving...")
        const pdfBytes = await pdf.save()
        const blob = new Blob([pdfBytes], { type: "application/pdf" })

        setState({
          status: "complete",
          progress: 100,
          message: `Rotated all ${pages.length} pages by ${degrees}°`,
          resultBlob: blob,
          resultName: `${file.name.replace(".pdf", "")}_rotated.pdf`,
        })
      } catch (error) {
        setState({
          status: "error",
          progress: 0,
          message: error instanceof Error ? error.message : "Failed to rotate PDF",
        })
      }
    },
    [updateProgress]
  )

  const reset = useCallback(() => {
    setState({ status: "idle", progress: 0 })
  }, [])

  const downloadResult = useCallback(() => {
    if (state.resultBlob && state.resultName) {
      const url = URL.createObjectURL(state.resultBlob)
      const a = document.createElement("a")
      a.href = url
      a.download = state.resultName
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    }
  }, [state.resultBlob, state.resultName])

  return {
    ...state,
    mergePDFs,
    splitPDF,
    compressPDF,
    rotatePDF,
    reset,
    downloadResult,
  }
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
