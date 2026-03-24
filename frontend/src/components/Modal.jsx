import { X, AlertCircle, CheckCircle, AlertTriangle, Info } from "lucide-react"

export default function Modal({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  message, 
  type = "info", // info, success, warning, danger, confirm
  confirmText = "OK",
  cancelText = "Cancel",
  showCancel = false,
  icon: CustomIcon,
  children
}) {
  if (!isOpen) return null

  const getIcon = () => {
    if (CustomIcon) return <CustomIcon size={24} className="text-white" />
    
    switch (type) {
      case "success":
        return <CheckCircle size={24} className="text-white" />
      case "warning":
        return <AlertTriangle size={24} className="text-white" />
      case "danger":
        return <AlertCircle size={24} className="text-white" />
      case "confirm":
        return <AlertCircle size={24} className="text-white" />
      default:
        return <Info size={24} className="text-white" />
    }
  }

  const getIconBgColor = () => {
    switch (type) {
      case "success":
        return "bg-[var(--mint-green)]"
      case "warning":
        return "bg-[var(--soft-orange)]"
      case "danger":
        return "bg-red-500"
      case "confirm":
        return "bg-[var(--royal-blue)]"
      default:
        return "bg-[var(--royal-blue)]"
    }
  }

  const getConfirmButtonColor = () => {
    switch (type) {
      case "danger":
        return "bg-red-500 hover:bg-red-600"
      case "warning":
        return "bg-[var(--soft-orange)] hover:bg-[var(--soft-orange)]/90"
      default:
        return "bg-[var(--navy)] hover:bg-[var(--navy)]/90"
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-8 relative animate-fadeIn">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X size={20} />
        </button>

        {/* Icon and Title */}
        <div className="flex items-center gap-3 mb-4">
          <div className={`w-12 h-12 rounded-xl ${getIconBgColor()} flex items-center justify-center flex-shrink-0`}>
            {getIcon()}
          </div>
          <h2 className="text-xl font-bold text-[var(--navy)]">{title}</h2>
        </div>

        {/* Message or Custom Content */}
        <div className="mb-6">
          {children || (
            <p className="text-gray-600 text-sm leading-relaxed">{message}</p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          {showCancel && (
            <button
              onClick={onClose}
              className="flex-1 h-11 rounded-lg font-medium text-gray-700 border border-gray-300 hover:bg-gray-50 transition-colors"
            >
              {cancelText}
            </button>
          )}
          <button
            onClick={() => {
              if (onConfirm) onConfirm()
              onClose()
            }}
            className={`${showCancel ? 'flex-1' : 'w-full'} h-11 rounded-lg font-semibold text-white ${getConfirmButtonColor()} transition-colors`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  )
}
