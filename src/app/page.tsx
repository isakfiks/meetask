'use client'

import { useState } from 'react'
import { AudioRecorder } from '@/app/components/audio-recorder'
import { FileUpload } from '@/app/components/file-upload'
import { TranscriptDisplay } from '@/app/components/transcript-display'
import { TaskManager } from '@/app/components/task-manager'
import { Mic, Upload, FileText, CheckSquare, Settings, Bell, User, Search, Plus, Download, Zap, Check, Circle, Headphones, Clock, Users } from 'lucide-react'

export interface Task {
  id: string
  title: string
  description: string
  priority: 'low' | 'medium' | 'high'
  assignee?: string
  deadline?: string
  status: 'pending' | 'in-progress' | 'completed'
  notes: string
  createdAt: string
}

export default function MeetingTaskManager() {
  const [transcript, setTranscript] = useState('')
  const [tasks, setTasks] = useState<Task[]>([])
  const [activeTab, setActiveTab] = useState('record')

  const handleTranscriptGenerated = (newTranscript: string) => {
    setTranscript(newTranscript)
    setActiveTab('transcript')
  }

  const handleTasksExtracted = (newTasks: Task[]) => {
    setTasks(prev => [...prev, ...newTasks])
    setActiveTab('tasks')
  }

  const updateTask = (taskId: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(task => 
      task.id === taskId ? { ...task, ...updates } : task
    ))
  }

  const deleteTask = (taskId: string) => {
    setTasks(prev => prev.filter(task => task.id !== taskId))
  }

  const completedTasks = tasks.filter(task => task.status === 'completed').length
  const pendingTasks = tasks.filter(task => task.status === 'pending').length
  const inProgressTasks = tasks.filter(task => task.status === 'in-progress').length

  const tabs = [
    { id: 'record', label: 'Record Meeting', icon: Mic, description: 'Start live recording' },
    { id: 'upload', label: 'Upload File', icon: Upload, description: 'Import audio file' },
    { id: 'transcript', label: 'Review Transcript', icon: FileText, description: 'Edit and review' },
    { id: 'tasks', label: `Manage Tasks`, icon: CheckSquare, description: `${tasks.length} total tasks`, badge: tasks.length },
  ]

  const progressSteps = [
    { 
      id: 'recording', 
      label: 'Record Audio', 
      completed: !!transcript, 
      active: activeTab === 'record' || activeTab === 'upload',
      icon: Headphones 
    },
    { 
      id: 'transcript', 
      label: 'Generate Transcript', 
      completed: !!transcript, 
      active: activeTab === 'transcript',
      icon: FileText 
    },
    { 
      id: 'tasks', 
      label: 'Extract Tasks', 
      completed: tasks.length > 0, 
      active: activeTab === 'tasks',
      icon: CheckSquare 
    }
  ]

  return (
    <div className="min-h-screen bg-stone-25 font-[Inter,ui-sans-serif,system-ui,-apple-system,sans-serif]" style={{ backgroundColor: '#f8f7f4' }}>
      <header className="bg-white/90 backdrop-blur-sm border-b border-stone-200/50 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-24">
              <div className="flex items-center space-x-4">
                <div className="w-6 h-6 bg-transparent rounded-sm flex items-center justify-center">
                  <Zap className="w-5 h-5 text-stone-800" strokeWidth={1.5} />
                </div>
                <h1 className="text-xl font-normal text-stone-900 tracking-wide">MeeTask</h1>
              </div>
              
              <div className="hidden lg:flex items-center space-x-2">
                <button className="px-4 py-2 text-sm font-normal text-stone-600 hover:text-stone-900 hover:bg-stone-50/80 rounded-sm transition-all duration-300">
                  New Meeting
                </button>
                <button className="px-4 py-2 text-sm font-normal text-stone-600 hover:text-stone-900 hover:bg-stone-50/80 rounded-sm transition-all duration-300">
                  Export
                </button>
              </div>
            </div>

            <div className="flex items-center space-x-6">
              <div className="hidden sm:block">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-stone-400" strokeWidth={1.5} />
                  <input
                    type="text"
                    placeholder="Search meetings..."
                    className="text-stone-600 w-72 pl-11 pr-4 py-2.5 text-sm bg-stone-50/60 border border-stone-200/40 rounded-sm focus:outline-none focus:ring-1 focus:ring-stone-400/30 focus:border-stone-400/50 focus:bg-white/80 transition-all duration-300 placeholder-stone-400"
                  />
                </div>
              </div>
              
              <div className="flex items-center space-x-1">
                <button className="p-2.5 text-stone-400 hover:text-stone-600 hover:bg-stone-50/80 rounded-sm transition-all duration-300">
                  <Bell className="w-4 h-4" strokeWidth={1.5} />
                </button>
                <button className="p-2.5 text-stone-400 hover:text-stone-600 hover:bg-stone-50/80 rounded-sm transition-all duration-300">
                  <Settings className="w-4 h-4" strokeWidth={1.5} />
                </button>
                <button className="p-2.5 text-stone-400 hover:text-stone-600 hover:bg-stone-50/80 rounded-sm transition-all duration-300">
                  <User className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-8 py-16">
        {tasks.length > 0 && (
          <div className="mb-16">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div className="bg-white/70 backdrop-blur-sm rounded-sm p-8 border border-stone-200/30 hover:border-stone-300/40 hover:bg-white/90 transition-all duration-500 group">
                <div className="space-y-3">
                  <div className="text-3xl font-light text-stone-800">{tasks.length}</div>
                  <div className="text-sm font-normal text-stone-500 tracking-wide">Total Tasks</div>
                </div>
                <div className="mt-6">
                  <CheckSquare className="w-5 h-5 text-slate-600 group-hover:text-slate-700 transition-colors duration-300" strokeWidth={1.5} />
                </div>
              </div>
              
              <div className="bg-white/70 backdrop-blur-sm rounded-sm p-8 border border-stone-200/30 hover:border-stone-300/40 hover:bg-white/90 transition-all duration-500 group">
                <div className="space-y-3">
                  <div className="text-3xl font-light text-emerald-700">{completedTasks}</div>
                  <div className="text-sm font-normal text-stone-500 tracking-wide">Completed</div>
                </div>
                <div className="mt-6">
                  <Check className="w-5 h-5 text-emerald-600 group-hover:text-emerald-700 transition-colors duration-300" strokeWidth={1.5} />
                </div>
              </div>
              
              <div className="bg-white/70 backdrop-blur-sm rounded-sm p-8 border border-stone-200/30 hover:border-stone-300/40 hover:bg-white/90 transition-all duration-500 group">
                <div className="space-y-3">
                  <div className="text-3xl font-light text-amber-700">{inProgressTasks}</div>
                  <div className="text-sm font-normal text-stone-500 tracking-wide">In Progress</div>
                </div>
                <div className="mt-6">
                  <Clock className="w-5 h-5 text-amber-600 group-hover:text-amber-700 transition-colors duration-300" strokeWidth={1.5} />
                </div>
              </div>
              
              <div className="bg-white/70 backdrop-blur-sm rounded-sm p-8 border border-stone-200/30 hover:border-stone-300/40 hover:bg-white/90 transition-all duration-500 group">
                <div className="space-y-3">
                  <div className="text-3xl font-light text-stone-400">{pendingTasks}</div>
                  <div className="text-sm font-normal text-stone-500 tracking-wide">Pending</div>
                </div>
                <div className="mt-6">
                  <Circle className="w-5 h-5 text-stone-400 group-hover:text-stone-500 transition-colors duration-300" strokeWidth={1.5} />
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-12 gap-12">
          <div className="col-span-12 lg:col-span-4 xl:col-span-3">
            <div className="bg-white/60 backdrop-blur-sm rounded-sm p-8 border border-stone-200/30 sticky top-32">
              <div className="mb-12">
                <h3 className="text-xs font-medium text-stone-700 mb-6 tracking-widest uppercase">Workflow</h3>
                <nav className="space-y-2">
                  {tabs.map((tab) => {
                    const Icon = tab.icon
                    const isActive = activeTab === tab.id
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`
                          w-full flex items-center justify-between p-4 rounded-sm text-left font-normal transition-all duration-300 group
                          ${isActive
                            ? 'bg-slate-50/80 text-slate-800 border border-slate-200/50'
                            : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50/60 border border-transparent hover:border-stone-200/30'
                          }
                        `}
                      >
                        <div className="flex items-center space-x-4">
                          <Icon className={`w-4 h-4 transition-colors duration-300 ${isActive ? 'text-slate-700' : 'text-stone-400 group-hover:text-stone-600'}`} strokeWidth={1.5} />
                          <div className="text-left">
                            <div className="text-sm font-normal tracking-wide">{tab.label}</div>
                            <div className="text-xs text-stone-400 mt-1 font-light">{tab.description}</div>
                          </div>
                        </div>
                        {tab.badge && tab.badge > 0 && (
                          <span className={`px-2.5 py-1 text-xs font-normal rounded-sm transition-colors duration-300 ${
                            isActive ? 'bg-slate-100/80 text-slate-700' : 'bg-stone-100/60 text-stone-600 group-hover:bg-stone-150/80'
                          }`}>
                            {tab.badge}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </nav>
              </div>
              
              <div className="space-y-8">
                <h3 className="text-xs font-medium text-stone-700 tracking-widest uppercase">Progress</h3>
                <div className="space-y-6">
                  {progressSteps.map((step, index) => {
                    const Icon = step.icon
                    const isLast = index === progressSteps.length - 1
                    
                    return (
                      <div key={step.id} className="relative">
                        <div className="flex items-center space-x-4">
                          <div className={`
                            relative w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all duration-500
                            ${step.completed 
                              ? 'bg-emerald-600 border-emerald-600 text-white' 
                              : step.active
                                ? 'bg-slate-600 border-slate-600 text-white'
                                : 'bg-white border-stone-300 text-stone-400 hover:border-stone-400'
                            }
                          `}>
                            {step.completed ? (
                              <Check className="w-4 h-4" strokeWidth={2} />
                            ) : (
                              <Icon className="w-4 h-4" strokeWidth={1.5} />
                            )}
                          </div>
                          <div className="flex-1">
                            <div className={`text-sm font-normal tracking-wide transition-colors duration-300 ${
                              step.completed ? 'text-emerald-700' : 
                              step.active ? 'text-slate-700' : 'text-stone-500'
                            }`}>
                              {step.label}
                            </div>
                          </div>
                        </div>
                        
                        {!isLast && (
                          <div className={`absolute left-4 top-8 w-px h-6 transition-all duration-500 ${
                            step.completed ? 'bg-emerald-300' : 'bg-stone-200'
                          }`} />
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="col-span-12 lg:col-span-8 xl:col-span-9">
            <div className="bg-white/60 backdrop-blur-sm rounded-sm border border-stone-200/30 overflow-hidden">
              {activeTab === 'record' && (
                <div className="p-12 lg:p-16">
                  <div className="text-center mb-12">
                    <div className="inline-flex items-center justify-center w-14 h-14 bg-slate-700 rounded-sm mx-auto mb-8">
                      <Mic className="w-7 h-7 text-white" strokeWidth={1.5} />
                    </div>
                    <h2 className="text-3xl font-light text-stone-900 mb-6 tracking-wide">Record Meeting</h2>
                    <p className="text-stone-500 max-w-2xl mx-auto leading-relaxed font-light text-lg">
                      Start recording to automatically transcribe and extract actionable tasks from your meeting.
                    </p>
                  </div>
                  
                  <div className="bg-stone-50/40 rounded-sm border border-stone-200/20 p-12">
                    <AudioRecorder onTranscriptGenerated={handleTranscriptGenerated} />
                  </div>
                </div>
              )}

              {activeTab === 'upload' && (
                <div className="p-12 lg:p-16">
                  <div className="text-center mb-12">
                    <div className="inline-flex items-center justify-center w-14 h-14 bg-emerald-700 rounded-sm mx-auto mb-8">
                      <Upload className="w-7 h-7 text-white" strokeWidth={1.5} />
                    </div>
                    <h2 className="text-3xl font-light text-stone-900 mb-6 tracking-wide">Upload Audio File</h2>
                    <p className="text-stone-500 max-w-2xl mx-auto leading-relaxed font-light text-lg">
                      Upload an audio file to transcribe and extract actionable tasks automatically.
                    </p>
                  </div>
                  
                  <div className="bg-stone-50/40 rounded-sm border border-stone-200/20 p-12">
                    <FileUpload onTranscriptGenerated={handleTranscriptGenerated} />
                  </div>
                </div>
              )}

              {activeTab === 'transcript' && (
                <div className="p-12">
                  {transcript ? (
                    <>
                      <div className="mb-10">
                        <h2 className="text-2xl font-light text-stone-900 mb-4 tracking-wide">Review Transcript</h2>
                        <p className="text-stone-500 leading-relaxed font-light">
                          Review and edit the transcript before extracting tasks.
                        </p>
                      </div>
                      <TranscriptDisplay 
                        transcript={transcript} 
                        onTasksExtracted={handleTasksExtracted}
                      />
                    </>
                  ) : (
                    <div className="py-24 text-center">
                      <div className="inline-flex items-center justify-center w-14 h-14 bg-stone-100 rounded-sm mx-auto mb-8">
                        <FileText className="w-7 h-7 text-stone-400" strokeWidth={1.5} />
                      </div>
                      <h3 className="text-xl font-light text-stone-900 mb-4 tracking-wide">No transcript yet</h3>
                      <p className="text-stone-500 mb-10 max-w-md mx-auto font-light leading-relaxed">
                        Record a meeting or upload an audio file to generate a transcript and get started.
                      </p>
                      <div className="flex justify-center space-x-4">
                        <button
                          onClick={() => setActiveTab('record')}
                          className="px-6 py-3 bg-slate-700 text-white font-normal rounded-sm hover:bg-slate-800 transition-colors duration-300 tracking-wide"
                        >
                          Start Recording
                        </button>
                        <button
                          onClick={() => setActiveTab('upload')}
                          className="px-6 py-3 bg-stone-100 text-stone-700 font-normal rounded-sm hover:bg-stone-200 transition-colors duration-300 tracking-wide"
                        >
                          Upload File
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'tasks' && (
                <div className="p-12">
                  {tasks.length > 0 ? (
                    <>
                      <div className="mb-10">
                        <h2 className="text-2xl font-light text-stone-900 mb-4 tracking-wide">Manage Tasks</h2>
                        <p className="text-stone-500 leading-relaxed font-light">
                          Review, edit, and track your extracted tasks.
                        </p>
                      </div>
                      <TaskManager 
                        tasks={tasks}
                        onUpdateTask={updateTask}
                        onDeleteTask={deleteTask}
                      />
                    </>
                  ) : (
                    <div className="py-24 text-center">
                      <div className="inline-flex items-center justify-center w-14 h-14 bg-stone-100 rounded-sm mx-auto mb-8">
                        <CheckSquare className="w-7 h-7 text-stone-400" strokeWidth={1.5} />
                      </div>
                      <h3 className="text-xl font-light text-stone-900 mb-4 tracking-wide">Ready for tasks</h3>
                      <p className="text-stone-500 mb-10 max-w-md mx-auto font-light leading-relaxed">
                        Once you have a transcript, we'll automatically extract and organize your action items.
                      </p>
                      <button
                        onClick={() => setActiveTab('record')}
                        className="px-6 py-3 bg-slate-700 text-white font-normal rounded-sm hover:bg-slate-800 transition-colors duration-300 tracking-wide"
                      >
                        Get Started
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}