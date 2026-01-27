"use client"

import React from "react"
import { HeaderClient as Header } from "@/components/header-client"
import { Footer } from "@/components/footer"
import type { LucideIcon } from "lucide-react"

interface ToolLayoutProps {
  title: string
  description: string
  icon: LucideIcon
  iconColor?: string
  children: React.ReactNode
}

export function ToolLayout({
  title,
  description,
  icon: Icon,
  iconColor = "bg-primary",
  children,
}: ToolLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 py-12">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl">
            <div className="text-center mb-8">
              <div
                className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${iconColor} mb-4`}
              >
                <Icon className="h-8 w-8 text-primary-foreground" />
              </div>
              <h1 className="text-3xl font-bold text-foreground">{title}</h1>
              <p className="mt-2 text-muted-foreground">{description}</p>
            </div>
            {children}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
