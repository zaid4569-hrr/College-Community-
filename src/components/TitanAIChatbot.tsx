import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Maximize2, Minimize2, Send, X } from 'lucide-react';
import { EchoHoodedLogo } from './TitanAIBuddy';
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
  "Hey, I'm stuck",
  'Upcoming hackathons?',
  'Titan Pro+ swags & stickers?',
  'How to get my QR pass?',
];

export function TitanAIChatbot({ open, onClose }: TitanAIChatbotProps) {
  const { events, communityMembers, user } = useApp();
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [showTermsNote, setShowTermsNote] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: `Hello${
        user ? ` ${user.fullName.split(' ')[0]}` : ''
      }! How can I help you today? Ask me about SRPCE hackathons, Titan Pro+ swags, QR passes, or our campus team.`,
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
    }, 280);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, x: -24, scale: 0.97 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: -24, scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
          role="dialog"
          aria-label="Titan AI Assistant"
          className={`no-print fixed bottom-20 left-4 z-50 flex h-[540px] max-h-[82vh] flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 shadow-2xl backdrop-blur-2xl dark:border-white/15 dark:bg-[#111827]/96 lg:bottom-20 lg:left-4 ${
            expanded ? 'w-[calc(100vw-2rem)] sm:w-[480px]' : 'w-[calc(100vw-2rem)] sm:w-[360px]'
          }`}
        >
          {/* TryHackMe Echo-style Header */}
          <div className="flex shrink-0 items-center justify-between border-b border-slate-200/80 bg-[#0F172A] px-4 py-3 text-white dark:border-white/10 dark:bg-[#0B111E]">
            <div className="flex items-center gap-2.5">
              <EchoHoodedLogo className="h-8 w-8 shrink-0" />
              <div>
                <div className="flex items-center gap-1.5">
                  <p className="text-sm font-extrabold tracking-tight">Titan AI</p>
                  <span className="rounded-md bg-[#7C3AED]/30 px-1.5 py-0.5 text-[10px] font-bold text-[#C4B5FD]">
                    Beta
                  </span>
                </div>
                <p className="text-[10px] text-slate-400">Powered by AI</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                aria-label={expanded ? 'Compact panel' : 'Expand panel'}
                title={expanded ? 'Compact panel' : 'Expand panel'}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                {expanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Titan AI Assistant"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Scrollable Messages Area */}
          <div className="flex-1 space-y-4 overflow-y-auto p-4 text-xs">
            {messages.map((m, idx) => (
              <div
                key={m.id}
                className={`flex flex-col ${
                  m.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                {m.sender === 'bot' && (
                  <div className="mb-1.5 flex items-center gap-1.5">
                    <EchoHoodedLogo className="h-4 w-4" />
                    <span className="text-[11px] font-bold text-[#0F172A] dark:text-slate-200">
                      Titan AI
                    </span>
                  </div>
                )}
                <div
                  className={`max-w-[90%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-[#7C3AED] text-white shadow-sm'
                      : 'border border-slate-200/80 bg-slate-50 text-[#0F172A] dark:border-white/10 dark:bg-white/5 dark:text-slate-100'
                  }`}
                >
                  {m.text}
                </div>

                {/* Echo-style lime-bordered quick-prompt chips */}
                {idx === 0 && messages.length === 1 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {QUICK_PROMPTS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => handleSend(q)}
                        className="rounded-full border border-[#84CC16] bg-lime-50/70 px-3 py-1.5 text-[11px] font-semibold text-[#0F172A] transition hover:bg-[#A3E635]/25 dark:border-[#A3E635]/70 dark:bg-[#A3E635]/10 dark:text-slate-100 dark:hover:bg-[#A3E635]/20"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}

                {m.links && m.links.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {m.links.map((lnk) => (
                      <Link
                        key={lnk.to + lnk.label}
                        to={lnk.to}
                        onClick={onClose}
                        className="rounded-full border border-[#7C3AED]/30 bg-[#7C3AED]/10 px-2.5 py-1 text-[10px] font-bold text-[#7C3AED] hover:bg-[#7C3AED]/20 dark:text-[#C4B5FD]"
                      >
                        {lnk.label} →
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {isTyping && (
              <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-[11px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                <EchoHoodedLogo className="h-3.5 w-3.5 animate-pulse" />
                Titan AI is thinking...
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Echo-style Subtle Disclaimer Bar */}
          {showTermsNote && (
            <div className="flex items-center justify-between border-t border-slate-200/80 bg-slate-50/90 px-3 py-1.5 text-[10px] text-slate-500 dark:border-white/10 dark:bg-[#0B111E]/90 dark:text-slate-400">
              <span>Titan AI can make mistakes. Verify SRPCE event details.</span>
              <button
                type="button"
                onClick={() => setShowTermsNote(false)}
                aria-label="Dismiss note"
                className="ml-2 text-slate-400 hover:text-[#0F172A] dark:hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          )}

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex shrink-0 items-center gap-2 border-t border-slate-200 bg-white p-3 dark:border-white/10 dark:bg-[#0B111E]"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message..."
              className="input-animated flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-[#0F172A] focus:border-[#7C3AED] focus:bg-white focus:outline-none dark:border-white/15 dark:bg-white/5 dark:text-white"
            />
            <button
              type="submit"
              aria-label="Send message to Titan AI"
              className="btn-animated flex h-9 w-9 items-center justify-center rounded-xl bg-[#7C3AED] text-white hover:bg-[#6D28D9]"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
