'use client'

import { useAppStore } from '@/lib/store'
import { Artifact } from '@/lib/types'
import { Copy, Download, Code } from 'lucide-react'
import SyntaxHighlighter from 'react-syntax-highlighter'
import { atomOneDark } from 'react-syntax-highlighter/dist/esm/styles/hljs'
import { useState } from 'react'

export function ArtifactViewer() {
  const { artifacts, selectedArtifact, setSelectedArtifact } = useAppStore()
  const [copied, setCopied] = useState(false)

  if (artifacts.length === 0) {
    return (
      <div className="flex flex-col h-screen bg-card border-l border-border items-center justify-center text-center p-6">
        <Code className="h-8 w-8 text-muted-foreground/50 mb-3" />
        <p className="text-sm text-muted-foreground">
          No artifacts generated yet
        </p>
        <p className="text-xs text-muted-foreground/70 mt-1">
          Run a generation to see generated code files
        </p>
      </div>
    )
  }

  const artifact = selectedArtifact || artifacts[0]

  const handleCopy = () => {
    navigator.clipboard.writeText(artifact.content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownload = () => {
    const element = document.createElement('a')
    element.setAttribute(
      'href',
      'data:text/plain;charset=utf-8,' + encodeURIComponent(artifact.content)
    )
    element.setAttribute('download', artifact.name)
    element.style.display = 'none'
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  return (
    <div className="flex h-screen flex-col border-l border-border bg-card">
      {/* Artifact Tabs */}
      <div className="border-b border-border overflow-x-auto">
        <div className="flex gap-2 px-4 py-2 min-w-min">
          {artifacts.map((art) => (
            <button
              key={art.id}
              onClick={() => setSelectedArtifact(art)}
              className={`whitespace-nowrap rounded-t-lg px-3 py-2 text-xs font-medium transition ${
                artifact.id === art.id
                  ? 'border-b-2 border-primary text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {art.name.split('/').pop()}
            </button>
          ))}
        </div>
      </div>

      {/* File Info */}
      <div className="flex items-center justify-between border-b border-border bg-muted/30 px-4 py-2">
        <div>
          <p className="text-xs font-semibold text-foreground">
            {artifact.name}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {artifact.artifact_type} • {artifact.language}
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleCopy}
            className="rounded p-1.5 hover:bg-muted transition"
            title="Copy to clipboard"
          >
            <Copy className="h-4 w-4 text-muted-foreground" />
          </button>
          <button
            onClick={handleDownload}
            className="rounded p-1.5 hover:bg-muted transition"
            title="Download file"
          >
            <Download className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>
      </div>

      {copied && (
        <div className="bg-green-500/20 text-green-600 px-4 py-2 text-xs">
          Copied to clipboard!
        </div>
      )}

      {/* Code Editor */}
      <div className="flex-1 overflow-auto">
        <SyntaxHighlighter
          language={artifact.language || 'typescript'}
          style={atomOneDark}
          customStyle={{
            margin: 0,
            background: 'transparent',
            fontSize: '12px',
            fontFamily: 'Fira Code, monospace',
            padding: '16px',
            lineHeight: '1.5',
          }}
          showLineNumbers
          wrapLines
        >
          {artifact.content}
        </SyntaxHighlighter>
      </div>
    </div>
  )
}
