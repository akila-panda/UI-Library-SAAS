import * as React from "react";
import { cn } from "@/lib/utils";
import { AuroraBackground } from "@/components/ui/aurora-background";
import { DotPattern } from "@/components/ui/dot-pattern";
import { FlipWords } from "@/components/ui/flip-words";
import { MagneticButton } from "@/components/ui/magnetic-button";

export interface HeroAction {
  /** Button label. */
  label: React.ReactNode;
  /** Renders a link when set, otherwise a button. */
  href?: string;
  target?: string;
  rel?: string;
  onClick?: React.MouseEventHandler<HTMLElement>;
}

export interface HeroCenteredProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** Background style. */
  variant?: "aurora" | "dots";
  /** Small pill above the headline (e.g. an announcement or link). */
  eyebrow?: React.ReactNode;
  /** Headline text before the rotating words. */
  title: React.ReactNode;
  /** Words that rotate inside the headline. Omit for a static headline. */
  words?: string[];
  /** Headline text after the rotating words. */
  titleEnd?: React.ReactNode;
  /** Supporting paragraph. */
  description?: React.ReactNode;
  /** Main call to action. */
  primaryAction?: HeroAction;
  /** Secondary, quieter call to action. */
  secondaryAction?: HeroAction;
  /** Passed to `AuroraBackground` when `variant="aurora"`. */
  auroraProps?: Omit<React.ComponentProps<typeof AuroraBackground>, "children">;
  /** Passed to `DotPattern` when `variant="dots"`. */
  dotPatternProps?: React.ComponentProps<typeof DotPattern>;
  /** Passed to `FlipWords`. */
  flipWordsProps?: Partial<React.ComponentProps<typeof FlipWords>>;
  /** Optional slot below the actions (product shot, logos, social proof). */
  children?: React.ReactNode;
}

/** Entrance: distance.reveal + ease.enter + stagger.base (max 8), all from CSS tokens. Under reduced motion the tokens collapse to a 150 ms fade. */
const enter = (i: number): { className: string; style: React.CSSProperties } => ({
  className:
    "animate-in fade-in-0 slide-in-from-bottom-[var(--distance-reveal)] fill-mode-backwards duration-(--duration-hero) ease-(--ease-enter)",
  style: { animationDelay: `calc(var(--stagger-base) * ${Math.min(i, 8)})` },
});

function HeroButton({ action, variant }: { action: HeroAction; variant: "solid" | "outline" }) {
  const { label, href, ...rest } = action;
  if (href) {
    return (
      <MagneticButton asChild size="lg" variant={variant}>
        <a href={href} {...rest}>
          {label}
        </a>
      </MagneticButton>
    );
  }
  return (
    <MagneticButton size="lg" variant={variant} {...rest}>
      {label}
    </MagneticButton>
  );
}

export function HeroCentered({
  variant = "aurora",
  eyebrow,
  title,
  words,
  titleEnd,
  description,
  primaryAction,
  secondaryAction,
  auroraProps,
  dotPatternProps,
  flipWordsProps,
  children,
  className,
  ...props
}: HeroCenteredProps) {
  const content = (
    <div className="relative mx-auto flex w-full max-w-3xl flex-col items-center gap-6 px-6 py-20 text-center sm:py-28">
      {eyebrow && (
        <div
          {...enter(0)}
          className={cn(
            enter(0).className,
            "inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-3 py-1 text-sm text-muted-foreground backdrop-blur-sm",
          )}
        >
          {eyebrow}
        </div>
      )}

      <h1
        {...enter(1)}
        className={cn(enter(1).className, "text-balance text-4xl font-semibold tracking-tight text-foreground sm:text-5xl md:text-6xl")}
      >
        {title}
        {words && words.length > 0 && (
          <>
            {" "}
            <FlipWords words={words} highlightClassName="text-primary" {...flipWordsProps} />
          </>
        )}
        {titleEnd && <> {titleEnd}</>}
      </h1>

      {description && (
        <p
          {...enter(2)}
          className={cn(enter(2).className, "max-w-xl text-pretty text-base text-muted-foreground sm:text-lg")}
        >
          {description}
        </p>
      )}

      {(primaryAction || secondaryAction) && (
        <div
          {...enter(3)}
          className={cn(enter(3).className, "flex flex-wrap items-center justify-center gap-3 pt-2")}
        >
          {primaryAction && <HeroButton action={primaryAction} variant="solid" />}
          {secondaryAction && <HeroButton action={secondaryAction} variant="outline" />}
        </div>
      )}

      {children && (
        <div {...enter(4)} className={cn(enter(4).className, "w-full pt-10")}>
          {children}
        </div>
      )}
    </div>
  );

  return (
    <section data-slot="hero-centered" data-variant={variant} className={cn("relative w-full", className)} {...props}>
      {variant === "aurora" ? (
        <AuroraBackground {...auroraProps} className={cn("w-full", auroraProps?.className)}>
          {content}
        </AuroraBackground>
      ) : (
        <div className="relative isolate overflow-hidden bg-background">
          <DotPattern
            aria-hidden
            pattern="dots"
            fade="radial"
            {...dotPatternProps}
            className={cn("absolute inset-0 -z-10 size-full text-muted-foreground/40", dotPatternProps?.className)}
          />
          {content}
        </div>
      )}
    </section>
  );
}
