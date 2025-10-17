import './TranscriptMessage.css'

const LANGUAGE_NAMES = {
  en: 'English',
  zh: 'Mandarin (中文)',
  fr: 'French (Français)',
  es: 'Spanish (Español)',
  de: 'German (Deutsch)',
  it: 'Italian (Italiano)',
  pt: 'Portuguese (Português)',
  ru: 'Russian (Русский)',
  ja: 'Japanese (日本語)',
  ko: 'Korean (한국어)',
  ar: 'Arabic (العربية)',
}

function TranscriptMessage({ message }) {
  const langName = LANGUAGE_NAMES[message.originalLang] || message.originalLang.toUpperCase()
  
  // Determine which text to show as "foreign language"
  const foreignText = message.originalLang === 'en' ? message.mandarin : message.original
  const foreignLabel = message.originalLang === 'en' ? 'Mandarin (中文)' : langName

  return (
    <div className="transcript-message">
      <div className="message-header">
        <span className="timestamp">{message.timestamp}</span>
        <span className="detected-lang">Detected: {langName}</span>
      </div>
      
      <div className="message-content">
        <div className="translation-block foreign-block">
          <div className="label">{foreignLabel}:</div>
          <div className="text">{foreignText}</div>
        </div>
        
        <div className="translation-block english-block">
          <div className="label">English:</div>
          <div className="text">{message.english}</div>
        </div>
      </div>
    </div>
  )
}

export default TranscriptMessage
