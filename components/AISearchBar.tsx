
import React, { useState, useRef } from 'react';
import { Language } from '../types';

interface AISearchBarProps {
  onSearch: (query: string) => void;
  onVoiceSearch: (audioData: { data: string; mimeType: string }) => void;
  isLoading: boolean;
  lang: Language;
}

const AISearchBar: React.FC<AISearchBarProps> = ({ onSearch, onVoiceSearch, isLoading, lang }) => {
  const [query, setQuery] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const t = {
    en: {
      placeholder: "Tell me what you need... (e.g., 'Ingredients for a salad')",
      ask: "Ask AI",
      suggestions: ["Healthy breakfast", "Bathroom cleaning", "Kids snacks", "Feeling sick"],
    },
    bn: {
      placeholder: "আপনার যা প্রয়োজন বলুন... (যেমন: 'সালাদ তৈরির উপকরণ')",
      ask: "AI কে জিজ্ঞাসা করুন",
      suggestions: ["স্বাস্থ্যকর সকালের নাস্তা", "বাথরুম পরিষ্কার", "বাচ্চাদের স্ন্যাকস", "অসুস্থ বোধ করছি"],
    }
  }[lang];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
          const base64data = (reader.result as string).split(',')[1];
          onVoiceSearch({ data: base64data, mimeType: 'audio/webm' });
        };
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      
      // Auto stop after 5 seconds
      setTimeout(() => {
        if (mediaRecorder.state === "recording") stopRecording();
      }, 5000);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert(lang === 'bn' ? "মাইক্রোফোন অ্যাক্সেস করতে সমস্যা হয়েছে।" : "Could not access microphone.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto mb-12">
      <form onSubmit={handleSubmit} className="relative group">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <svg className={`h-5 w-5 ${isRecording ? 'text-red-500 animate-pulse' : 'text-emerald-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="block w-full pl-12 pr-32 py-5 bg-white border-0 rounded-2xl shadow-lg ring-1 ring-slate-100 focus:ring-2 focus:ring-emerald-500 transition-all text-slate-800 placeholder-slate-400 text-lg"
          placeholder={t.placeholder}
        />
        
        <div className="absolute right-3 top-2.5 bottom-2.5 flex gap-2">
          <button
            type="button"
            onClick={isRecording ? stopRecording : startRecording}
            className={`p-3 rounded-xl transition-all flex items-center justify-center ${
              isRecording 
                ? 'bg-red-100 text-red-600 ring-2 ring-red-500 shadow-inner' 
                : 'bg-slate-100 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600'
            }`}
            title={isRecording ? "Stop Recording" : "Voice Search"}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
          </button>

          <button
            type="submit"
            disabled={isLoading}
            className="bg-emerald-600 text-white px-5 rounded-xl font-semibold hover:bg-emerald-700 transition-colors flex items-center gap-2 disabled:bg-emerald-300 min-w-[100px] justify-center"
          >
            {isLoading ? (
              <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : t.ask}
          </button>
        </div>
      </form>
      
      <div className="mt-4 flex flex-wrap gap-2 justify-center">
        {t.suggestions.map((suggestion) => (
          <button
            key={suggestion}
            onClick={() => {
              setQuery(suggestion);
              onSearch(suggestion);
            }}
            className="text-xs bg-slate-100 text-slate-600 px-3 py-1.5 rounded-full hover:bg-emerald-50 hover:text-emerald-700 transition-colors border border-transparent hover:border-emerald-100"
          >
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  );
};

export default AISearchBar;
