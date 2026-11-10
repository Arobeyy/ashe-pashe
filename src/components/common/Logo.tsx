import * as React from "react"
import { cn } from "@/lib/utils"

export type LogoVariant = "icon" | "full"

export interface LogoProps extends React.SVGProps<SVGSVGElement> {
  variant?: LogoVariant
  monochrome?: boolean
}

// Renders the official ashepashe vector logo in compact or full format
export function Logo({
  variant = "icon",
  monochrome = false,
  className,
  ...props
}: LogoProps) {
  const id = React.useId()
  const pinGradId = `ap-pin-grad-${id}`
  const doorGradId = `ap-door-grad-${id}`

  if (variant === "full") {
    return (
      <svg
        viewBox="0 0 240 60"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={cn("h-8 w-auto shrink-0 select-none", className)}
        role="img"
        aria-label="ashepashe (আশেপাশে)"
        {...props}
      >
        <defs>
          <linearGradient id={pinGradId} x1="10" y1="4" x2="54" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#10B981" />
            <stop offset="55%" stopColor="#059669" />
            <stop offset="100%" stopColor="#047857" />
          </linearGradient>
          <linearGradient id={doorGradId} x1="27" y1="28" x2="37" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
        </defs>

        <g transform="translate(6, 6) scale(0.75)">
          <path
            d="M 32 3 C 44.5 3 54 12.5 54 24.5 C 54 37 42 49 33.6 58.8 C 32.8 59.8 31.2 59.8 30.4 58.8 C 22 49 10 37 10 24.5 C 10 12.5 19.5 3 32 3 Z"
            fill={monochrome ? "currentColor" : `url(#${pinGradId})`}
          />
          <path
            d="M 32 12 L 46.5 24 C 47.2 24.6 46.8 25.5 46 25.5 L 42.5 25.5 L 42.5 39.5 C 42.5 40.9 41.4 42 40 42 L 24 42 C 22.6 42 21.5 40.9 21.5 39.5 L 21.5 25.5 L 18 25.5 C 17.2 25.5 16.8 24.6 17.5 24 L 32 12 Z"
            fill={monochrome ? "var(--background)" : "#FFFFFF"}
          />
          <path
            d="M 27 42 L 27 32.5 C 27 29.7 29.2 27.5 32 27.5 C 34.8 27.5 37 29.7 37 32.5 L 37 42 Z"
            fill={monochrome ? "currentColor" : `url(#${doorGradId})`}
          />
          <circle cx="32" cy="19.5" r="2.8" fill={monochrome ? "currentColor" : "#059669"} />
        </g>

        <text
          x="64"
          y="34"
          fontSize="26"
          fontWeight="700"
          letterSpacing="-0.6"
          className="fill-foreground font-sans"
        >
          ashe
          <tspan className="fill-primary" fill={monochrome ? undefined : "#059669"}>
            pashe
          </tspan>
        </text>
        <text
          x="65"
          y="49"
          fontSize="12"
          fontWeight="500"
          letterSpacing="0.8"
          className="fill-muted-foreground font-sans"
        >
          আশেপাশে
        </text>
      </svg>
    )
  }

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("size-8 shrink-0 select-none", className)}
      role="img"
      aria-label="ashepashe mark"
      {...props}
    >
      <defs>
        <linearGradient id={pinGradId} x1="10" y1="4" x2="54" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="55%" stopColor="#059669" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
        <linearGradient id={doorGradId} x1="27" y1="28" x2="37" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>

      <path
        d="M 32 3 C 44.5 3 54 12.5 54 24.5 C 54 37 42 49 33.6 58.8 C 32.8 59.8 31.2 59.8 30.4 58.8 C 22 49 10 37 10 24.5 C 10 12.5 19.5 3 32 3 Z"
        fill={monochrome ? "currentColor" : `url(#${pinGradId})`}
      />
      <path
        d="M 32 12 L 46.5 24 C 47.2 24.6 46.8 25.5 46 25.5 L 42.5 25.5 L 42.5 39.5 C 42.5 40.9 41.4 42 40 42 L 24 42 C 22.6 42 21.5 40.9 21.5 39.5 L 21.5 25.5 L 18 25.5 C 17.2 25.5 16.8 24.6 17.5 24 L 32 12 Z"
        fill={monochrome ? "var(--background)" : "#FFFFFF"}
      />
      <path
        d="M 27 42 L 27 32.5 C 27 29.7 29.2 27.5 32 27.5 C 34.8 27.5 37 29.7 37 32.5 L 37 42 Z"
        fill={monochrome ? "currentColor" : `url(#${doorGradId})`}
      />
      <circle cx="32" cy="19.5" r="2.8" fill={monochrome ? "currentColor" : "#059669"} />
    </svg>
  )
}
