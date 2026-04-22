import { useCallback, useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MapPin, Clock, Mail, User, MessageSquare, Send, CheckCircle, AlertCircle } from 'lucide-react';
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';
import { visitConfig } from '../config';

gsap.registerPlugin(ScrollTrigger);

const MAX_MESSAGE_LENGTH = 5000;

const Visit = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const triggersRef = useRef<ScrollTrigger[]>([]);
  const { executeRecaptcha } = useGoogleReCaptcha();

  const [formStatus, setFormStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });

  useEffect(() => {
    const section = sectionRef.current;
    const content = contentRef.current;
    if (!section || !content) return;

    const elements = content.querySelectorAll('.reveal-el');
    elements.forEach((el, i) => {
      gsap.set(el, { opacity: 0, y: 30 });
      const trigger = ScrollTrigger.create({
        trigger: el,
        start: 'top 85%',
        onEnter: () => {
          gsap.to(el, { opacity: 1, y: 0, duration: 0.8, delay: i * 0.1, ease: 'power3.out' });
        },
      });
      triggersRef.current.push(trigger);
    });

    return () => {
      triggersRef.current.forEach((t) => t.kill());
      triggersRef.current = [];
    };
  }, []);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setFormStatus('submitting');
      setErrorMessage('');

      // Basic client-side guard before hitting the server
      if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
        setErrorMessage('Please fill in all fields.');
        setFormStatus('error');
        return;
      }

      if (formData.message.length > MAX_MESSAGE_LENGTH) {
        setErrorMessage(`Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.`);
        setFormStatus('error');
        return;
      }

      // Get reCAPTCHA v3 token
      let recaptchaToken = '';
      if (executeRecaptcha) {
        try {
          recaptchaToken = await executeRecaptcha('contact_form');
        } catch {
          console.warn('reCAPTCHA failed, continuing without token.');
        }
      } else {
         console.warn('reCAPTCHA not ready, continuing without token.');
      }

      try {
        const response = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            message: formData.message,
            recaptchaToken,
          }),
        });

        const result = await response.json();

        if (response.ok && result.success) {
          setFormStatus('success');
          setFormData({ name: '', email: '', message: '' });
        } else {
          setErrorMessage(result.error || 'Something went wrong. Please try again.');
          setFormStatus('error');
        }
      } catch {
        setErrorMessage('Network error. Please check your connection and try again.');
        setFormStatus('error');
      }
    },
    [executeRecaptcha, formData]
  );

  const charsLeft = MAX_MESSAGE_LENGTH - formData.message.length;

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
        <div className="flex flex-col items-center text-center">

          <div className="mb-16 w-full max-w-4xl">
            <p className="reveal-el museo-label text-white/50 mb-4">{visitConfig.label}</p>
            <h2
              className="reveal-el museo-headline text-white text-4xl md:text-5xl lg:text-7xl mb-8 leading-tight"
              dangerouslySetInnerHTML={{ __html: visitConfig.headline }}
            />
            <p className="reveal-el museo-body text-white/60 text-lg leading-relaxed max-w-2xl mx-auto">
              {visitConfig.description}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start w-full">
            {/* Left Column: Info Cards */}
            <div className="lg:col-span-4 space-y-8 order-2 lg:order-1 text-left">
              <div className="grid grid-cols-1 gap-6">
                {visitConfig.infoCards.map((card, i) => (
                  <div key={i} className="reveal-el flex items-start gap-4 p-6 bg-white/5 border border-white/10 rounded-xl backdrop-blur-sm">
                    <div className="p-3 rounded-full bg-white/5 border border-white/10 shrink-0">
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

            {/* Right Column: Contact Form */}
            <div className="lg:col-span-8 order-1 lg:order-2">
              <div className="reveal-el bg-white/5 border border-white/10 backdrop-blur-xl p-8 md:p-12 rounded-2xl relative overflow-hidden text-left">

                {formStatus === 'success' ? (
                  <div className="py-20 text-center animate-in fade-in zoom-in duration-500">
                    <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-6" />
                    <h3 className="museo-headline text-white text-3xl mb-4">Message Sent!</h3>
                    <p className="museo-body text-white/60">
                      Message sent successfully! I'll get back to you soon.
                    </p>
                    <button
                      onClick={() => { setFormStatus('idle'); setErrorMessage(''); }}
                      className="mt-8 museo-label text-white/40 hover:text-white transition-colors"
                    >
                      Send another message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Name */}
                      <div className="space-y-2">
                        <label htmlFor="contact-name" className="museo-label text-white/30 text-[10px]">
                          Your Name
                        </label>
                        <div className="relative">
                          <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                          <input
                            id="contact-name"
                            type="text"
                            required
                            maxLength={100}
                            autoComplete="name"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 rounded-lg py-4 pl-12 pr-4 text-white museo-body focus:outline-none focus:border-white/30 transition-colors placeholder:text-white/20"
                            placeholder="John Doe"
                          />
                        </div>
                      </div>

                      {/* Email */}
                      <div className="space-y-2">
                        <label htmlFor="contact-email" className="museo-label text-white/30 text-[10px]">
                          Email Address
                        </label>
                        <div className="relative">
                          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                          <input
                            id="contact-email"
                            type="email"
                            required
                            maxLength={254}
                            autoComplete="email"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 rounded-lg py-4 pl-12 pr-4 text-white museo-body focus:outline-none focus:border-white/30 transition-colors placeholder:text-white/20"
                            placeholder="john@example.com"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Message */}
                    <div className="space-y-2">
                      <label htmlFor="contact-message" className="museo-label text-white/30 text-[10px]">
                        Message
                      </label>
                      <div className="relative">
                        <MessageSquare className="absolute left-4 top-6 w-4 h-4 text-white/20" />
                        <textarea
                          id="contact-message"
                          required
                          rows={6}
                          maxLength={MAX_MESSAGE_LENGTH}
                          value={formData.message}
                          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                          className="w-full bg-white/5 border border-white/10 rounded-lg py-4 pl-12 pr-4 text-white museo-body focus:outline-none focus:border-white/30 transition-colors resize-none placeholder:text-white/20"
                          placeholder="Hello, I'd like to talk about..."
                        />
                      </div>
                      <p className={`text-right text-[10px] museo-label transition-colors ${charsLeft < 200 ? 'text-amber-400/70' : 'text-white/20'}`}>
                        {charsLeft.toLocaleString()} characters remaining
                      </p>
                    </div>

                    {/* Submit */}
                    <button
                      id="contact-submit"
                      type="submit"
                      disabled={formStatus === 'submitting'}
                      data-cursor="hover"
                      className="w-full py-5 bg-white text-[#050505] museo-label flex items-center justify-center gap-3 hover:bg-white/90 disabled:opacity-50 transition-all active:scale-[0.98] rounded-sm"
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

                    {/* Error feedback */}
                    {formStatus === 'error' && (
                      <div className="flex items-center gap-2 justify-center mt-2">
                        <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                        <p className="text-red-400 text-xs museo-label uppercase tracking-tighter">
                          {errorMessage || 'Something went wrong. Please try again.'}
                        </p>
                      </div>
                    )}

                    {/* reCAPTCHA notice */}
                    <p className="text-white/20 text-[10px] museo-label text-center">
                      Protected by Google reCAPTCHA v3. Your data is handled securely.
                    </p>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Visit;
