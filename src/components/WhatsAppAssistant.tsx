import React, { useState } from 'react';
import {
  ExternalLink,
  MessageCircle,
  Phone,
  Send,
  X,
} from 'lucide-react';
import { Product } from '../types/index.ts';

interface WhatsAppAssistantProps {
  products: Product[];
  whatsappNumber: string;
  phone: string;
  greeting: string;
  onRequestQuote: () => void;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

export const WhatsAppAssistant: React.FC<WhatsAppAssistantProps> = ({
  products,
  whatsappNumber,
  phone,
  greeting,
}) => {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'chat' | 'lead'>('chat');
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', text: greeting },
  ]);
  const [quickReplies, setQuickReplies] = useState<string[]>([
    'Which fruits do you export to Dubai?',
    'Packaging options for red onions?',
    'How to submit a bulk order enquiry?',
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  // Lead capture form state
  const [leadName, setLeadName] = useState('');
  const [leadCountry, setLeadCountry] = useState('Dubai, UAE');
  const [leadProduct, setLeadProduct] = useState(
    products[0]?.name || 'Alphonso Mango'
  );
  const [leadQuantity, setLeadQuantity] = useState('');
  const [leadContact, setLeadContact] = useState('');
  const [leadSubmitting, setLeadSubmitting] = useState(false);
  const [leadDone, setLeadDone] = useState(false);

  const cleanWa = whatsappNumber.replace(/[^0-9]/g, '') || '919755848187';
  const cleanPhoneHref = `tel:${(phone || '+919755848187').replace(/\s+/g, '')}`;

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const nextMessages: ChatMessage[] = [
      ...messages,
      { role: 'user', text: trimmed },
    ];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/whatsapp-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: nextMessages }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Assistant unavailable');
      }
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: data.reply },
      ]);
      if (Array.isArray(data.suggestedQuickReplies)) {
        setQuickReplies(data.suggestedQuickReplies);
      }
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text:
            err.message ||
            'Please share your product details in the Bulk Enquiry tab or message us directly on WhatsApp.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLeadSubmitting(true);
    try {
      await fetch('/api/public/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: leadName,
          companyName: 'WhatsApp Export Enquiry',
          email: 'whatsapp-lead@adduglobal.com',
          whatsappNumber: leadContact,
          country: leadCountry,
          productName: leadProduct,
          requiredQuantity: leadQuantity,
          packagingPreference: 'Standard Export Carton',
          message: 'Submitted via ADDU GLOBAL Floating WhatsApp AI Assistant',
          source: 'whatsapp_assistant',
        }),
      });
      setLeadDone(true);
    } finally {
      setLeadSubmitting(false);
    }
  };

  const buildWhatsAppLink = () => {
    const summary = leadName
      ? `Hello ADDU GLOBAL, I am ${leadName} from ${leadCountry}. I would like to enquire about ${leadProduct} (${leadQuantity || 'bulk export'}). WhatsApp: ${leadContact}`
      : `Hello ADDU GLOBAL, I would like to enquire about Indian fresh fruits and vegetables export.`;
    return `https://wa.me/${cleanWa}?text=${encodeURIComponent(summary)}`;
  };

  return (
    <>
      {/* Floating Call Now & WhatsApp Action Cluster */}
      <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2.5">
        <a
          href={cleanPhoneHref}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-[#0B4654] border border-[#0B4654]/15 rounded-[45px] shadow-lg text-xs font-semibold hover:border-[#FF6D45] hover:text-[#FF6D45] transition-colors min-h-[44px]"
          aria-label="Call Now"
        >
          <Phone className="w-4 h-4 text-[#FF6D45]" />
          <span className="hidden sm:inline">Call Now</span>
        </a>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="dtbtn inline-flex items-center gap-2 px-5 py-2.5 shadow-xl text-xs sm:text-sm font-medium min-h-[44px] cursor-pointer"
          aria-label="Open WhatsApp Export Assistant"
        >
          <MessageCircle className="w-4 h-4" />
          <span>WhatsApp &amp; Chat</span>
        </button>
      </div>

      {/* Assistant Drawer */}
      {open && (
        <div className="fixed bottom-20 right-4 z-50 w-[calc(100vw-2rem)] sm:w-[395px] bg-white border border-[#0C2318]/12 rounded-[24px] shadow-2xl overflow-hidden flex flex-col max-h-[76vh]">
          <div className="bg-[#0B4654] text-white px-5 py-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold tracking-tight">ADDU GLOBAL Export Desk</p>
              <p className="text-[11px] text-[#FF6D45] font-medium">
                +{cleanWa} · Fresh Produce &amp; Quote Assistant
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-full hover:bg-white/10 text-white"
              aria-label="Close assistant"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex border-b border-[#0C2318]/10 bg-[#F0FDFE]">
            <button
              type="button"
              onClick={() => setTab('chat')}
              className={`flex-1 py-2.5 text-xs font-semibold transition-colors ${
                tab === 'chat'
                  ? 'bg-white text-[#0B4654] border-b-2 border-[#FF6D45]'
                  : 'text-[#4D6459]'
              }`}
            >
              Export Assistant
            </button>
            <button
              type="button"
              onClick={() => setTab('lead')}
              className={`flex-1 py-2.5 text-xs font-semibold transition-colors ${
                tab === 'lead'
                  ? 'bg-white text-[#0B4654] border-b-2 border-[#FF6D45]'
                  : 'text-[#4D6459]'
              }`}
            >
              Bulk Quote Request
            </button>
          </div>

          {tab === 'chat' ? (
            <>
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F0FDFE]/50 min-h-[240px]">
                {messages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`flex ${
                      m.role === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    <div
                      className={`max-w-[85%] px-4 py-2.5 rounded-[16px] text-xs sm:text-sm leading-relaxed ${
                        m.role === 'user'
                          ? 'bg-[#0B4654] text-white'
                          : 'bg-white border border-[#0C2318]/10 text-[#0C2318]'
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="text-xs text-[#4D6459] italic">
                    Checking live product catalog...
                  </div>
                )}
              </div>

              <div className="px-3 py-2 bg-white border-t border-[#0C2318]/10 flex flex-wrap gap-1.5">
                {quickReplies.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    className="text-[11px] px-3 py-1 bg-[#F0FDFE] hover:bg-[#FF6D45] hover:text-white text-[#0B4654] rounded-[20px] border border-[#0B4654]/12 transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage(input);
                }}
                className="p-3 bg-white border-t border-[#0C2318]/10 flex items-center gap-2"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about produce, Dubai export, packaging..."
                  className="flex-1 h-[40px] px-4 text-xs sm:text-sm border border-[#0C2318]/15 rounded-[45px] focus:outline-none focus:border-[#FF6D45]"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  className="w-10 h-10 bg-[#FF6D45] text-white rounded-full hover:bg-[#0B4654] disabled:opacity-50 flex items-center justify-center shrink-0 transition-colors"
                  aria-label="Send message"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          ) : (
            <div className="p-4 overflow-y-auto space-y-3">
              {leadDone ? (
                <div className="text-center py-4 space-y-3">
                  <p className="text-base font-semibold text-[#0B4654]">
                    Requirement Saved
                  </p>
                  <p className="text-xs text-[#4D6459]">
                    Continue directly on WhatsApp to speak with our export coordinator.
                  </p>
                  <a
                    href={buildWhatsAppLink()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="dtbtn inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium"
                  >
                    <span>Open WhatsApp Chat</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              ) : (
                <form onSubmit={handleLeadSubmit} className="space-y-3">
                  <input
                    type="text"
                    required
                    value={leadName}
                    onChange={(e) => setLeadName(e.target.value)}
                    placeholder="Your Name *"
                    className="w-full h-[42px] px-4 text-xs border border-[#0C2318]/15 rounded-[30px]"
                  />
                  <input
                    type="text"
                    required
                    value={leadCountry}
                    onChange={(e) => setLeadCountry(e.target.value)}
                    placeholder="Destination Country *"
                    className="w-full h-[42px] px-4 text-xs border border-[#0C2318]/15 rounded-[30px]"
                  />
                  <select
                    value={leadProduct}
                    onChange={(e) => setLeadProduct(e.target.value)}
                    className="w-full h-[42px] px-4 text-xs border border-[#0C2318]/15 rounded-[30px] bg-white"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    required
                    value={leadQuantity}
                    onChange={(e) => setLeadQuantity(e.target.value)}
                    placeholder="Quantity (e.g. 5 Tons / 1 Reefer) *"
                    className="w-full h-[42px] px-4 text-xs border border-[#0C2318]/15 rounded-[30px]"
                  />
                  <input
                    type="tel"
                    required
                    value={leadContact}
                    onChange={(e) => setLeadContact(e.target.value)}
                    placeholder="WhatsApp Number *"
                    className="w-full h-[42px] px-4 text-xs border border-[#0C2318]/15 rounded-[30px]"
                  />
                  <button
                    type="submit"
                    disabled={leadSubmitting}
                    className="dtbtn w-full py-3 text-xs font-medium"
                  >
                    {leadSubmitting ? 'Saving...' : 'Save & Continue on WhatsApp'}
                  </button>
                </form>
              )}
            </div>
          )}

          <div className="px-4 py-2.5 bg-[#F0FDFE] border-t border-[#0C2318]/10 flex items-center justify-between text-[11px] text-[#4D6459]">
            <span>Direct WhatsApp Desk</span>
            <a
              href={buildWhatsAppLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#FF6D45] hover:underline inline-flex items-center gap-1"
            >
              <span>Message +{cleanWa}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      )}
    </>
  );
};
