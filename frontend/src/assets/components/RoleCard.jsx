export default function RoleCard({ icon: Icon, title, description }) {
  return (
    <div
      className="
        bg-white
        border border-gray-200
        rounded-2xl
        p-8
        transition
        hover:border-[var(--royal-blue)]
      "
    >
      {/* ICON */}
      <div className="mb-6">
        <div className="w-11 h-11 flex items-center justify-center rounded-xl bg-[var(--background)]">
          <Icon size={22} className="text-[var(--royal-blue)]" />
        </div>
      </div>

      {/* TITLE */}
      <h3 className="text-lg font-semibold text-[var(--navy)] mb-2">
        {title}
      </h3>

      {/* DESCRIPTION */}
      <p className="text-sm text-gray-600 leading-relaxed">
        {description}
      </p>
    </div>
  )
}
