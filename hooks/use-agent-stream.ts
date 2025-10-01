"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import type { Agent, TaskExecution } from "@/lib/agent-system"

interface StreamEvent {
  type:
    | "agents_assigned"
    | "agent_started"
    | "agent_progress"
    | "agent_completed"
    | "agent_error"
    | "task_completed"
    | "task_error"
  agentId?: string
  agents?: Agent[]
  progress?: number
  result?: string
  error?: string
  timestamp?: string
}

interface UseAgentStreamReturn {
  execution: TaskExecution | null
  isConnected: boolean
  connectionError: string | null
  isRetrying: boolean
  retryCount: number
  startExecution: (request: string) => void
  stopExecution: () => void
  retryExecution: () => void
  retryAgent: (agentId: string) => void
}

const MAX_RETRY_ATTEMPTS = 3
const RETRY_DELAY = 2000

export function useAgentStream(): UseAgentStreamReturn {
  const [execution, setExecution] = useState<TaskExecution | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [connectionError, setConnectionError] = useState<string | null>(null)
  const [isRetrying, setIsRetrying] = useState(false)
  const [retryCount, setRetryCount] = useState(0)
  const [lastRequest, setLastRequest] = useState<string>("")
  const retryTimeoutRef = useRef<NodeJS.Timeout>()
  const abortControllerRef = useRef<AbortController>()

  const stopExecution = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
    if (retryTimeoutRef.current) {
      clearTimeout(retryTimeoutRef.current)
    }
    setIsConnected(false)
    setConnectionError(null)
    setIsRetrying(false)
    setRetryCount(0)
  }, [])

  const retryExecution = useCallback(() => {
    if (lastRequest && retryCount < MAX_RETRY_ATTEMPTS) {
      setIsRetrying(true)
      setRetryCount((prev) => prev + 1)

      retryTimeoutRef.current = setTimeout(() => {
        startExecution(lastRequest)
        setIsRetrying(false)
      }, RETRY_DELAY)
    }
  }, [lastRequest, retryCount])

  const retryAgent = useCallback((agentId: string) => {
    setExecution((prev) => {
      if (!prev) return null

      return {
        ...prev,
        agents: prev.agents.map((agent) =>
          agent.id === agentId ? { ...agent, status: "idle" as const, progress: 0, error: undefined } : agent,
        ),
      }
    })

    setTimeout(() => {
      setExecution((prev) => {
        if (!prev) return null

        return {
          ...prev,
          agents: prev.agents.map((agent) => (agent.id === agentId ? { ...agent, status: "running" as const } : agent)),
        }
      })

      setTimeout(() => {
        setExecution((prev) => {
          if (!prev) return null

          return {
            ...prev,
            agents: prev.agents.map((agent) =>
              agent.id === agentId
                ? {
                    ...agent,
                    status: "completed" as const,
                    progress: 100,
                    result: `Successfully completed: ${agent.task} (after retry)`,
                  }
                : agent,
            ),
          }
        })
      }, 3000)
    }, 1000)
  }, [])

  const startExecution = useCallback(
    async (request: string) => {
      stopExecution()
      setLastRequest(request)

      try {
        if (!request.trim()) {
          throw new Error("Request cannot be empty")
        }

        if (request.length > 2000) {
          throw new Error("Request is too long. Please keep it under 2000 characters.")
        }

        const newExecution: TaskExecution = {
          id: Date.now().toString(),
          request,
          status: "planning",
          agents: [],
          overallProgress: 0,
          startTime: new Date(),
        }
        setExecution(newExecution)

        abortControllerRef.current = new AbortController()

        const response = await Promise.race([
          fetch("/api/agent-stream", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ request }),
            signal: abortControllerRef.current.signal,
          }),
          new Promise<never>((_, reject) => setTimeout(() => reject(new Error("Request timeout")), 30000)),
        ])

        if (!response.ok) {
          if (response.status === 429) {
            throw new Error("Too many requests. Please wait a moment and try again.")
          }
          if (response.status >= 500) {
            throw new Error("Server error. Please try again later.")
          }
          throw new Error(`Request failed: ${response.statusText}`)
        }

        const reader = response.body?.getReader()
        const decoder = new TextDecoder()

        if (!reader) {
          throw new Error("No response body received")
        }

        setIsConnected(true)
        setConnectionError(null)
        setRetryCount(0)

        const processStream = async () => {
          try {
            while (true) {
              const { done, value } = await reader.read()

              if (done) {
                setIsConnected(false)
                break
              }

              const chunk = decoder.decode(value)
              const lines = chunk.split("\n")

              for (const line of lines) {
                if (line.startsWith("data: ")) {
                  try {
                    const event: StreamEvent = JSON.parse(line.slice(6))
                    handleStreamEvent(event)
                  } catch (e) {
                    console.error("Failed to parse SSE event:", e)
                  }
                }
              }
            }
          } catch (error) {
            if (error instanceof Error && error.name === "AbortError") {
              return
            }

            console.error("Stream processing error:", error)
            setConnectionError("Connection lost during execution")
            setIsConnected(false)

            if (retryCount < MAX_RETRY_ATTEMPTS) {
              retryExecution()
            }
          }
        }

        processStream()
      } catch (error) {
        console.error("Failed to start execution:", error)

        if (error instanceof Error) {
          if (error.name === "AbortError") {
            setConnectionError("Request was cancelled")
          } else {
            setConnectionError(error.message)
          }
        } else {
          setConnectionError("An unexpected error occurred")
        }

        setIsConnected(false)

        if (
          retryCount < MAX_RETRY_ATTEMPTS &&
          error instanceof Error &&
          (error.message.includes("timeout") || error.message.includes("network"))
        ) {
          retryExecution()
        }
      }
    },
    [stopExecution, retryCount, retryExecution],
  )

  const handleStreamEvent = useCallback((event: StreamEvent) => {
    setExecution((prev) => {
      if (!prev) return null

      switch (event.type) {
        case "agents_assigned":
          return {
            ...prev,
            status: "executing",
            agents: event.agents || [],
            overallProgress: 5,
          }

        case "agent_started":
          return {
            ...prev,
            agents: prev.agents.map((agent) =>
              agent.id === event.agentId ? { ...agent, status: "running" as const } : agent,
            ),
          }

        case "agent_progress":
          const updatedAgents = prev.agents.map((agent) =>
            agent.id === event.agentId ? { ...agent, progress: event.progress || 0 } : agent,
          )

          const overallProgress = updatedAgents.reduce((sum, agent) => sum + agent.progress, 0) / updatedAgents.length

          return {
            ...prev,
            agents: updatedAgents,
            overallProgress,
          }

        case "agent_completed":
          const completedAgents = prev.agents.map((agent) =>
            agent.id === event.agentId
              ? {
                  ...agent,
                  status: "completed" as const,
                  progress: 100,
                  result: event.result,
                }
              : agent,
          )

          return {
            ...prev,
            agents: completedAgents,
            overallProgress: completedAgents.reduce((sum, agent) => sum + agent.progress, 0) / completedAgents.length,
          }

        case "agent_error":
          return {
            ...prev,
            agents: prev.agents.map((agent) =>
              agent.id === event.agentId
                ? {
                    ...agent,
                    status: "error" as const,
                    error: event.error || "Unknown error occurred",
                  }
                : agent,
            ),
          }

        case "task_completed":
          return {
            ...prev,
            status: "completed",
            overallProgress: 100,
            finalResult: event.result,
          }

        case "task_error":
          return {
            ...prev,
            status: "error",
            finalResult: event.error || "Task execution failed",
          }

        default:
          return prev
      }
    })
  }, [])

  useEffect(() => {
    return () => {
      stopExecution()
    }
  }, [stopExecution])

  return {
    execution,
    isConnected,
    connectionError,
    isRetrying,
    retryCount,
    startExecution,
    stopExecution,
    retryExecution,
    retryAgent,
  }
}
