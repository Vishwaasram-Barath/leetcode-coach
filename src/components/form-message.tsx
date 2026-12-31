import { errorStyle, successStyle } from "@/components/styles";

// The result of saving. The "status" box is always on the page, because screen
// readers only announce changes inside a box they already know about.
export function FormMessage({ result }: { result: { ok: boolean; message: string } | null }) {
  return (
    <>
      <div role="status">
        {result?.ok && <p className={`mb-3 ${successStyle}`}>{result.message}</p>}
      </div>
      {result && !result.ok && (
        <p role="alert" className={`mb-3 ${errorStyle}`}>
          {result.message}
        </p>
      )}
    </>
  );
}
