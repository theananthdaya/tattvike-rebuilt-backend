import * as React from "react"
import { useDeviceType } from "./useDeviceType"

// Legacy mobile breakpoint for backward compatibility
const MOBILE_BREAKPOINT = 768

export function useIsMobile() {
  const { isMobile } = useDeviceType()
  
  // For backward compatibility, also check the old breakpoint
  const [legacyIsMobile, setLegacyIsMobile] = React.useState<boolean | undefined>(undefined)

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
    const onChange = () => {
      setLegacyIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    }
    mql.addEventListener("change", onChange)
    setLegacyIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    return () => mql.removeEventListener("change", onChange)
  }, [])

  // Use new device detection as primary, fallback to legacy
  return isMobile || !!legacyIsMobile
}
