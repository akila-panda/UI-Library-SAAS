"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, animate, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, duration, ease, reduced, spring, stagger } from "@/lib/motion";

export interface NavChild {
  /** Visible label. Also the accessible name when the sidebar is collapsed. */
  label: string;
  /** Link target. Also the key used to match `currentHref`. */
  href: string;
  /** Small count or tag shown at the end of the row (a dot when collapsed). */
  badge?: React.ReactNode;
}

export interface NavItem extends NavChild {
  /** Icon, 18px. Shown when the sidebar is collapsed. */
  icon?: React.ReactNode;
  /** Nested links. The parent becomes an expandable group. */
  children?: NavChild[];
}

export interface DashboardShellProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Navigation tree. One level of nesting. */
  nav: NavItem[];
  /** Show the collapse-to-icons button on desktop. @default true */
  collapsible?: boolean;
  /** Controlled collapsed state. */
  collapsed?: boolean;
  /** Initial collapsed state when uncontrolled. @default false */
  defaultCollapsed?: boolean;
  /** Called when the user collapses or expands the sidebar. */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Brand block at the top of the sidebar. */
  logo?: React.ReactNode;
  /** Content of the top bar, after the toggle buttons. */
  header?: React.ReactNode;
  /** Account block at the bottom of the sidebar. Style collapsed state with `group-data-[collapsed=true]/side:`. */
  user?: React.ReactNode;
  /** Active link. Defaults to the first item; updates itself on click when left unset. */
  currentHref?: string;
  /** Called on every link click. Call `e.preventDefault()` to route client-side. */
  onNavigate?: (item: NavChild, e: React.MouseEvent<HTMLAnchorElement>) => void;
  /** Page content. */
  children?: React.ReactNode;
}

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (v: T) => void) {
  const [inner, setInner] = React.useState(defaultValue);
  const controlled = value !== undefined;
  const set = React.useCallback(
    (v: T) => {
      if (!controlled) setInner(v);
      onChange?.(v);
    },
    [controlled, onChange],
  );
  return [controlled ? value : inner, set] as const;
}

interface SidebarProps {
  nav: NavItem[];
  collapsed: boolean;
  current: string;
  logo?: React.ReactNode;
  user?: React.ReactNode;
  onNavigate: (item: NavChild, e: React.MouseEvent<HTMLAnchorElement>) => void;
  onExpand: () => void;
}

