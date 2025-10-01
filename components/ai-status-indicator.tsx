"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Brain, Zap } from "lucide-react"

export function AIStatusIndicator() {
  const [aiStatus, setAiStatus] = useState<"checking" | "ready">("checking")

  useEffect(() => {
    setAiStatus("ready")
  }, [])

  if (aiStatus === "checking") {
    return null
  }

  return (
    <Card className="p-3 mb-4 border-l-4 border-l-blue-500">
      <div className="flex items-center gap-3">
        <Brain className="h-5 w-5 text-blue-600" />
        <div>
          <Badge variant="secondary" className="bg-blue-100 text-blue-800">
            <Zap className="h-3 w-3 mr-1" />
            AI System Ready
          </Badge>
          <p className="text-sm text-gray-600 mt-1">Multi-agent system ready for intelligent task processing</p>
        </div>
      </div>
    </Card>
  )
}
