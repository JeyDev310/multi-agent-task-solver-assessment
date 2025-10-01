"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Brain, Clock, CheckCircle, AlertCircle, Loader2, Send, Lightbulb, History, RotateCcw } from "lucide-react"
import { useAgentStream } from "@/hooks/use-agent-stream"
import { ConnectionStatus } from "@/components/connection-status"
import { ResultsDisplay } from "@/components/results-display"
import { ErrorDisplay, AgentErrorCard } from "@/components/error-display"
import { AIStatusIndicator } from "@/components/ai-status-indicator"
import type { Agent } from "@/lib/agent-system"

const EXAMPLE_PROMPTS = [
  "Analyze our Q3 sales data and create a performance dashboard with key metrics",
  "Generate a competitive analysis report for our top 5 competitors in the SaaS market",
  "Create a customer satisfaction survey and analyze the results from our recent feedback",
  "Build a financial forecast model for the next 12 months based on current trends",
  "Summarize our marketing campaign performance and suggest optimization strategies",
]

export default function MultiAgentSolver() {
  const [request, setRequest] = useState("")
  const [requestHistory, setRequestHistory] = useState<string[]>([])
  const [showExamples, setShowExamples] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [inputError, setInputError] = useState<string>("")

  const {
    execution,
    isConnected,
    connectionError,
    isRetrying,
    retryCount,
    startExecution,
    stopExecution,
    retryExecution,
    retryAgent,
  } = useAgentStream()

  const useExamplePrompt = (prompt: string) => {
    setRequest(prompt)
    setShowExamples(false)
    setInputError("")
  }

  const clearRequest = () => {
    setRequest("")
    setInputError("")
    stopExecution()
  }

  const validateInput = (input: string): string => {
    if (!input.trim()) {
      return "Please enter a request"
    }
    if (input.length < 10) {
      return "Request is too short. Please provide more details."
    }
    if (input.length > 2000) {
      return "Request is too long. Please keep it under 2000 characters."
    }
    return ""
  }

  const handleSubmitRequest = async () => {
    const validation = validateInput(request)
    if (validation) {
      setInputError(validation)
      return
    }

    setInputError("")
    setIsSubmitting(true)
    setRequestHistory((prev) => [request.trim(), ...prev.slice(0, 4)])

    try {
      await startExecution(request.trim())
    } catch (error) {
      console.error("Failed to start execution:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const getStatusIcon = (status: Agent["status"]) => {
    switch (status) {
      case "idle":
        return <Clock className="h-4 w-4 text-muted-foreground" />
      case "running":
        return <Loader2 className="h-4 w-4 text-accent animate-spin" />
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "error":
        return <AlertCircle className="h-4 w-4 text-destructive" />
    }
  }

  const getStatusColor = (status: Agent["status"]) => {
    switch (status) {
      case "idle":
        return "secondary"
      case "running":
        return "default"
      case "completed":
        return "default"
      case "error":
        return "destructive"
      default:
        return "secondary"
    }
  }

  const handleExampleClick = (prompt: string) => {
    setRequest(prompt)
    setShowExamples(false)
    setInputError("")
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Brain className="h-8 w-8" />
              <div>
                <h1 className="text-xl font-bold">Multi-Agent Task Solver</h1>
                <p className="text-sm text-primary-foreground/80">AI-powered business automation</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <ConnectionStatus isConnected={isConnected} error={connectionError} />
              {(execution || request) && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={clearRequest}
                  className="bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/20"
                >
                  <RotateCcw className="mr-2 h-4 w-4" />
                  New Request
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <AIStatusIndicator />

        {!execution && (
          <Card className="mb-6 border-accent/20 bg-muted/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-foreground">
                <Brain className="h-5 w-5 text-accent" />
                How It Works
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4 text-sm">
                <div className="flex flex-col items-center text-center p-3 rounded-lg bg-background border">
                  <div className="w-8 h-8 rounded-full bg-accent text-accent-foreground flex items-center justify-center font-bold mb-2">
                    1
                  </div>
                  <h4 className="font-medium mb-1">Input</h4>
                  <p className="text-muted-foreground">Enter your business request in plain text</p>
                </div>
                <div className="flex flex-col items-center text-center p-3 rounded-lg bg-background border">
                  <div className="w-8 h-8 rounded-full bg-accent text-accent-foreground flex items-center justify-center font-bold mb-2">
                    2
                  </div>
                  <h4 className="font-medium mb-1">Planning</h4>
                  <p className="text-muted-foreground">System decides which agents are needed</p>
                </div>
                <div className="flex flex-col items-center text-center p-3 rounded-lg bg-background border">
                  <div className="w-8 h-8 rounded-full bg-accent text-accent-foreground flex items-center justify-center font-bold mb-2">
                    3
                  </div>
                  <h4 className="font-medium mb-1">Execution</h4>
                  <p className="text-muted-foreground">Agents complete tasks and share results</p>
                </div>
                <div className="flex flex-col items-center text-center p-3 rounded-lg bg-background border">
                  <div className="w-8 h-8 rounded-full bg-accent text-accent-foreground flex items-center justify-center font-bold mb-2">
                    4
                  </div>
                  <h4 className="font-medium mb-1">Aggregation</h4>
                  <p className="text-muted-foreground">System combines results into final answer</p>
                </div>
                <div className="flex flex-col items-center text-center p-3 rounded-lg bg-background border">
                  <div className="w-8 h-8 rounded-full bg-accent text-accent-foreground flex items-center justify-center font-bold mb-2">
                    5
                  </div>
                  <h4 className="font-medium mb-1">Visibility</h4>
                  <p className="text-muted-foreground">See progress updates for each agent</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {connectionError && (
          <div className="mb-6">
            <ErrorDisplay
              error={connectionError}
              type="connection"
              onRetry={retryExecution}
              onDismiss={() => stopExecution()}
              isRetrying={isRetrying}
              retryCount={retryCount}
            />
          </div>
        )}

        <Card className="mb-8 border-2 border-accent/30 shadow-lg">
          <CardHeader className="bg-accent/5">
            <CardTitle className="text-balance flex items-center gap-2">
              <Send className="h-5 w-5 text-accent" />
              Step 1: Enter Your Business Request
            </CardTitle>
            <CardDescription className="text-base">
              Describe your business task in plain language. Our AI agents will automatically break it down, assign
              specialized agents, and execute it for you with real-time progress tracking.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-6">
            <div className="space-y-2">
              <label htmlFor="business-request" className="text-sm font-medium text-foreground">
                Business Request *
              </label>
              <Textarea
                id="business-request"
                placeholder="Example: Analyze our Q3 sales data and create a performance dashboard with key metrics showing revenue trends, top-performing products, and customer acquisition costs..."
                value={request}
                onChange={(e) => {
                  setRequest(e.target.value)
                  if (inputError) {
                    const validation = validateInput(e.target.value)
                    setInputError(validation)
                  }
                }}
                className={`min-h-[140px] resize-none text-base ${inputError ? "border-destructive" : "border-accent/30 focus:border-accent"}`}
                disabled={isSubmitting || execution?.status === "executing"}
              />
              <div className="flex justify-between items-center text-sm text-muted-foreground">
                <span>{request.length}/2000 characters</span>
                {request.length > 500 && (
                  <span className="text-amber-600 flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    Consider breaking down complex requests
                  </span>
                )}
              </div>

              {inputError && <ErrorDisplay error={inputError} type="validation" onDismiss={() => setInputError("")} />}
            </div>

            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => setShowExamples(!showExamples)} className="text-xs">
                <Lightbulb className="mr-1 h-3 w-3" />
                {showExamples ? "Hide" : "Show"} Examples
              </Button>

              {requestHistory.length > 0 && (
                <Button variant="outline" size="sm" onClick={() => setShowExamples(false)} className="text-xs">
                  <History className="mr-1 h-3 w-3" />
                  Recent ({requestHistory.length})
                </Button>
              )}
            </div>

            {showExamples && (
              <div className="space-y-2 p-4 bg-muted rounded-lg">
                <h4 className="font-medium text-sm">Example Business Requests:</h4>
                <div className="space-y-2">
                  {EXAMPLE_PROMPTS.map((prompt, index) => (
                    <button
                      key={index}
                      onClick={() => handleExampleClick(prompt)}
                      className="text-left text-sm p-3 rounded border bg-background hover:bg-accent/10 hover:border-accent/30 transition-colors w-full"
                      disabled={isSubmitting || execution?.status === "executing"}
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {!showExamples && requestHistory.length > 0 && (
              <div className="space-y-2 p-4 bg-muted rounded-lg">
                <h4 className="font-medium text-sm">Recent Requests:</h4>
                <div className="space-y-2">
                  {requestHistory.map((prevRequest, index) => (
                    <button
                      key={index}
                      onClick={() => setRequest(prevRequest)}
                      className="text-left text-sm p-3 rounded border bg-background hover:bg-accent/10 hover:border-accent/30 transition-colors w-full"
                      disabled={isSubmitting || execution?.status === "executing"}
                    >
                      <div className="truncate">{prevRequest}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-2">
              <Button
                onClick={handleSubmitRequest}
                disabled={!request.trim() || isSubmitting || execution?.status === "executing" || !!inputError}
                className="w-full sm:w-auto bg-accent hover:bg-accent/90 text-accent-foreground font-medium px-8"
                size="lg"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing Request...
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4" />
                    Start Multi-Agent Execution
                  </>
                )}
              </Button>
              {request.trim() && !inputError && (
                <p className="text-xs text-muted-foreground mt-2">
                  Click to begin automated task breakdown and agent assignment
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {execution && (
          <div className="space-y-6">
            {execution.status === "completed" && execution.finalResult ? (
              <ResultsDisplay execution={execution} />
            ) : execution.status === "error" ? (
              <ErrorDisplay
                error={execution.finalResult || "Task execution failed"}
                type="server"
                onRetry={retryExecution}
                isRetrying={isRetrying}
                retryCount={retryCount}
              />
            ) : (
              <>
                <Card className="border-accent/30">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-balance flex items-center gap-2">
                        <Brain className="h-5 w-5 text-accent" />
                        Steps 2-5: Multi-Agent Task Execution
                      </CardTitle>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={execution.status === "completed" ? "default" : "secondary"}
                          className="bg-accent text-accent-foreground"
                        >
                          {execution.status.charAt(0).toUpperCase() + execution.status.slice(1)}
                        </Badge>
                        {execution.status === "executing" && (
                          <Badge variant="outline" className="text-xs animate-pulse border-accent text-accent">
                            <Clock className="mr-1 h-3 w-3" />
                            Live Progress
                          </Badge>
                        )}
                      </div>
                    </div>
                    <CardDescription className="text-pretty text-base">
                      <strong>Request:</strong> {execution.request}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between text-sm font-medium">
                        <span>Overall Progress</span>
                        <span>{Math.round(execution.overallProgress)}%</span>
                      </div>
                      <Progress value={execution.overallProgress} className="h-3 transition-all duration-300" />
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>{execution.agents.length} specialized agents assigned</span>
                        <span>Started {execution.startTime.toLocaleTimeString()}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {execution.agents.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                      <Clock className="h-5 w-5 text-accent" />
                      Agent Progress & Results
                    </h3>
                    {execution.agents.map((agent, index) => (
                      <div key={agent.id}>
                        {agent.status === "error" ? (
                          <AgentErrorCard
                            agentName={agent.name}
                            agentTask={agent.task}
                            error={agent.error || "Unknown error occurred"}
                            onRetry={() => retryAgent(agent.id)}
                          />
                        ) : (
                          <Card className="border-l-4 border-l-accent/50">
                            <CardContent className="pt-6">
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-3">
                                  {getStatusIcon(agent.status)}
                                  <div>
                                    <p className="font-medium">{agent.name}</p>
                                    <p className="text-sm text-muted-foreground">{agent.task}</p>
                                    <div className="flex flex-wrap gap-1 mt-1">
                                      {agent.capabilities.slice(0, 2).map((capability) => (
                                        <Badge key={capability.id} variant="outline" className="text-xs">
                                          {capability.name}
                                        </Badge>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                                <Badge variant={getStatusColor(agent.status)}>{agent.status}</Badge>
                              </div>

                              {agent.status === "running" && (
                                <div className="ml-7">
                                  <div className="flex justify-between text-xs mb-1">
                                    <span>Progress</span>
                                    <span>{Math.round(agent.progress)}%</span>
                                  </div>
                                  <Progress value={agent.progress} className="h-1 transition-all duration-200" />
                                </div>
                              )}

                              {agent.result && (
                                <div className="ml-7 mt-2 animate-in slide-in-from-left-2 duration-300">
                                  <p className="text-sm text-green-600 bg-green-50 p-2 rounded">{agent.result}</p>
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        )}
                        {index < execution.agents.length - 1 && <Separator className="my-4" />}
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
