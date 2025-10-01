import { Badge } from "@/components/ui/badge"
import { Wifi, WifiOff, AlertCircle } from "lucide-react"

interface ConnectionStatusProps {
  isConnected: boolean
  error?: string | null
}

export function ConnectionStatus({ isConnected, error }: ConnectionStatusProps) {
  if (error) {
    return (
      <Badge variant="destructive" className="animate-pulse">
        <AlertCircle className="mr-1 h-3 w-3" />
        {error}
      </Badge>
    )
  }

  if (isConnected) {
    return (
      <Badge variant="default" className="bg-green-500 text-white">
        <Wifi className="mr-1 h-3 w-3" />
        Live Updates
      </Badge>
    )
  }

  return (
    <Badge variant="secondary">
      <WifiOff className="mr-1 h-3 w-3" />
      Disconnected
    </Badge>
  )
}
