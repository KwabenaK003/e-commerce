import type { Metadata } from 'next';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { siteConfig, whatsappLink } from '@/config/site';
import { ContactMap } from '@/components/ContactMap';

export const metadata: Metadata = { title: 'Contact us' };

export default function ContactPage() {
  const wa = whatsappLink(`Hello ${siteConfig.name}`);
  return (
    <article className="mx-auto max-w-5xl space-y-8 py-4 sm:py-8">
      <header className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-extrabold uppercase tracking-[.18em] text-primary">Contact us</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-5xl">We&apos;re here to <span className="text-primary">help you.</span></h1>
        <p className="mt-4 text-base leading-7 text-muted-foreground">Questions about products, delivery, or your order? Choose the contact method that works best for you.</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <a href={`tel:${siteConfig.supportPhone.replace(/\s/g, '')}`} className="group rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/10">
          <span className="grid size-11 place-items-center rounded-full bg-secondary text-primary"><Phone className="size-5" /></span>
          <h2 className="mt-4 font-extrabold">Call us</h2>
          <p className="mt-1 text-sm text-muted-foreground">{siteConfig.supportPhone}</p>
          <span className="mt-4 inline-block text-sm font-bold text-primary">Call now →</span>
        </a>
        {siteConfig.supportEmail && <a href={`mailto:${siteConfig.supportEmail}`} className="group rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/10">
          <span className="grid size-11 place-items-center rounded-full bg-secondary text-primary"><Mail className="size-5" /></span>
          <h2 className="mt-4 font-extrabold">Email us</h2>
          <p className="mt-1 break-words text-sm text-muted-foreground">{siteConfig.supportEmail}</p>
          <span className="mt-4 inline-block text-sm font-bold text-primary">Send email →</span>
        </a>}
        {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="group rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/10">
          <span className="grid size-11 place-items-center rounded-full bg-accent text-accent-foreground"><MessageCircle className="size-5" /></span>
          <h2 className="mt-4 font-extrabold">WhatsApp us</h2>
          <p className="mt-1 text-sm text-muted-foreground">Quick questions, answered.</p>
          <span className="mt-4 inline-block text-sm font-bold text-primary">Start chat →</span>
        </a>}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <span className="grid size-11 place-items-center rounded-full bg-secondary text-primary"><MapPin className="size-5" /></span>
          <h2 className="mt-4 font-extrabold">Our address</h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">{siteConfig.address}</p>
        </div>
      </div>

      <ContactMap address={siteConfig.address} />
      <p className="text-center text-sm text-muted-foreground">Have your order number ready and we can help faster.</p>
    </article>
  );
}
