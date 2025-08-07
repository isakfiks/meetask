'use client'

import { useState } from 'react'
import { Wand2, Copy, Check, AlertCircle } from 'lucide-react'
import { Task } from '@/app/page'

interface TranscriptDisplayProps {
  transcript: string
  onTasksExtracted: (tasks: Task[]) => void
}

export function TranscriptDisplay({ transcript, onTasksExtracted }: TranscriptDisplayProps) {
  const [editedTranscript, setEditedTranscript] = useState(transcript)
  const [isExtracting, setIsExtracting] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const extractTasks = async () => {
    if (!editedTranscript.trim()) {
      setError('Please provide a transcript to extract tasks from.')
      return
    }

    setIsExtracting(true)
    setError('')

    try {
      const response = await fetch('/api/extract-tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ transcript: editedTranscript }),
      })

      if (!response.ok) {
        throw new Error('Failed to extract tasks')
      }

      const data = await response.json()
      
      if (data.tasks && Array.isArray(data.tasks)) {
        const formattedTasks: Task[] = data.tasks.map((task: any) => ({
          id: crypto.randomUUID(),
          title: task.title || 'Untitled Task',
          description: task.description || '',
          priority: task.priority || 'medium',
          assignee: task.assignee || '',
          deadline: task.deadline || '',
          status: 'pending',
          notes: '',
          createdAt: new Date().toISOString(),
        }))
        
        onTasksExtracted(formattedTasks)
      } else {
        throw new Error('No tasks found in the response')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to extract tasks')
    } finally {
      setIsExtracting(false)
    }
  }

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(editedTranscript)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy text:', err)
    }
  }

  if (transcript !== editedTranscript && transcript) {
    setEditedTranscript(transcript)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        </div>
      )}

      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold text-gray-900">Meeting Transcript</h3>
          <button
            onClick={copyToClipboard}
            className="flex items-center space-x-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors text-gray-700"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>

        <div className="relative">
          <textarea
            value={editedTranscript}
            onChange={(e) => setEditedTranscript(e.target.value)}
            placeholder="Your meeting transcript will appear here. You can edit it before extracting tasks."
            className="w-full h-80 p-4 bg-gray-50 border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all text-gray-700 leading-relaxed"
          />
        </div>

        <div className="text-center">
          <button
            onClick={extractTasks}
            disabled={isExtracting || !editedTranscript.trim()}
            className="bg-gray-900 hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            <div className="flex items-center space-x-2">
              {isExtracting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Extracting Tasks...</span>
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4" />
                  <span>Extract Tasks with AI</span>
                </>
              )}
            </div>
          </button>
        </div>
      </div>
    </div>
  )
}
