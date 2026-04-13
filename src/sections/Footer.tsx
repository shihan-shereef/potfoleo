import { ArrowUpRight, Instagram, Twitter, Facebook, Linkedin, Youtube, Globe } from 'lucide-react';
import { footerConfig } from '../config';
import CurvedLoop from '../components/CurvedLoop';

const socialIconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Instagram,
  Twitter,
  Facebook,
  Linkedin,
  Youtube,
  Globe,
};

const Footer = () => {
  const currentYear = new Date().getFullYear();

  if (!footerConfig.brandName) return null;

  return (
    <footer className="relative w-full bg-[#050505] overflow-hidden">
      {/* Curved Marquee Section */}
      {footerConfig.marqueeText && (
        <div className="overflow-hidden border-t border-white/10 py-20">
          <CurvedLoop 
            marqueeText={footerConfig.marqueeText}
            speed={2}
            curveAmount={200}
            interactive={true}
            className="museo-headline text-[8vw] fill-white/90"
          />
        </div>
      )}

      {/* Footer Content */}
      <div className="px-8 lg:px-16 pb-16 pt-0 border-t border-white/10">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
            {/* Brand Column */}
            <div className="lg:col-span-2">
              <h3 className="museo-headline text-white text-2xl mb-4">
                {footerConfig.brandName}
              </h3>
              <p className="museo-body text-white/60 text-sm max-w-sm mb-6">
                {footerConfig.brandDescription}
              </p>
              <div className="flex items-center gap-4">
                {footerConfig.socialLinks.map((link, i) => {
                  const IconComponent = socialIconMap[link.label] || Globe;
                  return (
                    <a
                      key={i}
                      href={link.href}
                      data-cursor="hover"
                      className="w-10 h-10 border border-white/20 flex items-center justify-center text-white/60 hover:text-white hover:border-white/40 transition-colors"
                    >
                      <IconComponent className="w-4 h-4" />
                    </a>
                  );
                })}
              </div>
            </div>

            {/* Quick Links */}
            {footerConfig.quickLinks.length > 0 && (
              <div>
                <h4 className="museo-label text-white/50 mb-6">{footerConfig.quickLinksTitle}</h4>
                <ul className="space-y-3">
                  {footerConfig.quickLinks.map((link, i) => (
                    <li key={i}>
                      <a
                        href={link.href}
                        data-cursor="hover"
                        className="group museo-body text-white/70 text-sm hover:text-white transition-colors flex items-center gap-2"
                      >
                        {link.label}
                        <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Contact */}
            {footerConfig.contactItems.length > 0 && (
              <div>
                <h4 className="museo-label text-white/50 mb-6">{footerConfig.contactTitle}</h4>
                <ul className="space-y-3">
                  {footerConfig.contactItems.map((item, i) => (
                    <li
                      key={i}
                      className="museo-body text-white/70 text-sm"
                      dangerouslySetInnerHTML={{ __html: item }}
                    />
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Bottom Bar */}
          <div className="flex flex-col md:flex-row items-center justify-between pt-8 border-t border-white/10">
            <p className="museo-body text-white/40 text-xs mb-4 md:mb-0">
              {currentYear} {footerConfig.brandName}. All rights reserved.
            </p>
            {footerConfig.bottomLinks.length > 0 && (
              <div className="flex items-center gap-6">
                {footerConfig.bottomLinks.map((link, i) => (
                  <a
                    key={i}
                    href={link.href}
                    data-cursor="hover"
                    className="museo-body text-white/40 text-xs hover:text-white/70 transition-colors"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
