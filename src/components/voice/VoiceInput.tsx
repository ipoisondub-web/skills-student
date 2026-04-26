"use client";

import { useState, useEffect } from 'react';

interface VoiceInputProps {
  onTranscript: (text: string) => void;
  disabled?: boolean;
}

export function VoiceInput({ onTranscript, disabled }: VoiceInputProps) {
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    // Проверка поддержки Web Speech API
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSupported(false);
      return;
    }
    const recognitionInstance = new SpeechRecognition();
    recognitionInstance.continuous = false;
    recognitionInstance.interimResults = false;
    recognitionInstance.lang = 'ru-RU';
    recognitionInstance.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      onTranscript(transcript);
      setIsListening(false);
    };
    recognitionInstance.onerror = () => {
      setIsListening(false);
    };
    recognitionInstance.onend = () => {
      setIsListening(false);
    };
    setRecognition(recognitionInstance);
  }, [onTranscript]);

  const toggleListening = () => {
    if (!recognition) return;
    if (isListening) {
      recognition.stop();
    } else {
      recognition.start();
      setIsListening(true);
    }
  };

  if (!supported) {
    return <span className="text-gray-500 text-xs">🎤 (не поддерживается)</span>;
  }

  return (
    <button
      onClick={toggleListening}
      disabled={disabled}
      className={`p-2 rounded-full transition ${
        isListening
          ? 'bg-red-500 animate-pulse'
          : 'bg-blue-600 hover:bg-blue-700'
      } text-white`}
      title={isListening ? 'Слушаю...' : 'Голосовой ввод'}
    >
      🎤
    </button>
  );
}
