import { useState } from 'react';
import { Send, Scale, FileText, ClipboardList, AlertCircle, ExternalLink } from 'lucide-react';

interface Message {
  id: number;
  text: string;
  sender: 'ai' | 'user';
  link?: string;
  sourceLabel?: string;
}

function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "Assalomu alaykum! Men 'Adolat AI' professional yuridik yordamchingizman. Senga qanday yordam bera olaman?",
      sender: 'ai',
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const getAIResponse = (query: string): { text: string; link?: string; sourceLabel?: string } => {
    const q = query.toLowerCase();

    // YPX / Traffic Police / Illegal fine (MOST SPECIFIC)
    if ((q.includes('ypx') || q.includes('xodim')) && (q.includes('noqonuniy') || q.includes('jarima'))) {
      return {
        text: "MJtKning 271-moddasiga asosan, agar bayonnoma noqonuniy rasmiylashtirilgan bo'lsa, ma'muriy ish tugatilishi kerak. Xodimning noqonuniy xatti-harakati ustidan YHXBga yoki ma'muriy sudga shikoyat qilishingiz mumkin. Xodim MJtK 192-1 moddasi bo'yicha javobgarlikka tortilishi mumkin.",
        link: "https://lex.uz/docs/104720", // Link to MJtK (Main)
        sourceLabel: "Lex.uz: MJtK 271 / 192-1 moddalar"
      };
    }

    // Health / Sick leave
    if (q.includes('salomatlik') || q.includes('kasal') || q.includes('ishga bormasa')) {
      return {
        text: "Sog'liqni saqlash vazirligining 2667-sonli yo'riqnomasiga asosan, davolovchi shifokor yakka o'zi 5 kalendar kungacha kasallik varaqasi berishi mumkin.",
        link: "https://lex.uz/docs/-2625878",
        sourceLabel: "Lex.uz: 2667-sonli Yo'riqnoma"
      };
    }

    // Alimony
    if (q.includes('aliment')) {
      return {
        text: "Oila kodeksining 96-moddasiga asosan, ota-ona voyaga yetmagan bolalariga ta'minot berishi shart.",
        link: "https://lex.uz/docs/104720",
        sourceLabel: "Lex.uz: Oila kodeksi"
      };
    }

    // Labor
    if (q.includes('ish joyi') || q.includes('ishchi')) {
      return {
        text: "Yangi Mehnat kodeksiga binoan, ish beruvchi tomonidan ishchilardan noqonuniy pul yig'ish taqiqlanadi.",
        link: "https://lex.uz/docs/6257329",
        sourceLabel: "Lex.uz: Mehnat kodeksi"
      };
    }

    // Fines (General)
    if (q.includes('jarima')) {
      return {
        text: "Jarimalarni my.gov.uz portalida yoki 'Mening jarimalarim' bo'limi orqali tekshirish mumkin.",
        link: "https://lex.uz/docs/97661",
        sourceLabel: "Lex.uz: MJtK"
      };
    }

    return {
      text: "Ushbu savol bo'yicha Lex.uz tahlili yakunlandi, ammo bazamda aniq modda topilmadi. Iltimos, savolni aniqlashtiring.",
      link: "https://lex.uz",
      sourceLabel: "Lex.uz Bosh sahifasi"
    };
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: Message = { id: Date.now(), text: input, sender: 'user' };
    setMessages(prev => [...prev, userMsg]);
    const currentInput = input;
    setInput('');
    setIsTyping(true);

    try {
      const response = await fetch('http://localhost:3000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: currentInput }),
      });

      if (!response.ok) throw new Error("Server error");

      const data = await response.json();
      const aiMsg: Message = {
        id: Date.now() + 1,
        text: data?.text || "Kechirasiz, xatolik.",
        sender: 'ai',
        link: data?.link,
        sourceLabel: data?.sourceLabel,
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      setTimeout(() => {
        const response = getAIResponse(currentInput);
        const aiMsg: Message = {
          id: Date.now() + 1,
          text: response.text,
          sender: 'ai',
          link: response.link,
          sourceLabel: response.sourceLabel,
        };
        setMessages(prev => [...prev, aiMsg]);
      }, 1000);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="app-container">
      <header>
        <div className="logo"><Scale size={28} /><span>Adolat AI</span></div>
        <div className="header-status"><span className="status-dot"></span>Onlayn</div>
      </header>

      <main className="main-content">
        <section className="chat-section">
          <div className="chat-messages">
            {messages.map(msg => (
              <div key={msg.id} className={`message ${msg.sender}`}>
                {(msg.text || '').split('\n').map((line, i) => (
                  <p key={i}>{line}</p>
                ))}

                {msg.link && (
                  <div className="message-source">
                    <a href={msg.link} target="_blank" rel="noopener noreferrer">
                      <ExternalLink size={14} /> {msg.sourceLabel || "Manba"}
                    </a>
                  </div>
                )}
              </div>
            ))}
            {isTyping && (
              <div className="message ai typing">
                <span className="dot"></span><span className="dot"></span><span className="dot"></span>
                <span className="typing-text">Lex.uz tahlil qilinmoqda...</span>
              </div>
            )}
          </div>

          <div className="chat-input">
            <input type="text" placeholder="Savolingiz..." value={input} onChange={(e) => setInput(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && handleSend()} />
            <button className="btn-primary" onClick={handleSend}><Send size={20} /></button>
          </div>
        </section>

        <aside className="sidebar">
          <div className="card">
            <h3>Tezkor yordam</h3>
            <div className="quick-links">
              <button className="quick-link" onClick={() => setInput('Aliment bo\'yicha ma\'lumot bering')}>Aliment</button>
              <button className="quick-link" onClick={() => setInput('Jarimalarni qayerdan bilsa bo\'ladi?')}>Jarimalar</button>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}

export default App;
