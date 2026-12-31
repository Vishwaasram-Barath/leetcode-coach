import { fieldStyle } from "@/components/styles";
import type { Draft } from "@/lib/drafts";
import { helpLevels } from "@/lib/help-level";

export type Pattern = { id: number; name: string };

// The questions about how an attempt went. `values` are the answers to show
// at the start, as text: an unsaved draft, or a saved attempt being edited.
export function AttemptFields({
  patterns,
  values = {},
}: {
  patterns: Pattern[];
  values?: Draft;
}) {
  return (
    <>
      <fieldset>
        <legend className="font-medium">Did you solve it?</legend>
        <div className="mt-1 flex gap-6">
          <label className="flex items-center gap-2 py-1">
            <input type="radio" name="solved" value="yes" required defaultChecked={values.solved === "yes"} />
            Solved
          </label>
          <label className="flex items-center gap-2 py-1">
            <input type="radio" name="solved" value="no" required defaultChecked={values.solved === "no"} />
            Not solved
          </label>
        </div>
      </fieldset>

      <label className="block font-medium">
        Help level
        <select
          name="help_level"
          required
          defaultValue={values.help_level ?? ""}
          className={fieldStyle}
        >
          <option value="" disabled>
            Choose…
          </option>
          {helpLevels.map((label, level) => (
            <option key={level} value={level}>
              {level} · {label}
            </option>
          ))}
          <option value="unknown">Not sure</option>
        </select>
      </label>

      <label className="block font-medium">
        Pattern used (optional)
        <select name="pattern" defaultValue={values.pattern ?? ""} className={fieldStyle}>
          <option value="">Not sure</option>
          {patterns.map((pattern) => (
            <option key={pattern.id} value={pattern.id}>
              {pattern.name}
            </option>
          ))}
        </select>
      </label>

      <label className="block font-medium">
        Code (optional)
        <textarea
          name="code"
          rows={8}
          maxLength={20000}
          spellCheck={false}
          defaultValue={values.code ?? ""}
          className={`${fieldStyle} font-mono text-sm`}
        />
      </label>

      <label className="block font-medium">
        Notes (optional)
        <textarea
          name="notes"
          rows={3}
          maxLength={2000}
          defaultValue={values.notes ?? ""}
          className={fieldStyle}
        />
      </label>
    </>
  );
}