function Sidebar({ nav, collapsed, current, logo, user, onNavigate, onExpand }: SidebarProps) {
  const reducedMotion = useReducedMotion();
  const uid = React.useId();
  const [open, setOpen] = React.useState<Record<string, boolean>>({});

  // Open the group that holds the active link.
  React.useEffect(() => {
    const parent = nav.find((i) => i.children?.some((c) => c.href === current));
    if (parent) setOpen((o) => (o[parent.href] ? o : { ...o, [parent.href]: true }));
  }, [nav, current]);

  const indicator = (
    <motion.span
      aria-hidden="true"
      className="absolute inset-0 rounded-lg bg-muted"
      {...(reducedMotion
        ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: reduced }
        : { layoutId: `${uid}-indicator`, transition: spring.snappy })}
    />
  );

  const row = "group/row relative flex h-9 w-full items-center gap-3 rounded-lg px-2.5 text-start text-sm font-medium text-muted-foreground no-underline transition-colors duration-(--duration-instant) hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-[current=page]:text-foreground";
  const label = "relative min-w-0 flex-1 truncate group-data-[collapsed=true]/side:sr-only";

  const badge = (b: React.ReactNode) =>
    b != null && (
      <>
        <span className="relative ms-auto rounded-full bg-primary/15 px-1.5 text-xs tabular-nums text-primary group-data-[collapsed=true]/side:sr-only">
          {b}
        </span>
        <span aria-hidden="true" className="absolute end-1.5 top-1.5 hidden size-2 rounded-full bg-primary group-data-[collapsed=true]/side:block" />
      </>
    );

  const link = (item: NavChild & { icon?: React.ReactNode }, sub = false) => (
    <a
      href={item.href}
      aria-current={item.href === current ? "page" : undefined}
      title={collapsed && !sub ? item.label : undefined}
      onClick={(e) => onNavigate(item, e)}
      className={cn(row, sub && "h-8 ps-9 font-normal")}
    >
      {item.href === current && indicator}
      {item.icon && <span className="relative grid size-[18px] shrink-0 place-items-center [&>svg]:size-[18px]">{item.icon}</span>}
      <span className={label}>{item.label}</span>
      {badge(item.badge)}
    </a>
  );

  return (
    <div className="group/side flex h-full min-h-0 flex-col" data-collapsed={collapsed}>
      <div className="flex h-14 shrink-0 items-center gap-2 px-3.5 font-semibold">{logo}</div>
      <nav aria-label="Main" className="min-h-0 flex-1 overflow-y-auto p-2">
        <ul className="flex flex-col gap-0.5">
          {nav.map((item) => {
            if (!item.children?.length) return <li key={item.href}>{link(item)}</li>;
            const expanded = !!open[item.href] && !collapsed;
            const childActive = item.children.some((c) => c.href === current);
            const panelId = `${uid}-${item.href}`;
            return (
              <li key={item.href}>
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={panelId}
                  title={collapsed ? item.label : undefined}
                  className={cn(row, childActive && !expanded && "text-foreground")}
                  onClick={() => {
                    if (collapsed) onExpand();
                    setOpen((o) => ({ ...o, [item.href]: collapsed ? true : !o[item.href] }));
                  }}
                >
                  {childActive && !expanded && indicator}
                  {item.icon && <span className="relative grid size-[18px] shrink-0 place-items-center [&>svg]:size-[18px]">{item.icon}</span>}
                  <span className={label}>{item.label}</span>
                  <svg viewBox="0 0 16 16" {...stroke} className={cn("relative size-3.5 shrink-0 transition-transform duration-(--duration-fast) rtl:-scale-x-100 group-data-[collapsed=true]/side:sr-only", expanded && "rotate-90 rtl:rotate-90")}>
                    <path d="m6 3.5 4.5 4.5L6 12.5" />
                  </svg>
                </button>
                <AnimatePresence initial={false}>
                  {expanded && (
                    <ul key="panel" id={panelId} className="mt-0.5 flex flex-col gap-0.5">
                      {item.children.map((c, i) => (
                        <motion.li
                          key={c.href}
                          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -distance.reveal }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, transition: { duration: duration.fast, ease: ease.exit } }}
                          transition={reducedMotion ? reduced : { ...spring.snappy, delay: Math.min(i, stagger.maxItems) * stagger.base }}
                        >
                          {link(c, true)}
                        </motion.li>
                      ))}
                    </ul>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </nav>
      {user && <div className="shrink-0 border-t border-border p-2">{user}</div>}
    </div>
  );
}

/** App layout: collapsible sidebar with nested nav and badges, a top bar, and an off-canvas menu below `lg`. */
export function DashboardShell({
  nav,
  collapsible = true,
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  logo,
  header,
  user,
  currentHref,
  onNavigate,
  className,
  children,
  ...props
}: DashboardShellProps) {
  const reducedMotion = useReducedMotion();
  const [collapsedState, setCollapsed] = useControllable(collapsedProp, defaultCollapsed, onCollapsedChange);
  const collapsed = collapsible && collapsedState;
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [rtl, setRtl] = React.useState(false);
  const [internal, setInternal] = React.useState(nav[0]?.href ?? "");
  const current = currentHref ?? internal;

  const rootRef = React.useRef<HTMLDivElement>(null);
  const mainRef = React.useRef<HTMLDivElement>(null);
  const edge = React.useRef<{ x: number; collapsed: boolean } | null>(null);

  const measure = React.useCallback(() => {
    const el = mainRef.current;
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return getComputedStyle(el).direction === "rtl" ? r.right : r.left;
  }, []);

  React.useLayoutEffect(() => {
    setRtl(!!rootRef.current && getComputedStyle(rootRef.current).direction === "rtl");
  }, []);

  // The sidebar resizes instantly; the content eases from its old inline-start edge (transform only).
  React.useLayoutEffect(() => {
    const el = mainRef.current;
    const x = measure();
    const prev = edge.current;
    edge.current = x == null ? null : { x, collapsed };
    if (!el || x == null || !prev || prev.collapsed === collapsed || prev.x === x) return;
    const controls = reducedMotion
      ? animate(el, { opacity: [0, 1] }, reduced)
      : animate(el, { x: [prev.x - x, 0] }, spring.gentle);
    return () => controls.stop();
  }, [collapsed, reducedMotion, measure]);

  React.useEffect(() => {
    const sync = () => {
      const x = measure();
      if (x != null) edge.current = { x, collapsed };
    };
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, [collapsed, measure]);

  // Close the off-canvas menu when the viewport reaches the desktop layout.
  React.useEffect(() => {
    const mq = window.matchMedia("(min-width: 64rem)");
    const close = () => mq.matches && setMobileOpen(false);
    mq.addEventListener("change", close);
    return () => mq.removeEventListener("change", close);
  }, []);

  const navigate = (item: NavChild, e: React.MouseEvent<HTMLAnchorElement>) => {
    onNavigate?.(item, e);
    setInternal(item.href);
    setMobileOpen(false);
  };

  const iconButton =
    "inline-flex size-9 items-center justify-center rounded-lg text-foreground transition-colors duration-(--duration-instant) hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring";

  return (
    <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
      <div ref={rootRef} className={cn("flex h-dvh w-full overflow-hidden bg-background text-foreground", className)} {...props}>
        <aside
          className={cn(
            "hidden shrink-0 border-e border-border bg-card lg:block",
            collapsed ? "w-16" : "w-60",
          )}
        >
          <Sidebar nav={nav} collapsed={collapsed} current={current} logo={logo} user={user} onNavigate={navigate} onExpand={() => setCollapsed(false)} />
        </aside>

        <div ref={mainRef} className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border px-3">
            <Dialog.Trigger asChild>
              <button type="button" aria-label="Open navigation" className={cn(iconButton, "lg:hidden")}>
                <svg viewBox="0 0 16 16" {...stroke} className="size-[18px]">
                  <path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" />
                </svg>
              </button>
            </Dialog.Trigger>
            {collapsible && (
              <button
                type="button"
                aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                aria-expanded={!collapsed}
                onClick={() => setCollapsed(!collapsed)}
                className={cn(iconButton, "hidden lg:inline-flex")}
              >
                <svg viewBox="0 0 16 16" {...stroke} strokeWidth={1.5} className="size-[18px]">
                  <rect x="2" y="3" width="12" height="10" rx="2" />
                  <path d="M6.5 3v10" />
                </svg>
              </button>
            )}
            <div className="flex min-w-0 flex-1 items-center">{header}</div>
          </header>
          <main className="min-h-0 flex-1 overflow-auto">{children}</main>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div
                className="fixed inset-0 z-50 bg-foreground/40 lg:hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={reduced}
              />
            </Dialog.Overlay>
            <Dialog.Content asChild forceMount aria-describedby={undefined} dir={rtl ? "rtl" : "ltr"}>
              <motion.div
                className="fixed inset-y-0 start-0 z-50 w-64 max-w-[85%] border-e border-border bg-card shadow-lg shadow-foreground/10 focus:outline-none lg:hidden"
                initial={reducedMotion ? { opacity: 0 } : { x: rtl ? "100%" : "-100%" }}
                animate={reducedMotion ? { opacity: 1 } : { x: 0 }}
                exit={reducedMotion ? { opacity: 0, transition: reduced } : { x: rtl ? "100%" : "-100%", transition: { duration: duration.base, ease: ease.exit } }}
                transition={reducedMotion ? reduced : spring.gentle}
              >
                <Dialog.Title className="sr-only">Navigation</Dialog.Title>
                <Sidebar nav={nav} collapsed={false} current={current} logo={logo} user={user} onNavigate={navigate} onExpand={() => {}} />
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
