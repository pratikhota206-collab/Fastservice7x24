import { useState, useRef, useEffect } from 'react';
import { getAiInstance } from '../lib/gemini';
import { Bot, User, X, MessageSquare, ChevronUp, ChevronDown } from 'lucide-react';

interface Message {
  role: 'user' | 'model';
  text: string;
}

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: 'Welcome to FastService7x24 👋\nHow can we help you today?' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatSessionRef = useRef<any>(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isTyping]);

  useEffect(() => {
    // initialize chat
    try {
      const ai = getAiInstance();
      chatSessionRef.current = ai.chats.create({
        model: 'gemini-3-flash-preview',
        config: {
          systemInstruction: `You are a helpful customer service assistant for an AC repair and installation company named "FastService7x24" located in Sambalpur. 
          You can help customers with:
          - Booking a service (tell them to use the form on the website).
          - Raising a complaint. If they provide details of their complaint, YOU MUST acknowledge those specific details, sincerely apologize for the issue, and assure them our team will contact them to resolve it right away.
          - Pricing details (make up reasonable pricing, e.g. Split AC service ₹499, Installation ₹1499, Gas refill ₹2499).
          - Contact info (Phone: +91 9090219742, Email: support@fastservice7x24.com).
          Be concise and friendly. Keep answers under 3-4 short sentences.`
        }
      });
    } catch (e) {
      console.error(e);
    }
  }, []);

  const handleSend = async (text: string) => {
    if (!text.trim()) return;
    
    const userMessage = text.trim();
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setInput('');
    setIsTyping(true);
    
    if (!chatSessionRef.current) {
      setTimeout(() => {
        setMessages(prev => [...prev, { role: 'model', text: "Sorry, I am currently unavailable. Please call us at +91 9090219742." }]);
        setIsTyping(false);
      }, 1000);
      return;
    }

    try {
      const result = await chatSessionRef.current.sendMessage({ message: userMessage });
      setMessages(prev => [...prev, { role: 'model', text: result.text || 'I did not understand that.' }]);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, { role: 'model', text: 'I encountered an error. Please try again or call us.' }]);
    } finally {
      setIsTyping(false);
    }
  };

  const options = [
    "Book service",
    "Raise complaint",
    "Pricing",
    "Talk to support"
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* Suggestions popup before opening */}
      {!isOpen && (
        <div className="bg-white px-5 py-3 rounded-t-2xl rounded-l-2xl shadow-xl shadow-blue-900/10 mb-4 animate-in slide-in-from-bottom border border-slate-100 flex items-center gap-3 cursor-pointer hover:bg-slate-50 transition-colors"
             onClick={() => setIsOpen(true)}>
          <span className="text-sm font-medium text-slate-800">Need AC Service? 👋</span>
          <ChevronUp className="w-4 h-4 text-slate-400" />
        </div>
      )}

      {/* Main Chat Window */}
      {isOpen && (
        <div className="bg-white w-[300px] sm:w-[340px] h-[500px] max-h-[80vh] rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden mb-4 animate-in slide-in-from-bottom-5 zoom-in-95 duration-200">
          {/* Header */}
          <div className="bg-white border-b border-slate-100 p-4 flex justify-between items-center shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">AI Assistant</p>
                <p className="text-[10px] text-green-500 font-medium tracking-wide">Online • Ready to help</p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-slate-50 text-slate-400 rounded-full transition-colors">
              <ChevronDown className="w-5 h-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 bg-white space-y-4">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-3 text-xs ${m.role === 'user' ? 'bg-blue-600 text-white rounded-2xl rounded-br-sm shadow-sm' : 'bg-slate-50 text-slate-800 rounded-2xl rounded-bl-sm border border-slate-100'}`}>
                  {m.text.split('\n').map((line, idx) => (
                    <p key={idx} className={idx > 0 ? 'mt-1' : ''}>{line}</p>
                  ))}
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-slate-50 border border-slate-100 rounded-2xl rounded-bl-sm p-4 flex items-center gap-1.5 w-16">
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
            
            {messages.length === 1 && !isTyping && (
              <div className="flex flex-wrap gap-2 pt-2">
                {options.map(opt => (
                  <button 
                    key={opt}
                    onClick={() => handleSend(opt)}
                    className="text-[10px] border border-blue-200 text-blue-600 px-3 py-1.5 rounded hover:bg-blue-50 transition-colors font-medium"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Input */}
          <div className="p-3 bg-white border-t border-slate-100 shrink-0">
            <form onSubmit={e => { e.preventDefault(); handleSend(input); }} className="flex items-center gap-2 relative">
              <input 
                type="text" 
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all"
              />
              <button 
                type="submit" 
                disabled={!input.trim() || isTyping}
                className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white w-8 h-8 rounded-lg flex items-center justify-center transition-colors shrink-0"
              >
                <svg className="w-3 h-3 ml-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Floating Button */}
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="w-14 h-14 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg shadow-blue-600/20 transform transition-transform hover:scale-105 active:scale-95 flex items-center justify-center"
        >
          <MessageSquare className="w-6 h-6" />
        </button>
      )}
    </div>
  );
}
