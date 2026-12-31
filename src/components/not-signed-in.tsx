import { errorStyle } from "@/components/styles";
import { cannotConnect } from "@/lib/session-state";

// Shown in place of a page's content when there is no checked user.
export function NotSignedIn({ status }: { status: "signed-out" | "unreachable" }) {
  if (status === "signed-out") return <p>Please sign in on the home page first.</p>;
  return (
    <p role="alert" className={errorStyle}>
      {cannotConnect}
    </p>
  );
}
