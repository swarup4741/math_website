'use client'

import React, { useEffect, useRef, useState } from 'react'

export function CopyButton({ value, label = 'Copy', copiedLabel = 'Copied' }: { value: string; label?: string; copiedLabel?: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout>>()
  useEffect(() => () => clearTimeout(timer.current), [])

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setStatus('copied')
    } catch {
      setStatus('error')
    }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setStatus('idle'), 2500)
  }

  return (
    <button type="button" className="text-button copy-button" onClick={copy} aria-live="polite">
      {status === 'copied' ? copiedLabel : status === 'error' ? 'Could not copy' : label}
    </button>
  )
}

export function PrintButton() {
  return <button type="button" className="text-button" onClick={() => window.print()}>Print / save PDF</button>
}
