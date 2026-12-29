"use client";

import {
  AddToCartButton,
  BookmarkButton,
  ConfirmButton,
  CopyButton,
  CountdownButton,
  FollowButton,
  GenerateButton,
  LockButton,
  MuteButton,
  RetryButton,
  SubscribeButton,
  UndoDeleteButton,
  UploadButton,
  UpvoteButton,
  LikeButton,
  NotifyButton,
  ProgressButton,
  SendButton,
  StepsButton,
} from "./index";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function Cell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-28 flex-col items-center justify-center gap-4 rounded-xl border border-border/60 p-5">
      {children}
      <span className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">{label}</span>
    </div>
  );
}

export default function StateButtonsDemo() {
  return (
    <div className="grid w-full grid-cols-1 gap-3 p-6 sm:grid-cols-2 lg:grid-cols-3">
      <Cell label="Copy">
        <CopyButton value="pnpm dlx shadcn add animated-button" label="Copy command" />
      </Cell>
      <Cell label="Two-step confirm">
        <ConfirmButton action={() => wait(900)} successLabel="Deleted">
          Delete project
        </ConfirmButton>
      </Cell>
      <Cell label="Follow">
        <FollowButton />
      </Cell>
      <Cell label="Like">
        <LikeButton count={128} />
      </Cell>
      <Cell label="Download progress">
        <ProgressButton
          action={async (report) => {
            for (let i = 1; i <= 20; i++) {
              await wait(90);
              report(i / 20);
            }
          }}
        >
          Download
        </ProgressButton>
      </Cell>
      <Cell label="Resend countdown">
        <CountdownButton seconds={10}>Resend code</CountdownButton>
      </Cell>
      <Cell label="Send">
        <SendButton action={() => wait(700)} />
      </Cell>
      <Cell label="Add to cart">
        <AddToCartButton />
      </Cell>
      <Cell label="Bookmark · Notify">
        <div className="flex gap-2">
          <BookmarkButton />
          <NotifyButton />
        </div>
      </Cell>
      <Cell label="Multi-step">
        <StepsButton
          steps={[
            { label: "Uploading", run: () => wait(900) },
            { label: "Processing", run: () => wait(900) },
            { label: "Publishing", run: () => wait(700) },
          ]}
        >
          Deploy site
        </StepsButton>
      </Cell>
      <Cell label="Upvote">
        <UpvoteButton count={42} />
      </Cell>
      <Cell label="Retry (fails first)">
        <RetryButton action={(() => { let n = 0; return () => wait(800).then(() => { if (n++ % 2 === 0) throw new Error("x"); }); })()}>Connect</RetryButton>
      </Cell>
      <Cell label="Generate (AI)">
        <GenerateButton action={() => wait(1600)} />
      </Cell>
      <Cell label="Upload">
        <UploadButton upload={async (_f, report) => { for (let i = 1; i <= 20; i++) { await wait(70); report(i / 20); } }} />
      </Cell>
      <Cell label="Subscribe">
        <SubscribeButton action={() => wait(900)} />
      </Cell>
      <Cell label="Undo delete">
        <UndoDeleteButton action={() => undefined} />
      </Cell>
      <Cell label="Mute · Lock">
        <div className="flex items-center gap-2">
          <MuteButton />
          <LockButton />
        </div>
      </Cell>
    </div>
  );
}
