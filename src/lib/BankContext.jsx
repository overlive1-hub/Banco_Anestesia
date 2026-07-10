import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { getBank, loadProgress, saveProgress } from './storage'

const BankContext = createContext(null)

export function BankProvider({ children }) {
  const [bank, setBank] = useState(null)
  const [fromCache, setFromCache] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [progress, setProgressState] = useState(() => loadProgress())

  const reload = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await getBank()
      setBank(result.bank)
      setFromCache(result.fromCache)
    } catch (err) {
      setError(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  const setProgress = useCallback((updater) => {
    setProgressState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      saveProgress(next)
      return next
    })
  }, [])

  return (
    <BankContext.Provider
      value={{ bank, progress, setProgress, reload, loading, error, fromCache }}
    >
      {children}
    </BankContext.Provider>
  )
}

export function useBank() {
  const ctx = useContext(BankContext)
  if (!ctx) throw new Error('useBank debe usarse dentro de <BankProvider>')
  return ctx
}
