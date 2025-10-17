import OpenAI from 'openai'

const apiKey = import.meta.env.VITE_OPENAI_API_KEY

if (!apiKey) {
  console.error('OpenAI API key not found. Please add VITE_OPENAI_API_KEY to your .env file')
}

const openai = new OpenAI({
  apiKey: apiKey,
  dangerouslyAllowBrowser: true // Note: In production, use a backend proxy
})

/**
 * Detect the language of the given text using OpenAI
 * @param {string} text - The text to detect language for
 * @returns {Promise<string>} - Language code (e.g., 'en', 'zh', 'fr')
 */
export async function detectLanguage(text) {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are a language detection expert. Respond with only the ISO 639-1 language code (2 letters) for the detected language. Examples: en, zh, fr, es, de, it, pt, ru, ja, ko, ar'
        },
        {
          role: 'user',
          content: `Detect the language of this text and respond with only the 2-letter ISO 639-1 code: "${text}"`
        }
      ],
      temperature: 0,
      max_tokens: 10
    })

    const detectedLang = response.choices[0].message.content.trim().toLowerCase()
    return detectedLang
  } catch (error) {
    console.error('Language detection error:', error)
    // Fallback detection based on character sets
    if (/[\u4e00-\u9fa5]/.test(text)) return 'zh'
    if (/[а-яА-ЯёЁ]/.test(text)) return 'ru'
    if (/[à-ÿÀ-Ÿ]/.test(text) && /\b(le|la|les|un|une|je|tu|il|elle|nous|vous|ils|elles)\b/i.test(text)) return 'fr'
    return 'en'
  }
}

/**
 * Translate text using OpenAI GPT-4
 * @param {string} text - The text to translate
 * @param {string} fromLang - Source language code
 * @param {string} toLang - Target language code ('en' or 'zh')
 * @returns {Promise<string>} - Translated text
 */
export async function translateText(text, fromLang, toLang) {
  try {
    // If source and target are the same, return original text
    if (fromLang === toLang) {
      return text
    }

    const targetLanguage = toLang === 'en' ? 'English' : 'Mandarin Chinese'

    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: `You are a professional translator. Translate the given text to ${targetLanguage}. Provide ONLY the translation, without any explanations or additional text.`
        },
        {
          role: 'user',
          content: text
        }
      ],
      temperature: 0.3,
      max_tokens: 1000
    })

    return response.choices[0].message.content.trim()
  } catch (error) {
    console.error('Translation error:', error)
    throw new Error(`Translation failed: ${error.message}`)
  }
}
