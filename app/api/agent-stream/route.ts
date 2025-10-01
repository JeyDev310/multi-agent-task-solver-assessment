import type { NextRequest } from "next/server"
import { AgentOrchestrator } from "@/lib/agent-system"

export async function POST(request: NextRequest) {
  try {
    const { request: userRequest } = await request.json()

    if (!userRequest || typeof userRequest !== "string") {
      return new Response(JSON.stringify({ error: "Invalid request format" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      })
    }

    if (userRequest.trim().length === 0) {
      return new Response(JSON.stringify({ error: "Request cannot be empty" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      })
    }

    if (userRequest.length > 2000) {
      return new Response(JSON.stringify({ error: "Request too long. Maximum 2000 characters allowed." }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      })
    }

    const encoder = new TextEncoder()
    const orchestrator = AgentOrchestrator.getInstance()

    const stream = new ReadableStream({
      start(controller) {
        try {
          const agents = orchestrator.analyzeRequest(userRequest)

          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({
                type: "agents_assigned",
                agents: agents.map((agent) => ({
                  ...agent,
                  status: "idle",
                })),
              })}\n\n`,
            ),
          )

          orchestrator.executeAgents(
            agents,
            (updatedAgents) => {
              updatedAgents.forEach((agent) => {
                if (agent.status === "running") {
                  controller.enqueue(
                    encoder.encode(
                      `data: ${JSON.stringify({
                        type: "agent_started",
                        agentId: agent.id,
                        timestamp: new Date().toISOString(),
                      })}\n\n`,
                    ),
                  )
                }

                if (agent.progress > 0) {
                  controller.enqueue(
                    encoder.encode(
                      `data: ${JSON.stringify({
                        type: "agent_progress",
                        agentId: agent.id,
                        progress: Math.round(agent.progress),
                        timestamp: new Date().toISOString(),
                      })}\n\n`,
                    ),
                  )
                }

                if (agent.status === "completed" && agent.result) {
                  controller.enqueue(
                    encoder.encode(
                      `data: ${JSON.stringify({
                        type: "agent_completed",
                        agentId: agent.id,
                        result: agent.result,
                        timestamp: new Date().toISOString(),
                      })}\n\n`,
                    ),
                  )
                }

                if (agent.status === "error" && agent.error) {
                  controller.enqueue(
                    encoder.encode(
                      `data: ${JSON.stringify({
                        type: "agent_error",
                        agentId: agent.id,
                        error: agent.error,
                        timestamp: new Date().toISOString(),
                      })}\n\n`,
                    ),
                  )
                }
              })
            },
            (finalResult) => {
              controller.enqueue(
                encoder.encode(
                  `data: ${JSON.stringify({
                    type: "task_completed",
                    result: finalResult,
                    timestamp: new Date().toISOString(),
                  })}\n\n`,
                ),
              )
              controller.close()
            },
          )
        } catch (error) {
          console.error("Stream initialization error:", error)
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({
                type: "task_error",
                error: "Failed to initialize task execution",
                timestamp: new Date().toISOString(),
              })}\n\n`,
            ),
          )
          controller.close()
        }
      },
      cancel() {
        console.log("Stream cancelled by client")
      },
    })

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST",
        "Access-Control-Allow-Headers": "Content-Type",
      },
    })
  } catch (error) {
    console.error("API route error:", error)
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Internal server error",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    )
  }
}
