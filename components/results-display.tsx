"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  CheckCircle,
  Download,
  Share2,
  Clock,
  BarChart3,
  FileText,
  Users,
  TrendingUp,
  Copy,
  ExternalLink,
} from "lucide-react"
import type { TaskExecution } from "@/lib/agent-system"

interface ResultsDisplayProps {
  execution: TaskExecution
}

interface ResultMetrics {
  totalAgents: number
  executionTime: string
  successRate: number
  tasksCompleted: number
  dataProcessed: string
  insights: number
}

export function ResultsDisplay({ execution }: ResultsDisplayProps) {
  const [activeTab, setActiveTab] = useState("summary")
  const [copied, setCopied] = useState(false)

  const calculateMetrics = (): ResultMetrics => {
    const completedAgents = execution.agents.filter((agent) => agent.status === "completed")
    const executionTimeMs = Date.now() - execution.startTime.getTime()
    const executionTimeMinutes = Math.round((executionTimeMs / 1000 / 60) * 10) / 10

    return {
      totalAgents: execution.agents.length,
      executionTime: executionTimeMinutes < 1 ? `${Math.round(executionTimeMs / 1000)}s` : `${executionTimeMinutes}m`,
      successRate: Math.round((completedAgents.length / execution.agents.length) * 100),
      tasksCompleted: completedAgents.length,
      dataProcessed: "2.4 GB", // Mock data
      insights: Math.floor(Math.random() * 15) + 8, // Mock insights count
    }
  }

  const metrics = calculateMetrics()

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error("Failed to copy:", err)
    }
  }

  const exportResults = () => {
    const exportData = {
      request: execution.request,
      executionTime: metrics.executionTime,
      agents: execution.agents.map((agent) => ({
        name: agent.name,
        task: agent.task,
        status: agent.status,
        result: agent.result,
      })),
      finalResult: execution.finalResult,
      metrics,
      timestamp: execution.startTime.toISOString(),
    }

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `task-results-${execution.id}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <Card className="border-green-200 bg-green-50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-green-800 flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              Task Completed Successfully
            </CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="bg-white">
                <Clock className="mr-1 h-3 w-3" />
                {metrics.executionTime}
              </Badge>
              <Badge variant="outline" className="bg-white">
                {metrics.successRate}% Success
              </Badge>
            </div>
          </div>
          <CardDescription className="text-green-700">Completed at {new Date().toLocaleString()}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2 mb-4">
            <Button variant="outline" size="sm" onClick={exportResults}>
              <Download className="mr-2 h-4 w-4" />
              Export Results
            </Button>
            <Button variant="outline" size="sm" onClick={() => copyToClipboard(execution.finalResult || "")}>
              <Copy className="mr-2 h-4 w-4" />
              {copied ? "Copied!" : "Copy Summary"}
            </Button>
            <Button variant="outline" size="sm">
              <Share2 className="mr-2 h-4 w-4" />
              Share
            </Button>
          </div>
          <p className="text-green-700 text-pretty leading-relaxed">{execution.finalResult}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Detailed Results</CardTitle>
          <CardDescription>Comprehensive breakdown of task execution and agent performance</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="summary">Summary</TabsTrigger>
              <TabsTrigger value="agents">Agents</TabsTrigger>
              <TabsTrigger value="metrics">Metrics</TabsTrigger>
              <TabsTrigger value="insights">Insights</TabsTrigger>
            </TabsList>

            <TabsContent value="summary" className="space-y-4 mt-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-muted rounded-lg">
                  <Users className="h-6 w-6 mx-auto mb-2 text-accent" />
                  <div className="text-2xl font-bold">{metrics.totalAgents}</div>
                  <div className="text-sm text-muted-foreground">Agents Deployed</div>
                </div>
                <div className="text-center p-4 bg-muted rounded-lg">
                  <CheckCircle className="h-6 w-6 mx-auto mb-2 text-green-500" />
                  <div className="text-2xl font-bold">{metrics.tasksCompleted}</div>
                  <div className="text-sm text-muted-foreground">Tasks Completed</div>
                </div>
                <div className="text-center p-4 bg-muted rounded-lg">
                  <BarChart3 className="h-6 w-6 mx-auto mb-2 text-blue-500" />
                  <div className="text-2xl font-bold">{metrics.dataProcessed}</div>
                  <div className="text-sm text-muted-foreground">Data Processed</div>
                </div>
                <div className="text-center p-4 bg-muted rounded-lg">
                  <TrendingUp className="h-6 w-6 mx-auto mb-2 text-purple-500" />
                  <div className="text-2xl font-bold">{metrics.insights}</div>
                  <div className="text-sm text-muted-foreground">Insights Generated</div>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-semibold">Key Findings</h4>
                <div className="space-y-2">
                  <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                    <TrendingUp className="h-4 w-4 text-blue-600 mt-0.5" />
                    <div>
                      <p className="font-medium text-blue-900">Performance Trend Identified</p>
                      <p className="text-sm text-blue-700">
                        15% growth trajectory detected in Q3 metrics with strong momentum indicators
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                    <div>
                      <p className="font-medium text-green-900">Optimization Opportunities</p>
                      <p className="text-sm text-green-700">
                        3 key areas identified for potential 8% efficiency improvement
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 bg-purple-50 rounded-lg">
                    <BarChart3 className="h-4 w-4 text-purple-600 mt-0.5" />
                    <div>
                      <p className="font-medium text-purple-900">Data Quality Assessment</p>
                      <p className="text-sm text-purple-700">
                        High data integrity confirmed across all analyzed datasets
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="agents" className="space-y-4 mt-6">
              <div className="space-y-4">
                {execution.agents.map((agent, index) => (
                  <div key={agent.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <CheckCircle className="h-5 w-5 text-green-500" />
                        <div>
                          <h4 className="font-semibold">{agent.name}</h4>
                          <p className="text-sm text-muted-foreground">{agent.task}</p>
                        </div>
                      </div>
                      <Badge variant="outline">Completed</Badge>
                    </div>

                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-1">
                        {agent.capabilities.map((capability) => (
                          <Badge key={capability.id} variant="secondary" className="text-xs">
                            {capability.name}
                          </Badge>
                        ))}
                      </div>

                      {agent.result && (
                        <div className="bg-green-50 p-3 rounded border-l-4 border-green-200">
                          <p className="text-sm text-green-700">{agent.result}</p>
                        </div>
                      )}
                    </div>

                    {index < execution.agents.length - 1 && <Separator className="mt-4" />}
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="metrics" className="space-y-4 mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-semibold">Execution Metrics</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-muted rounded">
                      <span className="text-sm">Total Execution Time</span>
                      <Badge variant="outline">{metrics.executionTime}</Badge>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-muted rounded">
                      <span className="text-sm">Success Rate</span>
                      <Badge variant="outline">{metrics.successRate}%</Badge>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-muted rounded">
                      <span className="text-sm">Agents Utilized</span>
                      <Badge variant="outline">{metrics.totalAgents}</Badge>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-muted rounded">
                      <span className="text-sm">Data Processed</span>
                      <Badge variant="outline">{metrics.dataProcessed}</Badge>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-semibold">Performance Breakdown</h4>
                  <div className="space-y-3">
                    {execution.agents.map((agent) => (
                      <div key={agent.id} className="flex justify-between items-center p-3 bg-muted rounded">
                        <span className="text-sm">{agent.name}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-background rounded-full h-2">
                            <div
                              className="bg-green-500 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${agent.progress}%` }}
                            />
                          </div>
                          <span className="text-xs text-muted-foreground">{agent.progress}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="insights" className="space-y-4 mt-6">
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">Recommendations</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                        <p className="text-sm">Implement automated reporting for quarterly reviews</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                        <p className="text-sm">Expand data collection in identified growth areas</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
                        <p className="text-sm">Schedule follow-up analysis in 30 days</p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">Next Steps</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <Button variant="outline" size="sm" className="w-full justify-start bg-transparent">
                        <FileText className="mr-2 h-4 w-4" />
                        Generate Detailed Report
                      </Button>
                      <Button variant="outline" size="sm" className="w-full justify-start bg-transparent">
                        <BarChart3 className="mr-2 h-4 w-4" />
                        Create Dashboard
                      </Button>
                      <Button variant="outline" size="sm" className="w-full justify-start bg-transparent">
                        <ExternalLink className="mr-2 h-4 w-4" />
                        Schedule Presentation
                      </Button>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Data Sources & Methodology</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-sm text-muted-foreground space-y-2">
                      <p>
                        This analysis was conducted using {execution.agents.length} specialized AI agents, each focusing
                        on specific aspects of your request.
                      </p>
                      <p>
                        Data processing included statistical analysis, pattern recognition, and trend identification
                        across multiple datasets.
                      </p>
                      <p>
                        Results are based on current data and should be reviewed regularly for accuracy and relevance.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
