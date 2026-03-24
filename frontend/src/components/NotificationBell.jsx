import { useState, useEffect } from "react"
import { Bell, X, Check } from "lucide-react"

export default function NotificationBell({ userEmail }) {
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [showDropdown, setShowDropdown] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (userEmail) {
      fetchUnreadCount()
      // Poll for new notifications every 30 seconds
      const interval = setInterval(fetchUnreadCount, 30000)
      return () => clearInterval(interval)
    }
  }, [userEmail])

  const fetchUnreadCount = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/notifications/unread-count?email=${userEmail}`)
      const data = await res.json()
      if (res.ok) {
        setUnreadCount(data.unread_count)
      }
    } catch (err) {
      console.error("Error fetching unread count:", err)
    }
  }

  const fetchNotifications = async () => {
    setLoading(true)
    try {
      const res = await fetch(`http://localhost:5000/api/notifications/my-notifications?email=${userEmail}`)
      const data = await res.json()
      if (res.ok) {
        setNotifications(data.notifications)
        setUnreadCount(data.unread_count)
      }
    } catch (err) {
      console.error("Error fetching notifications:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleBellClick = () => {
    setShowDropdown(!showDropdown)
    if (!showDropdown) {
      fetchNotifications()
    }
  }

  const markAsRead = async (notificationId) => {
    try {
      await fetch(`http://localhost:5000/api/notifications/mark-read/${notificationId}`, {
        method: "PUT"
      })
      fetchNotifications()
    } catch (err) {
      console.error("Error marking as read:", err)
    }
  }

  const markAllAsRead = async () => {
    try {
      await fetch("http://localhost:5000/api/notifications/mark-all-read", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email: userEmail })
      })
      fetchNotifications()
    } catch (err) {
      console.error("Error marking all as read:", err)
    }
  }

  const deleteNotification = async (notificationId) => {
    try {
      await fetch(`http://localhost:5000/api/notifications/delete/${notificationId}`, {
        method: "DELETE"
      })
      fetchNotifications()
    } catch (err) {
      console.error("Error deleting notification:", err)
    }
  }

  const getNotificationIcon = (type) => {
    switch (type) {
      case "success":
        return "✅"
      case "warning":
        return "⚠️"
      case "error":
        return "❌"
      default:
        return "ℹ️"
    }
  }

  const formatTime = (dateString) => {
    const date = new Date(dateString)
    const now = new Date()
    const diff = now - date
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 1) return "Just now"
    if (minutes < 60) return `${minutes}m ago`
    if (hours < 24) return `${hours}h ago`
    return `${days}d ago`
  }

  return (
    <div className="relative">
      <button
        onClick={handleBellClick}
        className="relative p-2 rounded-xl hover:bg-gray-100 transition-colors"
      >
        <Bell size={24} className="text-[#14213D]" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center shadow-lg">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {showDropdown && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setShowDropdown(false)}
          />
          <div className="absolute right-0 mt-2 w-96 bg-white rounded-2xl shadow-2xl border border-gray-200 z-50 max-h-[500px] overflow-hidden flex flex-col">
            <div className="p-4 border-b border-gray-200 flex justify-between items-center">
              <h3 className="font-black text-[#14213D]">Notifications</h3>
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="text-xs text-[#2E5EAA] hover:text-[#14213D] font-bold flex items-center gap-1 transition-colors"
                >
                  <Check size={14} />
                  Mark all read
                </button>
              )}
            </div>

            <div className="overflow-y-auto flex-1">
              {loading ? (
                <div className="p-8 text-center text-gray-500">
                  <div className="w-12 h-12 border-4 border-[#2E5EAA] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="font-medium">Loading...</p>
                </div>
              ) : notifications.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  <Bell size={48} className="mx-auto mb-4 text-gray-300" />
                  <p className="font-medium">No notifications yet</p>
                </div>
              ) : (
                <div>
                  {notifications.map((notif) => (
                    <div
                      key={notif._id}
                      className={`p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                        !notif.read ? "bg-blue-50" : ""
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span className="text-2xl">{getNotificationIcon(notif.type)}</span>
                        <div className="flex-1">
                          <div className="flex justify-between items-start mb-1">
                            <h4 className="font-bold text-sm text-[#14213D]">
                              {notif.title}
                            </h4>
                            <button
                              onClick={() => deleteNotification(notif._id)}
                              className="text-gray-400 hover:text-red-500 transition-colors"
                            >
                              <X size={16} />
                            </button>
                          </div>
                          <p className="text-sm text-gray-600 mb-2 font-medium">{notif.message}</p>
                          <div className="flex justify-between items-center">
                            <span className="text-xs text-gray-500 font-medium">
                              {formatTime(notif.created_at)}
                            </span>
                            {!notif.read && (
                              <button
                                onClick={() => markAsRead(notif._id)}
                                className="text-xs text-[#2E5EAA] hover:text-[#14213D] font-bold transition-colors"
                              >
                                Mark as read
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
