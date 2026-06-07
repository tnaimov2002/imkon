import { useState, useRef, useEffect, useCallback, type KeyboardEvent } from 'react';
import { MessageSquare, X, Send, Bot, User, Loader2, Mic, Minimize2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'welcome',
    role: 'assistant',
    content:
      "Assalomu alaykum! Men IMKON AI yordamchisiman. 🤖\n\nSizga qanday yordam bera olaman?\n\n• Kurs tanlashda maslahat\n• Vakansiyalar bo'yicha tavsiya\n• VTEK hujjatlarini tushuntirish\n• Huquqiy savollar\n• Platformadan foydalanish",
    timestamp: new Date(),
  },
];

// Smart responses based on keywords
function getAIResponse(message: string): string {
  const lower = message.toLowerCase();

  if (lower.includes('kurs') || lower.includes('o\'qish') || lower.includes('ta\'lim')) {
    return "Ta'lim bo'yicha sizga mos kurslarni topishda yordam beraman! 📚\n\nHozirda 47 ta kurs mavjud, shundan 39 tasi nogironligi bo'lgan shaxslar uchun bepul.\n\nQaysi sohani qiziqtirasiz?\n• IT va dasturlash\n• Grafix dizayn\n• Tillar\n• Hunarmandchilik\n• Biznes";
  }
  if (lower.includes('ish') || lower.includes('vakansiya') || lower.includes('ishla')) {
    return "Ish topishda yordam beraman! 💼\n\nHozirda 12 ta mos vakansiya mavjud:\n• 5 ta — masofaviy (remote)\n• 4 ta — aralash (hybrid)\n• 3 ta — ofisda\n\n\"Ish joylari\" bo'limiga o'ting yoki menga qaysi soha qiziqtirishini ayting.";
  }
  if (lower.includes('vtek') || lower.includes('nogironlik') || lower.includes('hujjat')) {
    return "VTEK hujjatlari bo'yicha yordam beraman! 📋\n\nMen sizning VTEK xulosangizni AI tahlil qila olaman:\n1. \"Sog'liq\" bo'limiga o'ting\n2. \"VTEK tahlili\" tugmasini bosing\n3. Hujjatni yuklang\n\nMen sizga:\n• Imtiyozlaringizni aniqlyman\n• Sizga tegishli dasturlarni ko'rsataman\n• Huquqlaringizni tushuntiraman";
  }
  if (lower.includes('huquq') || lower.includes('qonun') || lower.includes('ariza')) {
    return "Huquqiy masalalar bo'yicha maslahat beraman! ⚖️\n\nO'zbekistonda nogironligi bo'lgan shaxslar uchun quyidagi huquqlar mavjud:\n• Bepul tibbiy xizmat\n• Ta'lim imtiyozlari\n• Ish joylari kvotasi (3%)\n• Ijtimoiy nafaqa\n• Transport imtiyozlari\n\nBatafsil ma'lumot uchun \"Ijtimoiy yordam\" → \"Huquqiy maslahat\" bo'limiga o'ting.";
  }
  if (lower.includes('salom') || lower.includes('hi') || lower.includes('hello')) {
    return "Salom! 👋 Sizga qanday yordam bera olaman bugun?";
  }

  return "Tushundim! Bu savolingiz bo'yicha sizga yordam beraman. 🤔\n\nAniqroq ma'lumot olish uchun quyidagi bo'limlardan birini tanlashingiz mumkin:\n\n📚 Ta'lim — kurslar va treninglar\n💼 Ish joylari — vakansiyalar\n🏥 Sog'liq — tibbiy xizmatlar\n🤝 Ijtimoiy yordam — ko'ngilli va huquqiy\n♿ Maxsus imkoniyatlar — platformani moslash\n\nYoki savolingizni batafsilroq yozing!";
}

