import { useState, useRef, useEffect } from 'react'
import './App.css'
import TranscriptMessage from './components/TranscriptMessage'
import VoiceControls from './components/VoiceControls'
import { translateText, detectLanguage } from './services/openai'

function App() {
  const [messages, setMessages] = useState([])
  const [isRecording, setIsRecording] = useState(false)
  const [status, setStatus] = useState('Ready to record')
  const [detectedLang, setDetectedLang] = useState('')
  const [audioLevel, setAudioLevel] = useState(0)
  const messagesEndRef = useRef(null)
  const recognitionRef = useRef(null)
  const audioContextRef = useRef(null)
  const analyserRef = useRef(null)
  const animationFrameRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    // Initialize speech recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    
    if (!SpeechRecognition) {
      setStatus('Speech recognition not supported in this browser')
      return
    }

    const recognition = new SpeechRecognition()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.maxAlternatives = 1

    recognition.onstart = () => {
      setStatus('🎤 Listening...')
    }

    recognition.onresult = async (event) => {
      const results = event.results
      const lastResult = results[results.length - 1]
      
      if (lastResult.isFinal) {
        const spokenText = lastResult[0].transcript.trim()
        
        if (spokenText) {
          setStatus('🔄 Translating...')
          
          try {
            // Detect language and translate
            const langCode = await detectLanguage(spokenText)
            setDetectedLang(langCode)
            
            const englishText = await translateText(spokenText, langCode, 'en')
            const mandarinText = await translateText(spokenText, langCode, 'zh')
            
            const newMessage = {
              id: Date.now(),
              timestamp: new Date().toLocaleTimeString(),
              original: spokenText,
              originalLang: langCode,
              english: englishText,
              mandarin: mandarinText,
            }
            
            setMessages(prev => [...prev, newMessage])
            setStatus('🎤 Listening...')
          } catch (error) {
            console.error('Translation error:', error)
            setStatus(`Error: ${error.message}`)
          }
        }
      }
    }

    recognition.onerror = (event) => {
      if (event.error === 'no-speech') {
        return
      }
      console.error('Speech recognition error:', event.error)
      setStatus(`Error: ${event.error}`)
    }

    recognition.onend = () => {
      if (isRecording) {
        try {
          recognition.start()
        } catch (e) {
          console.error('Failed to restart recognition:', e)
        }
      } else {
        setStatus('Ready to record')
      }
    }

    recognitionRef.current = recognition

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
    }
  }, [isRecording])

  const handleStartRecording = async () => {
    if (!import.meta.env.VITE_OPENAI_API_KEY) {
      alert('Please add your OpenAI API key to the .env file')
      return
    }
    
    try {
      // Start audio visualization
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const audioContext = new (window.AudioContext || window.webkitAudioContext)()
      const analyser = audioContext.createAnalyser()
      const source = audioContext.createMediaStreamSource(stream)
      
      analyser.fftSize = 256
      source.connect(analyser)
      
      audioContextRef.current = audioContext
      analyserRef.current = analyser
      
      // Start visualization loop
      const visualize = () => {
        const dataArray = new Uint8Array(analyser.frequencyBinCount)
        analyser.getByteFrequencyData(dataArray)
        
        const average = dataArray.reduce((a, b) => a + b) / dataArray.length
        setAudioLevel(average / 255 * 100)
        
        animationFrameRef.current = requestAnimationFrame(visualize)
      }
      visualize()
      
      recognitionRef.current?.start()
      setIsRecording(true)
    } catch (e) {
      console.error('Failed to start recording:', e)
      alert('Failed to access microphone')
    }
  }

  const handleStopRecording = () => {
    setIsRecording(false)
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort()
      } catch (e) {
        console.error('Failed to stop recognition:', e)
      }
    }
    
    // Stop audio visualization
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current)
    }
    if (audioContextRef.current) {
      audioContextRef.current.close()
      audioContextRef.current = null
    }
    setAudioLevel(0)
    setStatus('Recording stopped')
  }

  const handleClear = () => {
    if (messages.length === 0) return
    if (confirm('Clear all transcripts?')) {
      setMessages([])
      setDetectedLang('')
    }
  }

  const handleExport = (language) => {
    if (messages.length === 0) {
      alert('No transcript to export')
      return
    }

    let content = language === 'en' 
      ? 'RosettaAI Voice Translator - English Transcript\n'
      : 'RosettaAI 语音翻译 - 中文记录\n'
    
    content += '='.repeat(50) + '\n\n'
    
    messages.forEach(msg => {
      content += `[${msg.timestamp}]\n`
      content += language === 'en' ? `${msg.english}\n\n` : `${msg.mandarin}\n\n`
    })
    
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `transcript_${language}_${Date.now()}.txt`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="app">
      <div className="sidebar">
        <div className="sidebar-header">
          <h2>🗿 Rosettai Stone</h2>
          <p className="subtitle">Voice Translator</p>
        </div>
        
        <div className="sidebar-content">
          <VoiceControls
            isRecording={isRecording}
            onStart={handleStartRecording}
            onStop={handleStopRecording}
            status={status}
            detectedLang={detectedLang}
            audioLevel={audioLevel}
          />
          
          <div className="sidebar-actions">
            <button onClick={handleClear} className="sidebar-btn">
              🗑️ Clear All
            </button>
            <button onClick={() => handleExport('en')} className="sidebar-btn">
              📄 Export English
            </button>
            <button onClick={() => handleExport('zh')} className="sidebar-btn">
              📄 Export Mandarin
            </button>
          </div>
        </div>
        
        <div className="sidebar-footer">
          <p className="info-text">
            Footer!?
          </p>
        </div>
      </div>

      <div className="main-content">
        <div className="messages-container">
          {messages.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🎤</div>
              <h2>Start Recording</h2>
              <p>Click the Start Recording button to begin voice translation</p>
              <p className="info-text">Supports multiple languages with auto-detection</p>
            </div>
          ) : (
            <div className="messages">
              {messages.map((message) => (
                <TranscriptMessage key={message.id} message={message} />
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default App
