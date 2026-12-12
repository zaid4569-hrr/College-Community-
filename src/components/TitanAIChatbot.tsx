import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot, Send, Sparkles, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { sanitizeText } from '../lib/security';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  links?: Array<{ label: string; to: string }>;
}

interface TitanAIChatbotProps {
  open: boolean;
  onClose: () => void;
}

const QUICK_PROMPTS = [
  'Upcoming hackathons?',
  'Titan Pro+ swags & stickers?',
  'How to register & get QR pass?',
  'Meet SRPCE leadership & team',
  'Campus location & contact',
];

export function TitanAIChatbot({ open, onClose }: TitanAIChatbotProps) {
  const { events, communityMembers, user } = useApp();
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: `Hi${
        user ? ` ${user.fullName.split(' ')[0]}` : ''
      }! I'm Titan AI. Ask me about upcoming SRPCE hackathons, workshops, Titan Pro+ swags & stickers, registration QR passes, or our campus team.`,
      links: [
        { label: 'Explore Events', to: '/events' },
        { label: 'Titan Pro+', to: '/membership' },
      ],
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const generateSmartReply = (rawQuery: string): Omit<ChatMessage, 'id' | 'sender'> => {
    const q = rawQuery.toLowerCase();
    const tokens = q.split(/\s+/).filter(Boolean);
    const now = Date.now();
    const upcoming = events.filter((e) => new Date(e.date).getTime() >= now);

    // 1. Direct Event Match by Title / Category / Keyword
    const matchedEvent = events.find((e) => {
      const hay = `${e.title} ${e.category} ${e.mode} ${e.venue}`.toLowerCase();
      return tokens.some((t) => t.length > 2 && hay.includes(t));
    });

    if (
      q.includes('hackathon') ||
      q.includes('event') ||
      q.includes('workshop') ||
      q.includes('ctf') ||
      q.includes('bootcamp') ||
      q.includes('upcoming') ||
      matchedEvent
    ) {
      if (matchedEvent && !q.includes('all') && !q.includes('upcoming')) {
        const dt = new Date(matchedEvent.date).toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        });
        return {
          text: `${matchedEvent.title} (${matchedEvent.category}) is scheduled for ${dt} at ${matchedEvent.venue}. Entry: ${
            matchedEvent.price === 0 ? 'FREE' : `₹${matchedEvent.price} (FREE with Titan Pro+)`
          }. Prize/Perks: ${matchedEvent.prizePool}.`,
          links: [{ label: 'View Event & Register', to: `/events/${matchedEvent.id}` }],
        };
      }

      const listText = upcoming
        .slice(0, 3)
        .map(
          (e) =>
            `• ${e.title} (${new Date(e.date).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
            })}) — ${e.price === 0 ? 'FREE' : `₹${e.price}`}`
        )
        .join('\n');

      return {
        text:
          upcoming.length > 0
            ? `We have ${upcoming.length} upcoming SRPCE events:\n${listText}`
            : 'No upcoming events are listed right now. Check the past archive on the Events page.',
        links: [{ label: 'Open Events & Hackathons', to: '/events' }],
      };
    }

    // 2. Titan Pro+ / Swags / Stickers / Membership
    if (
      q.includes('pro') ||
      q.includes('swag') ||
      q.includes('sticker') ||
      q.includes('shirt') ||
      q.includes('polo') ||
      q.includes('membership') ||
      q.includes('price') ||
      q.includes('199')
    ) {
      return {
        text: 'Titan Pro+ is ₹199/year and includes exclusive Innovative Titans swags, die-cut laptop stickers, free entry to paid workshops, priority hackathon seating, and a verified QR Digital Titan ID.',
        links: [{ label: 'View Titan Pro+ Perks', to: '/membership' }],
      };
    }

    // 3. Registration / QR Pass / Email Verification
    if (
      q.includes('register') ||
      q.includes('pass') ||
      q.includes('ticket') ||
      q.includes('qr') ||
      q.includes('verify') ||
      q.includes('login') ||
      q.includes('signup')
    ) {
      return {
        text: 'To register: 1) Sign up with your email or Continue with Google on /login (email signups require clicking the Firebase verification link). 2) Open any event and submit your team/roll details. 3) Download or print your QR Confirmation Pass from My Dashboard.',
        links: [
          { label: 'Go to Login', to: '/login' },
          { label: 'My Dashboard', to: '/dashboard' },
        ],
      };
    }

    // 4. Team / Faculty / Leadership / About SRPCE
    if (
      q.includes('team') ||
      q.includes('lead') ||
      q.includes('faculty') ||
      q.includes('director') ||
      q.includes('principal') ||
      q.includes('about') ||
      q.includes('srpce')
    ) {
      const leads = communityMembers
        .filter((m) => m.group === 'Core Committee Lead')
        .slice(0, 3)
        .map((m) => `${m.fullName} (${m.roleTitle})`)
        .join(', ');
      return {
        text: `Innovative Titans is the official student tech community of Smt. Radhikatai Pandav College of Engineering (srpce.ac.in), Nagpur. Core leads include ${leads}.`,
        links: [
          { label: 'About SRPCE', to: '/about' },
          { label: 'Team Directory', to: '/team' },
        ],
      };
    }

    // 5. Sponsors / Contact / Location
    if (
      q.includes('sponsor') ||
      q.includes('partner') ||
      q.includes('contact') ||
      q.includes('location') ||
      q.includes('address') ||
      q.includes('map')
    ) {
      return {
        text: 'SRPCE Campus is located at Besa-Pipla Road, Near Dighori Naka, Nagpur – 440034. You can reach our coordinators or submit a sponsorship inquiry on the Contact page.',
        links: [
          { label: 'Contact Us', to: '/contact' },
          { label: 'Sponsors', to: '/sponsors' },
        ],
      };
    }

    // 6. Fallback helpful response
    return {
      text: `I can help with SRPCE hackathons (${upcoming.length} upcoming), Titan Pro+ swags & stickers, registration QR passes, and campus team info. Try one of the quick topics below!`,
      links: [
        { label: 'Upcoming Events', to: '/events' },
        { label: 'Titan Pro+', to: '/membership' },
        { label: 'Contact Team', to: '/contact' },
      ],
    };
  };

  const handleSend = (textToSend?: string) => {
    const clean = sanitizeText(textToSend ?? input);
    if (!clean) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      sender: 'user',
      text: clean,
    };
    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const reply = generateSmartReply(clean);
      setMessages((prev) => [
        ...prev,
        {
          id: `b_${Date.now()}`,
          sender: 'bot',
          ...reply,
        },
      ]);
      setIsTyping(false);
    }, 320);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.96 }}
          transition={{ duration: 0.2 }}
          role="dialog"
          aria-label="Titan AI Assistant"
          className="no-print fixed bottom-24 right-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white/95 shadow-2xl backdrop-blur-xl lg:bottom-8 lg:right-20"
        >
          {/* Header */}
          <div className="flex items-center justify-between bg-[#0F172A] px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#7C3AED] to-[#A3E635] text-[#0F172A]">
                <Bot className="h-4 w-4" />
              </div>
              <div>
                <p className="flex items-center gap-1.5 text-xs font-extrabold">
                  Titan AI Assistant
                  <Sparkles className="h-3 w-3 text-[#A3E635]" />
                </p>
                <p className="text-[10px] text-slate-300">
                  SRPCE Events, Swags &amp; Helpdesk
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Titan AI Assistant"
              className="rounded-full p-1 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="max-h-72 space-y-3 overflow-y-auto p-4 text-xs">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${
                  m.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-[#0F172A] text-white'
                      : 'border border-slate-200 bg-slate-50 text-[#0F172A]'
                  }`}
                >
                  {m.text}
                </div>
                {m.links && m.links.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {m.links.map((lnk) => (
                      <Link
                        key={lnk.to + lnk.label}
                        to={lnk.to}
                        onClick={onClose}
                        className="rounded-full border border-[#7C3AED]/30 bg-[#7C3AED]/10 px-2.5 py-1 text-[10px] font-bold text-[#7C3AED] hover:bg-[#7C3AED]/20"
                      >
                        {lnk.label} →
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {isTyping && (
              <div className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1.5 text-[11px] font-semibold text-slate-500">
                Titan AI is thinking...
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Quick Prompt Chips */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-slate-100 px-3 py-2">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleSend(q)}
                className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10px] font-semibold text-slate-700 hover:border-[#7C3AED] hover:text-[#7C3AED]"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2 border-t border-slate-200 bg-white p-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about events, swags, SRPCE..."
              className="flex-1 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-[#0F172A] focus:border-[#7C3AED] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Send message to Titan AI"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0F172A] text-[#A3E635] hover:bg-slate-800"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
