# RosettaAI Voice Translator

A voice-to-text translation app with a ChatGPT-like interface. Speak in any language and get real-time translations in English and Mandarin Chinese.

## Features

- 🎤 **Voice Recognition**: Continuous voice input using Web Speech API
- 🌍 **Auto Language Detection**: Automatically detects the spoken language
- 🔄 **Real-time Translation**: Uses OpenAI GPT-4 for accurate translations
- 📝 **Live Transcript**: Updates as you speak with scrollable history
- 💾 **Export Options**: Export transcript as English or Mandarin text files
- 🎨 **ChatGPT-like UI**: Dark theme inspired by ChatGPT interface

## Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Add Your OpenAI API Key**
   - Open the `.env` file in the project root
   - Add your OpenAI API key:
     ```
     VITE_OPENAI_API_KEY=sk-your-api-key-here
     ```

3. **Run the Development Server**
   ```bash
   npm run dev
   ```

4. **Open in Browser**
   - Navigate to `http://localhost:3000`
   - Use Chrome, Edge, or Safari (required for speech recognition)

## Usage

1. Click **"Start Recording"** and allow microphone access
2. Speak in any language (French, English, Mandarin, etc.)
3. Watch live translations appear on screen in real-time
4. Click **"Stop Recording"** when done
5. Use **"Export"** buttons to save transcript as text file

## Supported Languages

- English
- Mandarin Chinese (中文)
- French (Français)
- Spanish (Español)
- German (Deutsch)
- Italian (Italiano)
- Portuguese (Português)
- Russian (Русский)
- Japanese (日本語)
- Korean (한국어)
- Arabic (العربية)

## Azure OpenAI Support

The app is designed to work with OpenAI's API. To switch to Azure OpenAI:

1. Modify `src/services/openai.js`
2. Update the OpenAI initialization with Azure endpoint and key
3. Use Azure's deployment names for models

## Tech Stack

- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **OpenAI GPT-4** - Translation and language detection
- **Web Speech API** - Voice recognition

## Browser Support

- ✅ Chrome (recommended)
- ✅ Edge
- ✅ Safari
- ❌ Firefox (limited speech recognition support)

## Notes

- The app uses `dangerouslyAllowBrowser: true` for OpenAI API calls
- For production, implement a backend proxy to secure your API key
- Speech recognition requires HTTPS (except on localhost)
