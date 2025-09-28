# Real-time Object Detection App

This React application performs real-time object detection using your webcam, OpenAI's Vision API, and Azure's Speech Services.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the root directory with your API keys:
```
REACT_APP_OPENAI_API_KEY=your_openai_api_key
REACT_APP_AZURE_SPEECH_KEY=your_azure_speech_key
REACT_APP_AZURE_SPEECH_REGION=your_azure_region
```

3. Start the development server:
```bash
npm start
```

## Features

- Real-time webcam capture
- Object detection using OpenAI Vision API
- Audio descriptions using Azure Speech Services
- Visual overlay of detected objects

## Requirements

- OpenAI API key with access to GPT-4 Vision API
- Azure Speech Services subscription
- Webcam access
- Modern web browser
