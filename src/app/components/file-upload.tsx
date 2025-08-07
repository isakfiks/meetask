'use client'

import { useState, useRef } from 'react'
import { Upload, File, X, AlertCircle } from 'lucide-react'

interface FileUploadProps {
  onTranscriptGenerated: (transcript: string) => void
}

export function FileUpload({ onTranscriptGenerated }: FileUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isTranscribing, setIsTranscribing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const allowedTypes = ['audio/mp3', 'audio/wav', 'audio/m4a', 'audio/ogg', 'audio/webm']
      if (!allowedTypes.includes(file.type) && !file.name.match(/\.(mp3|wav|m4a|ogg|webm)$/i)) {
        setError('Please select a valid audio file (MP3, WAV, M4A, OGG, or WebM)')
        return
      }

      if (file.size > 50 * 1024 * 1024) {
        setError('File size must be less than 50MB')
        return
      }

      setSelectedFile(file)
      setError('')
    }
  }

  const transcribeAudio = async () => {
    if (!selectedFile) return

    setIsTranscribing(true)
    setProgress(0)
    setError('')

    try {
      if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        throw new Error('Speech recognition is not supported in this browser. Please use Chrome or Edge.')
      }

      const audioUrl = URL.createObjectURL(selectedFile)
      const audio = new Audio(audioUrl)
      
      await new Promise((resolve) => {
        audio.addEventListener('loadedmetadata', resolve)
        audio.load()
      })

      const duration = audio.duration
      let transcript = ''

      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      const recognition = new SpeechRecognition()
      
      recognition.continuous = true
      recognition.interimResults = false
      recognition.lang = 'en-US'

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            transcript += event.results[i][0].transcript + ' '
          }
        }
      }

      recognition.onerror = (event: SpeechRecognitionEvent) => {
        throw new Error(`Speech recognition error: ${event.error}`)
      }

      recognition.start()
      audio.play()

      const progressInterval = setInterval(() => {
        if (audio.currentTime && duration) {
          const currentProgress = (audio.currentTime / duration) * 100
          setProgress(currentProgress)
        }
      }, 100)

      await new Promise((resolve, reject) => {
        audio.onended = resolve
        audio.onerror = reject
        
        setTimeout(() => {
          resolve(null)
        }, duration * 1000 + 5000)
      })

      recognition.stop()
      clearInterval(progressInterval)
      URL.revokeObjectURL(audioUrl)

      if (transcript.trim()) {
        onTranscriptGenerated(transcript.trim())
      } else {
        throw new Error('No speech detected in the audio file. Please ensure the audio contains clear speech.')
      }

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to transcribe audio file')
    } finally {
      setIsTranscribing(false)
      setProgress(0)
    }
  }

  const removeFile = () => {
    setSelectedFile(null)
    setError('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        </div>
      )}

      <div className="relative">
        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*"
          onChange={handleFileSelect}
          className="hidden"
          id="audio-upload"
        />
        
        <div className="border-2 border-dashed border-gray-200 rounded-lg p-8 text-center hover:border-gray-300 transition-colors bg-gray-50">
          {!selectedFile ? (
            <div className="space-y-4">
              <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center mx-auto">
                <Upload className="w-6 h-6 text-gray-400" />
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="audio-upload"
                  className="inline-block cursor-pointer text-gray-900 hover:text-gray-700 font-medium text-lg transition-colors"
                >
                  Click to upload an audio file
                </label>
                <p className="text-gray-500">
                  Supports MP3, WAV, M4A, OGG, and WebM files up to 50MB
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-center space-x-4">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <File className="w-5 h-5 text-blue-600" />
                </div>
                <div className="text-left">
                  <p className="font-medium text-gray-900">{selectedFile.name}</p>
                  <p className="text-gray-500 text-sm">
                    {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                  </p>
                </div>
                <button
                  onClick={removeFile}
                  className="w-8 h-8 bg-gray-100 hover:bg-red-100 rounded-lg flex items-center justify-center transition-colors group"
                >
                  <X className="w-4 h-4 text-gray-400 group-hover:text-red-500" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {selectedFile && (
        <div className="text-center">
          <button
            onClick={transcribeAudio}
            disabled={isTranscribing}
            className="bg-gray-900 hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            {isTranscribing ? 'Transcribing...' : 'Start Transcription'}
          </button>
        </div>
      )}

      {isTranscribing && (
        <div className="space-y-3">
          <div className="flex justify-between text-sm text-gray-600">
            <span>Transcribing audio...</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-gray-900 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
      )}
    </div>
  )
}
