"use client";

import { Inbox, type InboxMessage } from "./index";

const messages: InboxMessage[] = [
  {
    id: "m1", folder: "inbox", read: false, starred: true, labels: ["Design"],
    from: { name: "Priya Raman", email: "priya@example.com" },
    subject: "Review notes for the onboarding flow",
    preview: "I went through the new steps and left a few thoughts on the copy.",
    date: "2026-12-14T09:20:00Z",
    body: (<><p>Hi,</p><p>I went through the new onboarding steps and left a few thoughts on the copy. The second step asks for too much at once, so splitting it would help.</p><p>Happy to pair on it tomorrow.</p><p>Priya</p></>),
  },
  {
    id: "m2", folder: "inbox", read: false,
    from: { name: "Tomás Herrera", email: "tomas@example.com" },
    subject: "Lunch on Thursday?",
    preview: "The new place near the station has opened. Are you free around one?",
    date: "2026-12-13T16:05:00Z",
    body: (<><p>The new place near the station has opened. Are you free around one on Thursday?</p><p>Tomás</p></>),
  },
  {
    id: "m3", folder: "inbox", read: true, labels: ["Billing"],
    from: { name: "Northwind Billing", email: "billing@example.com" },
    subject: "Your December invoice is ready",
    preview: "Your invoice for December is attached. No action is needed.",
    date: "2026-12-10T07:00:00Z",
    body: (<><p>Your invoice for December is ready to download from your account.</p><p>No action is needed. The amount will be charged on the 15th.</p></>),
  },
  {
    id: "m4", folder: "inbox", read: true,
    from: { name: "Aiko Tanaka", email: "aiko@example.com" },
    subject: "Photos from the offsite",
    preview: "Sharing the folder now. Pick your favourites and I'll order prints.",
    date: "2026-12-08T12:40:00Z",
    body: (<><p>Sharing the folder now. Pick your favourites and I'll order prints for the wall.</p><p>Aiko</p></>),
  },
  {
    id: "m5", folder: "archive", read: true,
    from: { name: "Lena Fischer", email: "lena@example.com" },
    subject: "Welcome to the team",
    preview: "We're so glad you're joining. Here is what your first week looks like.",
    date: "2026-11-28T08:15:00Z",
    body: (<p>We're so glad you're joining. Your first week is mostly meeting people and getting set up.</p>),
  },
];

export default function InboxDemo() {
  return <Inbox defaultMessages={messages} className="h-[34rem]" />;
}