export function AIChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  useEffect(() => {
    if (isOpen && !isMinimized) {
      inputRef.current?.focus();
    }
  }, [isOpen, isMinimized]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Simulate AI response delay
    await new Promise((r) => setTimeout(r, 800 + Math.random() * 700));

    const aiMsg: ChatMessage = {
      id: `ai-${Date.now()}`,
      role: 'assistant',
      content: getAIResponse(text),
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, aiMsg]);
    setIsTyping(false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Floating button
  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-[#0050b3] text-white rounded-full pl-4 pr-5 py-3 shadow-lg hover:bg-[#003d80] transition-all hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] focus-visible:ring-offset-2 min-h-[48px]"
        aria-label="AI yordamchi bilan suhbatlashing"
      >
        <Bot className="h-5 w-5" aria-hidden="true" />
        <span className="text-sm font-medium">AI Yordam</span>
        {/* Pulse dot */}
        <span className="absolute top-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-white animate-pulse" />
      </button>
    );
  }

  // Minimized
  if (isMinimized) {
    return (
      <button
        onClick={() => setIsMinimized(false)}
        className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-[#0050b3] text-white rounded-full px-4 py-3 shadow-lg hover:bg-[#003d80] transition-all min-h-[48px]"
        aria-label="Chat oynasini ochish"
      >
        <Bot className="h-5 w-5" aria-hidden="true" />
        <span className="text-sm font-medium">AI Yordam</span>
        <span className="bg-white/20 text-xs rounded-full px-2 py-0.5">
          {messages.length - 1}
        </span>
      </button>
    );
  }

  return (
    <div
      className="fixed bottom-6 right-6 z-50 w-[380px] max-h-[600px] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden animate-in slide-in-from-bottom-4"
      role="dialog"
      aria-label="AI yordamchi"
    >
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 bg-[#0050b3] text-white">
        <div className="relative">
          <Bot className="h-6 w-6" aria-hidden="true" />
          <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-400 rounded-full border border-white" />
        </div>
        <div className="flex-1">
          <div className="font-medium text-sm">IMKON AI</div>
          <div className="text-xs text-blue-200">
            {isTyping ? 'Yozmoqda...' : 'Onlayn'}
          </div>
        </div>
        <button
          onClick={() => setIsMinimized(true)}
          className="p-1.5 rounded-lg hover:bg-white/10 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
          aria-label="Kichraytirish"
        >
          <Minimize2 className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          onClick={() => setIsOpen(false)}
          className="p-1.5 rounded-lg hover:bg-white/10 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
          aria-label="Yopish"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Messages */}
      <div
        className="flex-1 overflow-y-auto p-4 space-y-4 min-h-[300px] max-h-[420px]"
        role="log"
        aria-live="polite"
        aria-label="Xabarlar"
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={cn(
              'flex gap-2.5',
              msg.role === 'user' ? 'flex-row-reverse' : 'flex-row',
            )}
          >
            <div
              className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center shrink-0',
                msg.role === 'assistant'
                  ? 'bg-[#0050b3] text-white'
                  : 'bg-gray-200 text-gray-600',
              )}
            >
              {msg.role === 'assistant' ? (
                <Bot className="h-4 w-4" aria-hidden="true" />
              ) : (
                <User className="h-4 w-4" aria-hidden="true" />
              )}
            </div>
            <div
              className={cn(
                'rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed max-w-[85%] whitespace-pre-line',
                msg.role === 'assistant'
                  ? 'bg-gray-100 text-gray-900 rounded-tl-sm'
                  : 'bg-[#0050b3] text-white rounded-tr-sm',
              )}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#0050b3] text-white flex items-center justify-center">
              <Bot className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="bg-gray-100 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1">
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div className="border-t border-gray-200 p-3">
        <div className="flex items-end gap-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Savolingizni yozing..."
            className="flex-1 resize-none rounded-xl border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#ff6b00] focus:border-transparent min-h-[44px] max-h-[100px]"
            rows={1}
            aria-label="Xabar yozing"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="flex items-center justify-center w-10 h-10 rounded-xl bg-[#0050b3] text-white hover:bg-[#003d80] disabled:opacity-50 disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6b00] min-h-[44px] min-w-[44px]"
            aria-label="Yuborish"
          >
            {isTyping ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
        <p className="text-[10px] text-gray-400 text-center mt-2">
          IMKON AI · Beta versiya
        </p>
      </div>
    </div>
  );
}
