"use client"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, RefreshCw, X, Bug, Wifi, Server } from "lucide-react"

interface ErrorDisplayProps {
  error: string
  type?: "connection" | "agent" | "validation" | "server"
  onRetry?: () => void
  onDismiss?: () => void
  isRetrying?: boolean
  retryCount?: number
  maxRetries?: number
}

export function ErrorDisplay({
  error,
  type = "agent",
  onRetry,
  onDismiss,
  isRetrying = false,
  retryCount = 0,
  maxRetries = 3,
}: ErrorDisplayProps) {
  const getErrorIcon = () => {
    switch (type) {
      case "connection":
        return <Wifi className="h-4 w-4" />
      case "server":
        return <Server className="h-4 w-4" />
      case "validation":
        return <AlertTriangle className="h-4 w-4" />
      default:
        return <Bug className="h-4 w-4" />
    }
  }

  const getErrorTitle = () => {
    switch (type) {
      case "connection":
        return "Connection Error"
      case "server":
        return "Server Error"
      case "validation":
        return "Input Error"
      default:
        return "Execution Error"
    }
  }

  const getErrorVariant = () => {
    switch (type) {
      case "validation":
        return "default"
      default:
        return "destructive"
    }
  }

  return (
    <Alert variant={getErrorVariant()} className="animate-in slide-in-from-top-2 duration-300">
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-2">
          {getErrorIcon()}
          <div className="space-y-1">
            <AlertTitle className="text-sm font-medium">{getErrorTitle()}</AlertTitle>
            <AlertDescription className="text-sm">{error}</AlertDescription>

            {retryCount > 0 && (
              <div className="flex items-center gap-2 mt-2">
                <Badge variant="outline" className="text-xs">
                  Attempt {retryCount}/{maxRetries}
                </Badge>
                {retryCount >= maxRetries && (
                  <span className="text-xs text-muted-foreground">Maximum retry attempts reached</span>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1">
          {onRetry && retryCount < maxRetries && (
            <Button variant="outline" size="sm" onClick={onRetry} disabled={isRetrying} className="h-8 bg-transparent">
              {isRetrying ? <RefreshCw className="h-3 w-3 animate-spin" /> : <RefreshCw className="h-3 w-3" />}
              {isRetrying ? "Retrying..." : "Retry"}
            </Button>
          )}

          {onDismiss && (
            <Button variant="ghost" size="sm" onClick={onDismiss} className="h-8 w-8 p-0">
              <X className="h-3 w-3" />
            </Button>
          )}
        </div>
      </div>
    </Alert>
  )
}

interface AgentErrorCardProps {
  agentName: string
  agentTask: string
  error: string
  onRetry: () => void
  isRetrying?: boolean
}

export function AgentErrorCard({ agentName, agentTask, error, onRetry, isRetrying = false }: AgentErrorCardProps) {
  return (
    <Card className="border-destructive/50 bg-destructive/5">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base text-destructive flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" />
            {agentName} Failed
          </CardTitle>
          <Badge variant="destructive">Error</Badge>
        </div>
        <CardDescription>{agentTask}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="p-3 bg-destructive/10 rounded border-l-4 border-destructive">
          <p className="text-sm text-destructive">{error}</p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onRetry}
            disabled={isRetrying}
            className="border-destructive/20 text-destructive hover:bg-destructive/10 bg-transparent"
          >
            {isRetrying ? <RefreshCw className="mr-2 h-3 w-3 animate-spin" /> : <RefreshCw className="mr-2 h-3 w-3" />}
            {isRetrying ? "Retrying Agent..." : "Retry Agent"}
          </Button>

          <span className="text-xs text-muted-foreground">This agent can be retried independently</span>
        </div>
      </CardContent>
    </Card>
  )
}
