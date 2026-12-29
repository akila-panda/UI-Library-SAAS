"use client";

import { BlogPost } from "./index";

function Cover() {
  return (
    <div className="relative size-full bg-gradient-to-br from-primary/30 via-muted to-chart-2/30">
      <div className="absolute inset-x-[12%] bottom-[18%] flex items-end gap-3">
        {[40, 64, 48, 82, 58].map((h, i) => (
          <span key={i} style={{ height: `${h}px` }} className="flex-1 rounded-t-md bg-primary/60" />
        ))}
      </div>
    </div>
  );
}

export default function BlogPostDemo() {
  return (
    <BlogPost
      category="Engineering"
      title="Designing motion that respects the people watching it"
      excerpt="Animation earns its place when it explains something. Here is how we decide what moves, how far and for how long."
      date="2026-11-03"
      author={{
        name: "Maya Okafor",
        role: "Design engineer",
        bio: "Maya builds interface systems and writes about the craft of making them feel calm.",
      }}
      coverVisual={<Cover />}
      coverCaption="Five bars, one idea: motion should have a reason."
      tags={["Motion", "Accessibility", "Design systems"]}
      related={[
        { title: "A token system for motion", href: "#tokens", category: "Design", excerpt: "One source of truth for durations, easings and springs.", date: "2026-10-12" },
        { title: "Testing reduced motion", href: "#testing", category: "Engineering", excerpt: "Make the quiet path as good as the lively one.", date: "2026-09-21" },
        { title: "Keyboard first", href: "#keyboard", category: "Accessibility", excerpt: "Focus order is a design decision.", date: "2026-08-30" },
      ]}
    >
      <p>
        Every animation is a small promise: <em>this change matters, look here.</em> Break that promise often enough and people stop looking.
      </p>
      <h2>Start with purpose</h2>
      <p>Before picking a curve, name the job the movement does. Typically it is one of these:</p>
      <ul>
        <li>Show where something came from or went.</li>
        <li>Confirm that an action landed.</li>
        <li>Guide attention to the next step.</li>
      </ul>
      <h2>Choose a small vocabulary</h2>
      <p>
        A handful of durations and springs, used everywhere, beats a hundred bespoke values. Read them from tokens so that a single change updates the whole product.
      </p>
      <h3>Distances</h3>
      <p>Short travel reads as polish. Long travel reads as a delay.</p>
      <blockquote>If you can't say what a motion explains, remove it.</blockquote>
      <h3>Timing</h3>
      <p>
        Keep interface feedback under a quarter of a second and let larger reveals take their time. See <a href="#tokens">our token guide</a>.
      </p>
      <pre>
        <code>{`const t = reduced ? { duration: 0 } : spring.gentle;`}</code>
      </pre>
      <h2>Always offer the quiet path</h2>
      <p>
        People who ask for less motion should still get a complete experience: fades instead of travel, and no looping decoration at all.
      </p>
      <h2>Ship, then watch</h2>
      <p>Test with the keyboard, with a screen reader, and with motion turned off. Then ship it and listen.</p>
    </BlogPost>
  );
}
