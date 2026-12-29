import { useState } from 'react';
import { CheckCircle2, Mail, MapPin, MessageSquare } from 'lucide-react';
import { Breadcrumb, Button, ErrorMessage, Input, PageContainer, Textarea } from '@/components/common';
import { ROUTES } from '@/constants/routes';

export function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError('Please fill in your name, email address, and message.');
      return;
    }
    setSubmitted(true);
  };

  return (
    <PageContainer className="py-10 sm:py-12">
      <Breadcrumb items={[{ label: 'Home', to: ROUTES.HOME }, { label: 'Contact' }]} />

      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h1 className="text-3xl font-extrabold text-content sm:text-4xl">Get in touch</h1>
          <p className="mt-3 text-base leading-relaxed text-content-secondary">
            Have a question about BlogSphere, feedback on the editorial experience, or a partnership
            inquiry? Drop us a note.
          </p>

          <div className="mt-8 space-y-4">
            {[
              { icon: Mail, label: 'Email', value: 'hello@blogsphere.example.com' },
              { icon: MessageSquare, label: 'Response time', value: 'Within 1–2 business days' },
              { icon: MapPin, label: 'Location', value: 'Remote-first editorial team' },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="editorial-card flex items-center gap-4 p-4">
                <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600 dark:bg-primary-950/70 dark:text-primary-300">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-content-muted">
                    {label}
                  </p>
                  <p className="text-sm font-medium text-content">{value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="editorial-card p-6 sm:p-8">
            {submitted ? (
              <div className="py-10 text-center">
                <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-300">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <h2 className="text-xl font-bold text-content">Message preview received</h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-content-secondary">
                  This is a Phase 2 UI preview. Email delivery via Nodemailer will be connected in
                  a later phase.
                </p>
                <Button
                  variant="outline"
                  className="mt-6"
                  onClick={() => {
                    setSubmitted(false);
                    setForm({ name: '', email: '', subject: '', message: '' });
                  }}
                >
                  Send another message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <h2 className="text-xl font-bold text-content">Send us a message</h2>
                {error && <ErrorMessage message={error} />}
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Full name"
                    placeholder="Alex Morgan"
                    value={form.name}
                    onChange={handleChange('name')}
                  />
                  <Input
                    label="Email address"
                    type="email"
                    placeholder="alex@example.com"
                    value={form.email}
                    onChange={handleChange('email')}
                  />
                </div>
                <Input
                  label="Subject"
                  placeholder="How can we help?"
                  value={form.subject}
                  onChange={handleChange('subject')}
                />
                <Textarea
                  label="Message"
                  rows={5}
                  placeholder="Write your message here..."
                  value={form.message}
                  onChange={handleChange('message')}
                />
                <Button type="submit" size="lg" className="w-full sm:w-auto">
                  Send message
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
