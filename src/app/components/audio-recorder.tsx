'use client'

import { useState, useRef, useEffect } from 'react'

declare global {
  interface Window {
    webkitSpeechRecognition: any;
    SpeechRecognition: any;
  }
  type SpeechRecognition = any;
  interface SpeechRecognitionEvent {
    results: SpeechRecognitionResultList;
    resultIndex: number;
    error?: string;
  }
}
import { Mic, Square, AlertCircle } from 'lucide-react'

interface AudioRecorderProps {
  onTranscriptGenerated: (transcript: string) => void
}

export function AudioRecorder({ onTranscriptGenerated }: AudioRecorderProps) {
  const [isRecording, setIsRecording] = useState(false)
  const [isTranscribing, setIsTranscribing] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [error, setError] = useState('')
  const [recordingTime, setRecordingTime] = useState(0)
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      setError('Speech recognition is not supported in this browser. Please use Chrome or Edge.')
      return
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    const recognition = new SpeechRecognition()
    
    recognition.interimResults = true
    recognition.lang = 'en-US'

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let finalTranscript = ''
      let interimTranscript = ''

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript
        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' '
        } else {
          interimTranscript += transcript
        }
      }

      setTranscript(prev => prev + finalTranscript)
    }

    recognition.onerror = (event: SpeechRecognitionEvent) => {
      setError(`Speech recognition error: ${event.error}`)
      setIsTranscribing(false)
    }

    recognitionRef.current = recognition

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [])

  const startRecording = async () => {
    try {
      setError('')
      setTranscript('')
      setRecordingTime(0)

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder

      mediaRecorder.start()
      setIsRecording(true)
      setIsTranscribing(true)

      if (recognitionRef.current) {
        recognitionRef.current.start()
      }

      intervalRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1)
      }, 1000)

    } catch (err) {
      setError('Failed to access microphone. Please check permissions.')
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop())
      setIsRecording(false)
    }

    if (recognitionRef.current && isTranscribing) {
      recognitionRef.current.stop()
      setIsTranscribing(false)
    }

    if (intervalRef.current) {
      clearInterval(intervalRef.current)
    }

    if (transcript.trim()) {
      onTranscriptGenerated(transcript.trim())
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="max-w-2xl mx-auto space-y-12">
      {error && (
        <div className="bg-red-50/60 border border-red-200/40 rounded-sm p-6">
          <div className="flex items-start space-x-4">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-1" strokeWidth={1.5} />
            <div>
              <p className="text-red-800 font-normal mb-2">Recording Error</p>
              <p className="text-red-700 text-sm font-light leading-relaxed">{error}</p>
            </div>
          </div>
        </div>
      )}

      <div className="text-center space-y-10">
        <div className="flex justify-center">
          {!isRecording ? (
            <button
              onClick={startRecording}
              disabled={!!error}
              className="group relative bg-white hover:bg-red-50/60 disabled:bg-stone-100 disabled:cursor-not-allowed border-2 border-red-600 disabled:border-stone-300 text-red-600 disabled:text-stone-400 rounded-full p-8 transition-all duration-500 hover:scale-105 disabled:hover:scale-100 shadow-sm hover:shadow-lg disabled:shadow-none"
            >
              <Mic className="w-8 h-8" strokeWidth={1.5} />
              <div className="absolute inset-0 rounded-full bg-red-600/5 scale-0 group-hover:scale-125 group-disabled:scale-0 transition-transform duration-700"></div>
            </button>
          ) : (
            <button
              onClick={stopRecording}
              className="group relative bg-stone-800 hover:bg-stone-900 text-white rounded-full p-8 transition-all duration-500 hover:scale-105 shadow-sm hover:shadow-lg"
            >
              <Square className="w-8 h-8" strokeWidth={1.5} />
              <div className="absolute inset-0 rounded-full bg-white/10 scale-0 group-hover:scale-125 transition-transform duration-700"></div>
            </button>
          )}
        </div>

        <div className="space-y-6">
          {!isRecording ? (
            <div className="space-y-4">
              <p className="text-stone-800 font-normal text-lg tracking-wide">Ready to record</p>
              <p className="text-stone-500 font-light leading-relaxed max-w-lg mx-auto">
                Click the microphone to start recording and live transcription
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="text-4xl font-light text-red-600 font-mono tracking-widest">
                {formatTime(recordingTime)}
              </div>
              <div className="flex items-center justify-center space-x-3">
                <div className="relative">
                  <div className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse"></div>
                  <div className="absolute inset-0 w-2.5 h-2.5 bg-red-500/30 rounded-full animate-ping"></div>
                </div>
                <span className="text-stone-600 font-normal tracking-wide">Recording and transcribing live</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {transcript && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-stone-700 tracking-widest uppercase">Live Transcript</h3>
            <div className="flex items-center space-x-2 text-xs text-stone-500">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
              <span className="font-light tracking-wide">Transcribing</span>
            </div>
          </div>
          <div className="bg-white/70 rounded-sm p-8 border border-stone-200/40 max-h-64 overflow-y-auto">
            <p className="text-stone-700 leading-relaxed font-light whitespace-pre-wrap">
              {transcript}
              {isRecording && <span className="inline-block w-2 h-5 bg-slate-500 ml-1 animate-pulse"></span>}
            </p>
          </div>
        </div>
      )}

      {!transcript && !isRecording && !error && (
        <div className="text-center space-y-8 py-8">
          <div className="grid grid-cols-1 gap-8 max-w-lg mx-auto">
            <div className="flex items-start space-x-4 text-left">
              <div className="w-8 h-8 bg-slate-100 rounded-sm flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-slate-600 text-sm font-normal">1</span>
              </div>
              <div>
                <p className="text-stone-800 font-normal tracking-wide mb-2">Start Recording</p>
                <p className="text-stone-500 text-sm font-light leading-relaxed">Click the microphone to begin</p>
              </div>
            </div>
            <div className="flex items-start space-x-4 text-left">
              <div className="w-8 h-8 bg-slate-100 rounded-sm flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-slate-600 text-sm font-normal">2</span>
              </div>
              <div>
                <p className="text-stone-800 font-normal tracking-wide mb-2">Speak Clearly</p>
                <p className="text-stone-500 text-sm font-light leading-relaxed">We'll transcribe in real-time</p>
              </div>
            </div>
            <div className="flex items-start space-x-4 text-left">
              <div className="w-8 h-8 bg-slate-100 rounded-sm flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-slate-600 text-sm font-normal">3</span>
              </div>
              <div>
                <p className="text-stone-800 font-normal tracking-wide mb-2">Stop & Review</p>
                <p className="text-stone-500 text-sm font-light leading-relaxed">Click stop when finished</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
