declare module 'bcryptjs';
declare module 'jsonwebtoken';

// Basic speech recognition typings for the browser (used only client-side)
declare global {
  type SpeechRecognition = any;
  interface Window {
    webkitSpeechRecognition?: any;
    SpeechRecognition?: any;
  }
}

export {};
