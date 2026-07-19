'use client'

import { useAppStore } from '@/lib/store'
import { Download, Loader } from 'lucide-react'
import { useState } from 'react'
import { generateProjectZip, downloadBlob } from '@/lib/export'

export function ExportButton() {
  const { artifacts, currentGeneration, currentSession } = useAppStore()
  const [isExporting, setIsExporting] = useState(false)

  const handleExport = async () => {
    if (artifacts.length === 0 || !currentSession) return

    setIsExporting(true)
    try {
      const blob = await generateProjectZip(
        artifacts,
        currentSession.title
      )
      const filename = `${currentSession.title
        .toLowerCase()
        .replace(/\s+/g, '-')}-${new Date().getTime()}.zip`
      downloadBlob(blob, filename)
    } catch (error) {
      console.error('Failed to export:', error)
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <button
      onClick={handleExport}
      disabled={artifacts.length === 0 || isExporting}
      className="flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 transition disabled:opacity-50"
    >
      {isExporting ? (
        <>
          <Loader className="h-4 w-4 animate-spin" />
          Exporting...
        </>
      ) : (
        <>
          <Download className="h-4 w-4" />
          Export as ZIP
        </>
      )}
    </button>
  )
}
