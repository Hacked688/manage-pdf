"use client"

import { Loader2, CheckCircle2, XCircle } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

interface ProcessingProgressProps {
  status: "idle" | "processing" | "complete" | "error"
  progress: number
  message?: string
  className?: string
}

export function ProcessingProgress({
  status,
  progress,
  message,
  className,
}: ProcessingProgressProps) {
  if (status === "idle") return null

  return (
    <div
      className={cn(
        "rounded-xl border p-6 transition-all",
        status === "complete" && "border-green-500/50 bg-green-500/5",
        status === "error" && "border-destructive/50 bg-destructive/5",
        status === "processing" && "border-primary/50 bg-primary/5",
        className
      )}
    >
      <div className="flex items-center gap-4">
        {status === "processing" && (
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        )}
        {status === "complete" && (
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-500/10">
            <CheckCircle2 className="h-6 w-6 text-green-500" />
          </div>
        )}
        {status === "error" && (
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
            <XCircle className="h-6 w-6 text-destructive" />
          </div>
        )}
        <div className="flex-1">
          <p className="font-medium text-foreground">
            {status === "processing" && "Processing your PDF..."}
            {status === "complete" && "Processing complete!"}
            {status === "error" && "Processing failed"}
          </p>
          {message && (
            <p className="mt-1 text-sm text-muted-foreground">{message}</p>
          )}
          {status === "processing" && (
            <Progress value={progress} className="mt-3 h-2" />
          )}
        </div>
      </div>
    </div>
  )
}
