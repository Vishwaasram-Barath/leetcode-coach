import { mutedStyle } from "@/components/styles";
import type { LoadedTags } from "@/lib/load-mistakes";

// Tick boxes named "mistake". `selected` lists the ids ticked at the start.
export function MistakeCheckboxes({
  loaded,
  selected = "",
}: {
  loaded: LoadedTags;
  selected?: string;
}) {
  if (!loaded.tags) return <p className={`text-sm ${mutedStyle}`}>{loaded.message}</p>;
  const ticked = new Set(selected.split(","));
  return (
    <fieldset>
      <legend className="font-medium">Mistakes you made (optional)</legend>
      <div className="mt-1 grid gap-x-4 sm:grid-cols-2">
        {loaded.tags.map((tag) => (
          <label key={tag.id} className="flex items-center min-h-11 gap-3 rounded-lg px-2 hover:bg-raised">
            <input type="checkbox" name="mistake" className="size-5 shrink-0 accent-action" value={tag.id} defaultChecked={ticked.has(String(tag.id))} />
            {tag.name}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
