"use client";

import { useState } from "react";
import { Mail, MessageSquare, MapPin, Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";

export default function ContactPage() {
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);

    // Simulate submission (replace with actual API call when ready)
    await new Promise((r) => setTimeout(r, 1000));
    toast.success("Message sent! We'll get back to you soon.");
    (e.target as HTMLFormElement).reset();
    setSubmitting(false);
  };

  return (
    <div className="py-16 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <Badge variant="secondary" className="mb-3">
            Contact
          </Badge>
          <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-50 mb-4">
            Get in Touch
          </h1>
          <p className="text-lg text-zinc-600 dark:text-zinc-400 max-w-xl mx-auto">
            Have a question, feedback, or need help? We&apos;d love to hear from
            you.
          </p>
        </div>

        <div className="grid gap-12 md:grid-cols-3">
          {/* Contact Info */}
          <div className="space-y-6">
            <Card>
              <CardContent className="flex items-start gap-4 p-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-violet-600 dark:bg-violet-950 dark:text-violet-400">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-medium text-zinc-900 dark:text-zinc-50">
                    Email
                  </h3>
                  <a
                    href="mailto:support@lumitab.in"
                    className="text-sm text-violet-600 hover:underline dark:text-violet-400"
                  >
                    support@lumitab.in
                  </a>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-start gap-4 p-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-violet-600 dark:bg-violet-950 dark:text-violet-400">
                  <MessageSquare className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-medium text-zinc-900 dark:text-zinc-50">
                    Sales
                  </h3>
                  <a
                    href="mailto:sales@lumitab.in"
                    className="text-sm text-violet-600 hover:underline dark:text-violet-400"
                  >
                    sales@lumitab.in
                  </a>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-start gap-4 p-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-violet-600 dark:bg-violet-950 dark:text-violet-400">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-medium text-zinc-900 dark:text-zinc-50">
                    Location
                  </h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    India
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Contact Form */}
          <div className="md:col-span-2">
            <Card>
              <CardContent className="p-6">
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                        Name
                      </label>
                      <Input name="name" placeholder="Your name" required />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                        Email
                      </label>
                      <Input
                        name="email"
                        type="email"
                        placeholder="you@example.com"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                      Subject
                    </label>
                    <Input
                      name="subject"
                      placeholder="How can we help?"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                      Message
                    </label>
                    <Textarea
                      name="message"
                      placeholder="Tell us more..."
                      rows={5}
                      required
                    />
                  </div>

                  <Button type="submit" className="gap-2" disabled={submitting}>
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    Send Message
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
