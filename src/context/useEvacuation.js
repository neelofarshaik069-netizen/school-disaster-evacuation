import { createContext, useContext } from 'react'

export const EvacuationContext = createContext(null)

/**
 * Hook for accessing live emergency simulation state, routes, hazards, and actions.
 */
export function useEvacuation() {
  const ctx = useContext(EvacuationContext)
  if (!ctx) {
    throw new Error('useEvacuation must be used inside EvacuationProvider')
  }
  return ctx
}
