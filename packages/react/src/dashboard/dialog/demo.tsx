import {
  Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
  type DialogSize, type DialogVariant,
} from "./index";

const btn =
  "inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const primary = `${btn} bg-primary text-primary-foreground hover:bg-primary/90`;
const outline = `${btn} border border-border bg-background hover:bg-muted`;

function Example({ label, variant, size, long }: { label: string; variant: DialogVariant; size?: DialogSize; long?: boolean }) {
  return (
    <Dialog>
      <DialogTrigger className={outline}>{label}</DialogTrigger>
      <DialogContent variant={variant} size={size}>
        <DialogHeader>
          <DialogTitle>{variant === "center" ? "Delete project?" : "Project settings"}</DialogTitle>
          <DialogDescription>
            {variant === "center" ? "This removes the project and its 14 deployments. You can't undo this." : "Rename the project, change its region or invite teammates."}
          </DialogDescription>
        </DialogHeader>
        {long && (
          <DialogBody>
            {Array.from({ length: 8 }, (_, i) => (
              <p key={i} className="mb-3 text-muted-foreground">Environment variable group {i + 1} is shared with every preview deployment in this project.</p>
            ))}
          </DialogBody>
        )}
        <DialogFooter>
          <DialogClose className={outline}>Cancel</DialogClose>
          <DialogClose className={primary}>{variant === "center" ? "Delete" : "Save changes"}</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function DialogDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3 p-12">
      <Example label="Center" variant="center" size="sm" />
      <Example label="Sheet" variant="sheet" size="lg" long />
      <Example label="Drawer" variant="drawer" size="lg" />
      <Example label="Full screen" variant="center" size="full" long />
    </div>
  );
}
