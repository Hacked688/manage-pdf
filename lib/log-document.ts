"use server"

import { createClient } from "@/lib/supabase/server"

interface LogDocumentParams {
  originalName: string
  operationType: "merge" | "split" | "compress" | "convert" | "rotate" | "protect" | "unlock"
  fileSize: number
  status: "pending" | "processing" | "completed" | "failed"
  resultSize?: number
}

export async function logDocument(params: LogDocumentParams) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Not authenticated" }
  }

  const { error } = await supabase.from("pdf_documents").insert({
    user_id: user.id,
    original_name: params.originalName,
    operation_type: params.operationType,
    file_size: params.fileSize,
    status: params.status,
    result_size: params.resultSize,
  })

  if (error) {
    console.error("Failed to log document:", error)
    return { error: error.message }
  }

  return { success: true }
}
