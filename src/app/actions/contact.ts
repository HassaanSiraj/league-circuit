"use server";

import { contactFormEmail, sendEmail, SENDERS } from "@/lib/email";
import { s, type ActionState } from "@/lib/form";

export async function submitContact(_prev: ActionState, formData: FormData): Promise<ActionState> {
  // honeypot: humans never see this field; bots fill it
  if (s(formData, "website")) return { ok: true };

  const name = s(formData, "name");
  const email = s(formData, "email");
  const message = s(formData, "message");
  if (!name || !email || !message) return { error: "All fields are required." };
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: "That doesn't look like an email address." };
  if (message.length > 5000) return { error: "Message is too long (5000 characters max)." };

  const to = process.env.CONTACT_EMAIL;
  if (!to) return { error: "The contact form isn't configured on this server." };

  const sent = await sendEmail(to, contactFormEmail(name, email, message), {
    from: SENDERS.support,
    replyTo: email, // reply lands in the visitor's inbox
  });
  return sent ? { ok: true } : { error: "Couldn't send your message - please try again later." };
}
