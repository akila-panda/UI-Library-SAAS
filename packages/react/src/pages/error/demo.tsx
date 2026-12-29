import { ErrorPage } from "./index";

export default function ErrorDemo() {
  return (
    <ErrorPage
      primaryAction={{ label: "Back to home", href: "/" }}
      secondaryAction={{ label: "Contact support", href: "/contact" }}
    />
  );
}

export function ServerErrorDemo() {
  return (
    <ErrorPage
      variant="500"
      digest="err_7f3a9c21"
      primaryAction={{ label: "Try again", onClick: () => window.location.reload() }}
      secondaryAction={{ label: "Status page", href: "/status" }}
    />
  );
}
