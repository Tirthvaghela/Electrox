import { useState, useEffect } from "react"
import { Clock, Calendar } from "lucide-react"

export default function ElectionTimer({ startDate, endDate, status }) {
  const [timeLeft, setTimeLeft] = useState("")
  const [phase, setPhase] = useState("") // "upcoming", "active", "ended"

  useEffect(() => {
    // Don't show timer for draft elections
    if (status === "draft") {
      return
    }

    const calculateTimeLeft = () => {
      const now = new Date()
      const start = new Date(startDate)
      const end = new Date(endDate)

      // If status is "active", always show countdown to end date
      if (status === "active") {
        setPhase("active")
        const diff = end - now
        if (diff > 0) {
          setTimeLeft(formatTimeDiff(diff))
        } else {
          setTimeLeft("Ending soon")
        }
      } else if (now < start) {
        // Election hasn't started yet
        setPhase("upcoming")
        const diff = start - now
        setTimeLeft(formatTimeDiff(diff))
      } else if (now >= start && now < end) {
        // Election is active
        setPhase("active")
        const diff = end - now
        setTimeLeft(formatTimeDiff(diff))
      } else {
        // Election has ended
        setPhase("ended")
        setTimeLeft("Ended")
      }
    }

    calculateTimeLeft()
    const interval = setInterval(calculateTimeLeft, 1000)

    return () => clearInterval(interval)
  }, [startDate, endDate, status])

  const formatTimeDiff = (milliseconds) => {
    const seconds = Math.floor(milliseconds / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)

    if (days > 0) {
      return `${days}d ${hours % 24}h ${minutes % 60}m`
    } else if (hours > 0) {
      return `${hours}h ${minutes % 60}m ${seconds % 60}s`
    } else if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`
    } else {
      return `${seconds}s`
    }
  }

  const getPhaseColor = () => {
    switch (phase) {
      case "upcoming":
        return "bg-blue-100 text-blue-700 border-blue-200"
      case "active":
        return "bg-green-100 text-green-700 border-green-200"
      case "ended":
        return "bg-gray-100 text-gray-700 border-gray-200"
      default:
        return "bg-gray-100 text-gray-700 border-gray-200"
    }
  }

  const getPhaseText = () => {
    switch (phase) {
      case "upcoming":
        return "Starts in"
      case "active":
        return "Ends in"
      case "ended":
        return "Ended"
      default:
        return ""
    }
  }

  const getPhaseIcon = () => {
    switch (phase) {
      case "upcoming":
        return <Calendar size={14} />
      case "active":
        return <Clock size={14} />
      case "ended":
        return <Calendar size={14} />
      default:
        return <Clock size={14} />
    }
  }

  // Don't render anything for draft elections or if status is closed
  if (status === "draft" || status === "closed") {
    return null
  }

  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold border ${getPhaseColor()}`}>
      {getPhaseIcon()}
      <span>{getPhaseText()}: {timeLeft}</span>
    </div>
  )
}
