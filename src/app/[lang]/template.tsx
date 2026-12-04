import * as React from "react"

// Applies a subtle, GPU-composited entrance animation on route navigation
export default function LangTemplate({ children }: { children: React.ReactNode }) {
  return <div className="flex-1 flex flex-col animate-page-enter">{children}</div>
}
