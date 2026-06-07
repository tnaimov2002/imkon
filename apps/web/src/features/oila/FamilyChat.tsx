/**
 * FamilyChat — In-app family communication hub
 */
import { useState, useCallback, useRef, useEffect } from 'react';
import { ArrowLeft, Send, Image, Paperclip, Smile, Check, CheckCheck } from 'lucide-react';

interface FamilyChatProps {
  onBack: () => void;
}

interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: string;
  type: 'text' | 'image' | 'file' | 'system';
  read: boolean;
}

const DEMO_MESSAGES: ChatMessage[] = [
  {
    id: '1',
    senderId: 'system',
    senderName: 'Tizim',
    content: "Oila chati yaratildi. A'zolarni qo'shing va suhbat boshlang!",
    timestamp: '2026-04-20T10:00:00',
    type: 'system',
    read: true,
  },
  {
    id: '2',
    senderId: 'tohir',
    senderName: 'Tohir',
    content: "Assalomu alaykum, oilam! Bu yerda muhim yangiliklar va eslatmalarni yozib boramiz.",
    timestamp: '2026-04-20T10:05:00',
    type: 'text',
    read: true,
  },
  {
    id: '3',
    senderId: 'nodira',
    senderName: 'Nodira',
    content: "Juda yaxshi! Ertaga bolalar maktab yig'ilishi bor, soat 14:00 da. Kim boradi?",
    timestamp: '2026-04-20T10:10:00',
    type: 'text',
    read: true,
  },
  {
    id: '4',
    senderId: 'tohir',
    senderName: 'Tohir',
    content: "Men boraman. Taqvimga ham qo'shdim.",
    timestamp: '2026-04-20T10:12:00',
    type: 'text',
    read: true,
  },
  {
    id: '5',
    senderId: 'system',
    senderName: 'Tizim',
    content: "📅 Yangi voqea qo'shildi: Maktab yig'ilishi — 25-Aprel, 14:00",
    timestamp: '2026-04-20T10:13:00',
    type: 'system',
    read: true,
  },
];

function formatTime(isoStr: string): string {
  const date = new Date(isoStr);
  return date.toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' });
}

function formatDate(isoStr: string): string {
  const date = new Date(isoStr);
  const today = new Date();
  if (date.toDateString() === today.toDateString()) return "Bugun";
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return "Kecha";
  return date.toLocaleDateString('uz-UZ', { day: 'numeric', month: 'long' });
}

export function FamilyChat({ onBack }: FamilyChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(DEMO_MESSAGES);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = useCallback(() => {
    if (!newMessage.trim()) return;
    const msg: ChatMessage = {
      id: Date.now().toString(),
      senderId: 'tohir',
      senderName: 'Tohir',
      content: newMessage.trim(),
      timestamp: new Date().toISOString(),
      type: 'text',
      read: false,
    };
    setMessages((prev) => [...prev, msg]);
    setNewMessage('');
    inputRef.current?.focus();
  }, [newMessage]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }, [handleSend]);

  // Group messages by date
  const groupedMessages: { date: string; messages: ChatMessage[] }[] = [];
  let currentGroup: { date: string; messages: ChatMessage[] } | null = null;

  for (const msg of messages) {
    const dateKey = formatDate(msg.timestamp);
    if (!currentGroup || currentGroup.date !== dateKey) {
      currentGroup = { date: dateKey, messages: [] };
      groupedMessages.push(currentGroup);
    }
    currentGroup.messages.push(msg);
  }

  return (
    <div className="oila-chat">
      {/* Header */}
      <div className="oila-chat__header">
        <button className="oila-back-btn" onClick={onBack} aria-label="Orqaga">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="oila-chat__header-info">
          <h1 className="oila-chat__title">Oila chati</h1>
          <p className="oila-chat__members">2 a'zo • 1 onlayn</p>
        </div>
      </div>

      {/* Messages */}
      <div className="oila-chat__messages" role="log" aria-label="Xabarlar">
        {groupedMessages.map((group) => (
          <div key={group.date}>
            <div className="oila-chat__date-divider">
              <span>{group.date}</span>
            </div>
            {group.messages.map((msg) => {
              const isOwn = msg.senderId === 'tohir';
              const isSystem = msg.type === 'system';

              if (isSystem) {
                return (
                  <div key={msg.id} className="oila-chat__system-msg">
                    {msg.content}
                  </div>
                );
              }

              return (
                <div key={msg.id} className={`oila-chat__bubble ${isOwn ? 'oila-chat__bubble--own' : 'oila-chat__bubble--other'}`}>
                  {!isOwn && <span className="oila-chat__sender">{msg.senderName}</span>}
                  <p className="oila-chat__text">{msg.content}</p>
                  <div className="oila-chat__meta">
                    <span className="oila-chat__time">{formatTime(msg.timestamp)}</span>
                    {isOwn && (
                      msg.read
                        ? <CheckCheck className="h-3.5 w-3.5 oila-chat__read" />
                        : <Check className="h-3.5 w-3.5" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="oila-chat__input-bar">
        <button className="oila-chat__action-btn" aria-label="Rasm biriktirish">
          <Image className="h-5 w-5" />
        </button>
        <button className="oila-chat__action-btn" aria-label="Fayl biriktirish">
          <Paperclip className="h-5 w-5" />
        </button>
        <input
          ref={inputRef}
          type="text"
          className="oila-chat__input"
          placeholder="Xabar yozing..."
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          aria-label="Xabar matni"
        />
        <button
          className="oila-chat__send-btn"
          onClick={handleSend}
          disabled={!newMessage.trim()}
          aria-label="Yuborish"
        >
          <Send className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
