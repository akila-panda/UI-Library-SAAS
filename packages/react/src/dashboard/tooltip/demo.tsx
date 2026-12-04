import { Tooltip, TooltipProvider } from "./index";

const btn =
  "inline-flex h-9 items-center rounded-lg border border-border bg-background px-3 text-sm font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export default function TooltipDemo() {
  return (
    <TooltipProvider>
      <div className="flex flex-col items-center gap-10 p-16">
        <div className="flex flex-wrap items-center justify-center gap-3">
          {(["top", "right", "bottom", "left"] as const).map((side) => (
            <Tooltip key={side} side={side} content={`Opens on the ${side}`}>
              <button type="button" className={btn}>{side}</button>
            </Tooltip>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Tooltip variant="inverse" content="Copy link to clipboard">
            <button type="button" className={btn}>Inverse</button>
          </Tooltip>
          <Tooltip arrow={false} delay={0} content="No arrow, no delay">
            <button type="button" className={btn}>Instant, no arrow</button>
          </Tooltip>
          <Tooltip side="bottom" content="Tooltips describe; they never hold actions.">
            <button type="button" className={btn} aria-label="Help">?</button>
          </Tooltip>
        </div>
      </div>
    </TooltipProvider>
  );
}
