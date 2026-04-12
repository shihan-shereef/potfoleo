import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MapPin, Clock, Mail, User, MessageSquare, Send, CheckCircle } from 'lucide-react';
import { visitConfig } from '../config';

gsap.registerPlugin(ScrollTrigger);

const Visit = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const triggersRef = useRef<ScrollTrigger[]>([]);
  
  const [formStatus, setFormStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });

  useEffect(() => {
    const section = sectionRef.current;
    const content = contentRef.current;

    if (!section || !content) return;

    // Reveal animations
    const elements = content.querySelectorAll('.reveal-el');
    elements.forEach((el, i) => {
      gsap.set(el, { opacity: 0, y: 30 });
      const trigger = ScrollTrigger.create({
        trigger: el,
        start: 'top 85%',
        onEnter: () => {
          gsap.to(el, {
            opacity: 1,
            y: 0,
            duration: 0.8,
            delay: i * 0.1,
            ease: 'power3.out',
          });
        },
      });
      triggersRef.current.push(trigger);
    });

    return () => {
      triggersRef.current.forEach((t) => t.kill());
      triggersRef.current = [];
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormStatus('submitting');

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: import.meta.env.VITE_WEB3FORMS_KEY || 'YOUR_ACCESS_KEY_HERE',
          name: formData.name,
          email: formData.email,
          message: formData.message,
        }),
      });

      const result = await response.json();
      if (result.success) {
        setFormStatus('success');
        setFormData({ name: '', email: '', message: '' });
      } else {
        setFormStatus('error');
      }
    } catch (err) {
      setFormStatus('error');
    }
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="relative w-full py-32 px-8 lg:px-16 overflow-hidden min-h-screen flex flex-col justify-center bg-[#050505]"
    >
      {/* Background with Dark Overlay */}
      <div className="absolute inset-0 z-0">
        <video
          src="/videos/bg_flash.mp4"
          autoPlay
          muted
          loop
          playsInline
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/85" />
      </div>

      <div ref={contentRef} className="relative z-10 max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
          
          {/* Left Column: Form and Info */}
          <div className="lg:col-span-12 mb-12">
            <p className="reveal-el museo-label text-white/50 mb-4">{visitConfig.label}</p>
            <h2
              className="reveal-el museo-headline text-white text-4xl md:text-5xl lg:text-7xl mb-8 leading-tight"
              dangerouslySetInnerHTML={{ __html: visitConfig.headline }}
            />
          </div>

          <div className="lg:col-span-5 space-y-12">
            <div className="reveal-el space-y-8">
               <p className="museo-body text-white/60 text-lg leading-relaxed">
                {visitConfig.description}
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {visitConfig.infoCards.map((card, i) => (
                  <div key={i} className="flex items-start gap-4">
                    <div className="p-3 rounded-full bg-white/5 border border-white/10">
                      {card.icon === 'MapPin' && <MapPin className="w-5 h-5 text-white/70" />}
                      {card.icon === 'Clock' && <Clock className="w-5 h-5 text-white/70" />}
                    </div>
                    <div>
                      <h4 className="museo-label text-white/40 text-[10px] mb-1">{card.title}</h4>
                      <div className="museo-body text-white/80 text-sm" dangerouslySetInnerHTML={{ __html: card.content }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Google Maps Embed */}
            <div className="reveal-el w-full aspect-video rounded-xl overflow-hidden border border-white/10 bg-white/5 backdrop-blur-md grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all duration-700">
              <iframe 
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d248849.886539092!2d77.490852!3d12.9538477!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bae1670c9b44e6d%3A0xf8dfad36851000!2sBengaluru%2C%20Karnataka!5e0!3m2!1sen!2sin!4v1712918000000!5m2!1sen!2sin&maptype=satellite" 
                width="100%" 
                height="100%" 
                style={{ border:0 }} 
                allowFullScreen={false} 
                loading="lazy" 
              />
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div className="lg:col-span-7">
            <div className="reveal-el bg-white/5 border border-white/10 backdrop-blur-xl p-8 md:p-12 rounded-2xl relative overflow-hidden">
              {formStatus === 'success' ? (
                <div className="py-20 text-center animate-in fade-in zoom-in duration-500">
                  <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-6" />
                  <h3 className="museo-headline text-white text-3xl mb-4">Message Sent!</h3>
                  <p className="museo-body text-white/60">Thank you for reaching out. I'll get back to you soon.</p>
                  <button 
                    onClick={() => setFormStatus('idle')}
                    className="mt-8 museo-label text-white/40 hover:text-white transition-colors"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <label className="museo-label text-white/30 text-[10px]">Your Name</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                      <input 
                        type="text" 
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        className="w-full bg-white/5 border border-white/10 rounded-lg py-4 pl-12 pr-4 text-white museo-body focus:outline-none focus:border-white/30 transition-colors"
                        placeholder="John Doe"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="museo-label text-white/30 text-[10px]">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                      <input 
                        type="email" 
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        className="w-full bg-white/5 border border-white/10 rounded-lg py-4 pl-12 pr-4 text-white museo-body focus:outline-none focus:border-white/30 transition-colors"
                        placeholder="john@example.com"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="museo-label text-white/30 text-[10px]">Message</label>
                    <div className="relative">
                      <MessageSquare className="absolute left-4 top-6 w-4 h-4 text-white/20" />
                      <textarea 
                        required
                        rows={4}
                        value={formData.message}
                        onChange={(e) => setFormData({...formData, message: e.target.value})}
                        className="w-full bg-white/5 border border-white/10 rounded-lg py-4 pl-12 pr-4 text-white museo-body focus:outline-none focus:border-white/30 transition-colors resize-none"
                        placeholder="Hello, I'd like to talk about..."
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={formStatus === 'submitting'}
                    data-cursor="hover"
                    className="w-full py-5 bg-white text-[#050505] museo-label flex items-center justify-center gap-3 hover:bg-white/90 disabled:opacity-50 transition-all active:scale-[0.98]"
                  >
                    {formStatus === 'submitting' ? (
                      <span className="w-5 h-5 border-2 border-[#050505]/30 border-t-[#050505] rounded-full animate-spin" />
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        SUBMIT MESSAGE
                      </>
                    )}
                  </button>

                  {formStatus === 'error' && (
                    <p className="text-red-400 text-xs museo-label text-center mt-4">Something went wrong. Please try again.</p>
                  )}
                </form>
              )}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default Visit;
