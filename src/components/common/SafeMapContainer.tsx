"use client"

import * as React from "react"
import {
  LeafletContext,
  createLeafletContext,
  type LeafletContextInterface,
} from "@react-leaflet/core"
import {
  Map as LeafletMap,
  type FitBoundsOptions,
  type LatLngBoundsExpression,
  type MapOptions,
} from "leaflet"

export interface SafeMapContainerProps extends MapOptions {
  bounds?: LatLngBoundsExpression
  boundsOptions?: FitBoundsOptions
  children?: React.ReactNode
  className?: string
  id?: string
  placeholder?: React.ReactNode
  style?: React.CSSProperties
  whenReady?: () => void
}

type LeafletMapInternal = LeafletMap & {
  _panes?: Record<string, HTMLElement>
}

type LeafletElementInternal = HTMLDivElement & {
  _leaflet_id?: number
}

/**
 * React 19 / Activity-safe replacement for react-leaflet's MapContainer.
 * Preserves the Leaflet instance across Activity hide/show reconnects and
 * destroys it only when the container leaves the DOM.
 */
export const SafeMapContainer = React.forwardRef<LeafletMap, SafeMapContainerProps>(
  function SafeMapContainer(
    {
      bounds,
      boundsOptions,
      center,
      children,
      className,
      id,
      placeholder,
      style,
      whenReady,
      zoom,
      ...options
    },
    forwardedRef,
  ) {
    const containerRef = React.useRef<HTMLDivElement>(null)
    const mapRef = React.useRef<LeafletMap | null>(null)
    const observerRef = React.useRef<MutationObserver | null>(null)
    const [context, setContext] = React.useState<LeafletContextInterface | null>(null)

    const initialConfigRef = React.useRef({
      bounds,
      boundsOptions,
      center,
      whenReady,
      zoom,
      options,
    })

    React.useImperativeHandle(forwardedRef, () => mapRef.current as LeafletMap, [])

    React.useEffect(() => {
      const node = containerRef.current as LeafletElementInternal | null
      if (!node) return

      observerRef.current?.disconnect()
      observerRef.current = null

      const existing = mapRef.current as LeafletMapInternal | null
      const isAlive = Boolean(existing?._panes?.tilePane)

      if (!isAlive) {
        if (existing) {
          existing.remove()
          mapRef.current = null
        }
        if ("_leaflet_id" in node) {
          delete node._leaflet_id
        }

        const cfg = initialConfigRef.current
        const map = new LeafletMap(node, cfg.options)
        mapRef.current = map
        if (cfg.center != null && cfg.zoom != null) {
          map.setView(cfg.center, cfg.zoom)
        } else if (cfg.bounds != null) {
          map.fitBounds(cfg.bounds, cfg.boundsOptions)
        }
        if (cfg.whenReady != null) {
          map.whenReady(cfg.whenReady)
        }
        setContext(createLeafletContext(map))
      } else if (existing) {
        // Reconnected from Activity display:none; recalculate tile viewport dimensions
        requestAnimationFrame(() => {
          if (mapRef.current === existing && node.isConnected) {
            existing.invalidateSize()
          }
        })
      }

      return () => {
        const activeMap = mapRef.current
        if (!activeMap) return

        // Defer teardown so React Activity / StrictMode reconnects keep a live map
        queueMicrotask(() => {
          if (!node.isConnected) {
            if (mapRef.current === activeMap) {
              activeMap.remove()
              mapRef.current = null
              setContext(null)
            }
            return
          }

          observerRef.current?.disconnect()
          const observer = new MutationObserver(() => {
            if (!node.isConnected) {
              observer.disconnect()
              observerRef.current = null
              if (mapRef.current === activeMap) {
                activeMap.remove()
                mapRef.current = null
              }
            }
          })
          observer.observe(document.body, { childList: true, subtree: true })
          observerRef.current = observer
        })
      }
    }, [])

    const contents = context ? (
      <LeafletContext.Provider value={context}>{children}</LeafletContext.Provider>
    ) : (
      (placeholder ?? null)
    )

    return (
      <div ref={containerRef} className={className} id={id} style={style}>
        {contents}
      </div>
    )
  },
)
