import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Send, 
  Volume2, 
  VolumeX, 
  Mic, 
  MicOff, 
  Sparkles, 
  Award, 
  RefreshCw, 
  User, 
  Compass, 
  MapPin, 
  CornerDownLeft,
  Info
} from 'lucide-react';
import { ChatMessage } from '../types';
import { GUIDE_PROFILE } from '../data/singaporeData';

interface ChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  initialPrompt?: string;
}

export const ChatDrawer: React.FC<ChatDrawerProps> = ({
  isOpen,
  onClose,
  initialPrompt = '',
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-welcome',
      sender: 'dawn',
      text: "Hello! I'm Dawn Tan, your licensed Singapore Tour Guide. Whether you're wondering about the best Hainanese Chicken Rice stall at Maxwell, how to get to Marina Bay SkyPark, or how to navigate our MRT lines, ask me anything!",
      timestamp: 'Just now',
      quickActions: [
        'Where to eat best Chicken Rice?',
        'Best sunset photo spot at MBS',
        'How does SimplyGo MRT payment work?',
        'What should I do if it rains?'
      ]
    }
  ]);

  const [inputVal, setInputVal] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Handle initial prompt passed from outside
  useEffect(() => {
    if (initialPrompt && isOpen) {
      sendMessage(initialPrompt);
    }
  }, [initialPrompt, isOpen]);

  // Speech Recognition setup
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-SG';

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputVal(transcript);
        setIsRecording(false);
      };

      recognition.onerror = () => {
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const handleToggleRecord = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in this browser. Please type your question!");
      return;
    }
    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsRecording(true);
      } catch (err) {
        console.error("Speech rec error:", err);
      }
    }
  };

  const handleSpeakText = (msgId: string, text: string) => {
    if (!('speechSynthesis' in window)) return;

    if (speakingMsgId === msgId) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
    } else {
      window.speechSynthesis.cancel();
      const cleanText = text.replace(/[*_#•]/g, '');
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = 0.95;
      utterance.pitch = 1.05;
      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = voices.find(v => (v.name.includes('Singapore') || v.name.includes('UK') || v.name.includes('Female') || v.name.includes('Samantha') || v.name.includes('Google US English')) && v.lang.startsWith('en'));
      if (preferredVoice) utterance.voice = preferredVoice;
      utterance.onend = () => setSpeakingMsgId(null);
      utterance.onerror = () => setSpeakingMsgId(null);
      window.speechSynthesis.speak(utterance);
      setSpeakingMsgId(msgId);
    }
  };

  const sendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputVal).trim();
    if (!query || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, userMsg]);
    setInputVal('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userQuery: query,
          messages: messages.map(m => ({
            role: m.sender === 'user' ? 'user' : 'model',
            content: m.text
          }))
        })
      });

      const data = await response.json();
      const dawnReply = data.reply || "I'm delighted you asked! Singapore has so much to offer. Let me know what else you'd like to explore!";

      const dawnMsg: ChatMessage = {
        id: `dawn-${Date.now()}`,
        sender: 'dawn',
        text: dawnReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages(prev => [...prev, dawnMsg]);
    } catch (err) {
      console.error("Chat error:", err);
      const fallbackMsg: ChatMessage = {
        id: `dawn-err-${Date.now()}`,
        sender: 'dawn',
        text: "I'm having a brief connection flutter, but remember: for any immediate questions around Marina Bay, head towards the Bayfront MRT or ask any of our STB visitor centres at Orchardgateway or Chinatown!",
        timestamp: 'Just now'
      };
      setMessages(prev => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetChat = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingMsgId(null);
    setMessages([
      {
        id: `msg-welcome-${Date.now()}`,
        sender: 'dawn',
        text: "Chat refreshed! I'm Dawn Tan, ready to help you navigate Singapore like a VIP insider. What are you planning today?",
        timestamp: 'Just now',
        quickActions: [
          'Best chicken rice stall at Maxwell',
          'Supertree Light show timings',
          'Is chewing gum really illegal in Singapore?',
          'Best night walk around Marina Bay'
        ]
      }
    ]);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className="w-full max-w-lg bg-white h-full shadow-2xl flex flex-col border-l border-slate-200 animate-in slide-in-from-right duration-300"
        role="dialog"
        aria-modal="true"
        aria-label="Ask Tour Guide Dawn Tan"
      >
        {/* Header */}
        <div className="bg-slate-900 text-white px-4 py-3.5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="relative">
              <img
                src={GUIDE_PROFILE.avatarUrl}
                alt="Guide Dawn Tan"
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full object-cover border-2 border-rose-500 shadow-md"
              />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-slate-900" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-serif font-bold text-base text-white">{GUIDE_PROFILE.name}</h3>
                <span className="bg-rose-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded tracking-wide">
                  STB GUIDE
                </span>
              </div>
              <p className="text-xs text-slate-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Online &bull; Singapore Concierge AI
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              id="btn-chat-reset"
              onClick={handleResetChat}
              title="Reset Conversation"
              className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-all cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              id="btn-chat-close"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Info Strip */}
        <div className="bg-rose-50 border-b border-rose-100 px-4 py-2 text-xs text-rose-800 flex items-center justify-between">
          <span className="flex items-center gap-1.5 font-medium">
            <Sparkles className="w-3.5 h-3.5 text-rose-600" /> Powered by Gemini AI & Dawn’s 12-Year Singapore Knowledge
          </span>
        </div>

        {/* Message Thread */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div className="flex items-start gap-2 max-w-[88%]">
                {msg.sender === 'dawn' && (
                  <img
                    src={GUIDE_PROFILE.avatarUrl}
                    alt="Dawn"
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 rounded-full object-cover mt-1 shrink-0 border border-slate-300 shadow-xs"
                  />
                )}

                <div
                  className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-rose-600 text-white rounded-tr-xs shadow-sm'
                      : 'bg-white text-slate-800 border border-slate-200/80 rounded-tl-xs shadow-xs'
                  }`}
                >
                  <div className="whitespace-pre-line">{msg.text}</div>

                  {/* Audio read aloud for Dawn's responses */}
                  {msg.sender === 'dawn' && (
                    <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                      <span className="text-[11px] font-medium text-slate-400">{msg.timestamp}</span>
                      <button
                        onClick={() => handleSpeakText(msg.id, msg.text)}
                        className={`flex items-center gap-1 px-2 py-0.5 rounded text-xs transition-all ${
                          speakingMsgId === msg.id
                            ? 'bg-rose-100 text-rose-700 font-semibold'
                            : 'hover:bg-slate-100 text-slate-600'
                        }`}
                      >
                        {speakingMsgId === msg.id ? (
                          <>
                            <VolumeX className="w-3 h-3 text-rose-600" />
                            <span>Stop voice</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-3 h-3 text-slate-500" />
                            <span>Listen to Dawn</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}

                  {msg.sender === 'user' && (
                    <div className="mt-1 text-[10px] text-rose-200 text-right">
                      {msg.timestamp}
                    </div>
                  )}
                </div>
              </div>

              {/* Quick actions chips if available */}
              {msg.quickActions && msg.quickActions.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5 pl-9 max-w-[90%]">
                  {msg.quickActions.map((qa, i) => (
                    <button
                      key={i}
                      onClick={() => sendMessage(qa)}
                      className="bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-300 text-slate-700 hover:text-rose-700 text-xs px-2.5 py-1 rounded-lg shadow-2xs transition-all text-left"
                    >
                      {qa}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}

          {/* Loading indicator */}
          {isLoading && (
            <div className="flex items-start gap-2">
              <img
                src={GUIDE_PROFILE.avatarUrl}
                alt="Dawn"
                referrerPolicy="no-referrer"
                className="w-7 h-7 rounded-full object-cover mt-1 shrink-0 border border-slate-300"
              />
              <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-xs px-4 py-3 shadow-xs">
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <span className="font-medium text-rose-600">Dawn is writing recommendations</span>
                  <div className="flex gap-1 items-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-bounce [animation-delay:0.2s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-3.5 bg-white border-t border-slate-200">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-2"
          >
            <button
              type="button"
              id="btn-chat-mic"
              onClick={handleToggleRecord}
              title={isRecording ? "Listening... click to stop" : "Speak your question"}
              className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                isRecording
                  ? 'bg-red-500 text-white border-red-600 animate-pulse'
                  : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
              }`}
            >
              {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            <input
              id="chat-user-input"
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder={isRecording ? "Listening to your voice..." : "Ask about food, MRT, sights, dress codes..."}
              className="flex-1 bg-slate-100 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:bg-white transition-all"
            />

            <button
              type="submit"
              id="btn-chat-send"
              disabled={!inputVal.trim() || isLoading}
              className="bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white p-2.5 rounded-xl shadow-md shadow-rose-600/20 transition-all cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
          <div className="mt-1.5 text-center">
            <span className="text-[10px] text-slate-400">
              Dawn gives licensed advice on tickets, MRT routes, and dining tips.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
