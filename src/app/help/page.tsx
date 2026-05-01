'use client';
import React, { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { HelpCircle, Search, ChevronDown, BookOpen, Shield, Wand2, FolderOpen, MessageCircle, ExternalLink } from 'lucide-react';

interface FAQItem {
  q: string;
  a: string;
}

interface GuideItem {
  icon: React.ReactNode;
  title: string;
  desc: string;
  steps: string[];
}

const faqs: FAQItem[] = [
  { q: 'How do I add a new password?', a: 'Navigate to the Vault page and click the "+ Add Password" button in the top right. Fill in the site name, username, and password fields. You can also use the built-in generator to create a strong password.' },
  { q: 'How does the password generator work?', a: 'The Password Generator page lets you customize length (6–64 chars), character types (uppercase, lowercase, numbers, symbols), and exclude ambiguous characters. Use presets for quick configurations or fine-tune manually.' },
  { q: 'What are categories and tags?', a: 'Categories are broad groups (e.g. Banking, Social Media) that help organize your vault. Tags are flexible labels you can apply to multiple passwords for cross-category filtering (e.g. "2fa-enabled", "important").' },
  { q: 'How do I change the app theme?', a: 'Go to Settings → Appearance. You can choose between Dark (deep purple), Light (clean white), and Glass (frosted glass) themes. The theme switcher in the top bar also lets you toggle quickly.' },
  { q: 'Is my data encrypted?', a: 'Yes. All passwords are encrypted using AES-256 before being stored. Your master password is never stored — it is used to derive the encryption key locally on your device.' },
  { q: 'What is a Security Audit?', a: 'The Security Audit scans your vault for weak, reused, or compromised passwords. It gives you a security score and actionable recommendations to improve your overall password health.' },
  { q: 'How do breach alerts work?', a: 'PassVault checks your stored credentials against known data breach databases. If a match is found, you receive an alert with details about the breach and a prompt to update the affected password.' },
  { q: 'Can I export my passwords?', a: 'Yes. Go to Settings → Vault & Backup and choose "Export Vault (CSV)" or "Export Vault (JSON)". Keep exported files secure as they contain unencrypted data.' },
];

const guides: GuideItem[] = [
  {
    icon: <BookOpen size={18} />,
    title: 'Getting Started',
    desc: 'Set up your vault in minutes',
    steps: ['Create your account and set a strong master password', 'Add your first password using the "+ Add Password" button', 'Organize entries with categories and tags', 'Run a Security Audit to check your vault health'],
  },
  {
    icon: <Shield size={18} />,
    title: 'Securing Your Vault',
    desc: 'Best practices for maximum security',
    steps: ['Enable Two-Factor Authentication in Settings → Security', 'Turn on Auto-Lock to lock after inactivity', 'Enable Clipboard Clear to auto-wipe copied passwords', 'Regularly review Breach Alerts on the Dashboard'],
  },
  {
    icon: <Wand2 size={18} />,
    title: 'Using the Generator',
    desc: 'Create unbreakable passwords',
    steps: ['Open the Generator page from the sidebar', 'Choose a preset or customize character types', 'Adjust length with the slider (16+ recommended)', 'Click Copy and paste into your target site'],
  },
  {
    icon: <FolderOpen size={18} />,
    title: 'Organizing with Categories',
    desc: 'Keep your vault tidy',
    steps: ['Go to Categories and click "New Category"', 'Choose a name, color, and icon', 'Assign passwords to categories in the Vault', 'Filter the vault by category using the sidebar'],
  },
];

export default function HelpPage() {
  const [search, setSearch] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [activeGuide, setActiveGuide] = useState<number | null>(null);

  const filteredFaqs = faqs.filter(f =>
    f.q.toLowerCase().includes(search.toLowerCase()) ||
    f.a.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="text-center py-6">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: 'var(--primary)', opacity: 0.9 }}>
            <HelpCircle size={28} color="white" />
          </div>
          <h1 className="text-3xl font-700 tracking-tight mb-2" style={{ color: 'var(--foreground)' }}>Help & Support</h1>
          <p className="text-base" style={{ color: 'var(--muted-foreground)' }}>Everything you need to get the most out of PassVault</p>
          <div className="relative max-w-md mx-auto mt-5">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-foreground)' }} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search help articles..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm border outline-none focus:ring-2 focus:ring-primary/40"
              style={{ backgroundColor: 'var(--input)', borderColor: 'var(--border)', color: 'var(--foreground)' }}
            />
          </div>
        </div>

        {/* Quick guides */}
        {!search && (
          <div>
            <h2 className="text-lg font-600 mb-4" style={{ color: 'var(--foreground)' }}>Quick Guides</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {guides.map((guide, i) => (
                <div key={guide.title} className="glass-card rounded-2xl overflow-hidden">
                  <button
                    onClick={() => setActiveGuide(activeGuide === i ? null : i)}
                    className="w-full p-4 text-left"
                  >
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ backgroundColor: 'var(--primary)', opacity: 0.85, color: 'white' }}>
                      {guide.icon}
                    </div>
                    <p className="text-sm font-600 mb-1" style={{ color: 'var(--foreground)' }}>{guide.title}</p>
                    <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>{guide.desc}</p>
                    <div className="flex items-center gap-1 mt-3 text-xs font-500" style={{ color: 'var(--primary)' }}>
                      <span>{activeGuide === i ? 'Hide steps' : 'View steps'}</span>
                      <ChevronDown size={12} className={`transition-transform ${activeGuide === i ? 'rotate-180' : ''}`} />
                    </div>
                  </button>
                  {activeGuide === i && (
                    <div className="px-4 pb-4 border-t pt-3 animate-slide-up" style={{ borderColor: 'var(--border)' }}>
                      <ol className="space-y-2">
                        {guide.steps.map((step, si) => (
                          <li key={si} className="flex items-start gap-2.5 text-xs" style={{ color: 'var(--muted-foreground)' }}>
                            <span className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 text-[10px] font-700 mt-0.5" style={{ backgroundColor: 'var(--primary)', color: 'white' }}>{si + 1}</span>
                            {step}
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* FAQ */}
        <div>
          <h2 className="text-lg font-600 mb-4" style={{ color: 'var(--foreground)' }}>
            {search ? `Search results (${filteredFaqs.length})` : 'Frequently Asked Questions'}
          </h2>
          {filteredFaqs.length === 0 ? (
            <div className="glass-card rounded-2xl p-8 text-center">
              <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>No results found for "{search}"</p>
            </div>
          ) : (
            <div className="glass-card rounded-2xl overflow-hidden divide-y" style={{ borderColor: 'var(--border)' }}>
              {filteredFaqs.map((faq, i) => (
                <div key={i}>
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-white/3 transition-colors"
                  >
                    <span className="text-sm font-500 pr-4" style={{ color: 'var(--foreground)' }}>{faq.q}</span>
                    <ChevronDown size={16} className={`flex-shrink-0 transition-transform ${openFaq === i ? 'rotate-180' : ''}`} style={{ color: 'var(--muted-foreground)' }} />
                  </button>
                  {openFaq === i && (
                    <div className="px-5 pb-4 animate-slide-up">
                      <p className="text-sm leading-relaxed" style={{ color: 'var(--muted-foreground)' }}>{faq.a}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Contact */}
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: 'var(--accent)', opacity: 0.85 }}>
              <MessageCircle size={18} color="white" />
            </div>
            <div className="flex-1">
              <h3 className="text-base font-600 mb-1" style={{ color: 'var(--foreground)' }}>Still need help?</h3>
              <p className="text-sm mb-4" style={{ color: 'var(--muted-foreground)' }}>
                Can't find what you're looking for? Our support team is here to help you with any questions about PassVault.
              </p>
              <div className="flex flex-wrap gap-3">
                <button className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-600 transition-all hover:opacity-90" style={{ backgroundColor: 'var(--primary)', color: 'white' }}>
                  <MessageCircle size={14} />
                  Contact Support
                </button>
                <button className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-500 border transition-all hover:bg-white/5" style={{ borderColor: 'var(--border)', color: 'var(--muted-foreground)' }}>
                  <ExternalLink size={14} />
                  Documentation
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
