import './VoiceControls.css'

function VoiceControls({ isRecording, onStart, onStop, status, detectedLang, audioLevel }) {
  return (
    <div className="voice-controls">
      <div className="control-buttons">
        <button
          onClick={onStart}
          disabled={isRecording}
          className={`control-btn ${isRecording ? 'disabled' : 'start'}`}
        >
          {isRecording ? '🎤 Recording...' : '🎤 Start Recording'}
        </button>
        
        <button
          onClick={onStop}
          disabled={!isRecording}
          className={`control-btn ${!isRecording ? 'disabled' : 'stop'}`}
        >
          ⏹️ Stop Recording
        </button>
      </div>
      
      <div className="status-display">
        <div className="status-text">
          <span className="status-label">Status:</span>
          <span className={`status-value ${isRecording ? 'recording' : ''}`}>
            {status}
          </span>
        </div>
        
        {detectedLang && (
          <div className="language-info">
            <span className="lang-label">Language:</span>
            <span className="lang-value">{detectedLang}</span>
          </div>
        )}
      </div>

      {isRecording && (
        <div className="audio-visualizer">
          <div className="audio-label">Audio Level</div>
          <div className="audio-meter">
            <div 
              className="audio-meter-fill"
              style={{ width: `${audioLevel}%` }}
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default VoiceControls
