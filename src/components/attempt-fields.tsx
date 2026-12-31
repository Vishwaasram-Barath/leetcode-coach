import { fieldStyle } from "@/components/styles";
import { helpLevels } from "@/lib/help-level";

export type Pattern = { id: number; name: string };

export type AttemptDefaults = {
  solved?: boolean;
  help_level?: number | null;
  pattern_used_id?: number | null;
  code?: string | null;
  notes?: string | null;
};

// The questions about how an attempt went. With no defaults, the form is
// blank. With defaults, it shows a saved attempt.
export function AttemptFields({
  patterns,
  defaults,
}: {
  patterns: Pattern[];
  defaults?: AttemptDefaults;
}) {
  return (
    <>
      <fieldset>
        <legend className="font-medium">Did you solve it?</legend>
        <div className="mt-1 flex gap-6">
          <label className="flex items-center gap-2 py-1">
            <input type="radio" name="solved" value="yes" required defaultChecked={defaults?.solved === true} />
            Solved
          </label>
          <label className="flex items-center gap-2 py-1">
            <input type="radio" name="solved" value="no" required defaultChecked={defaults?.solved === false} />
            Not solved
          </label>
        </div>
      </fieldset>

      <label className="block font-medium">
        Help level
        <select
          name="help_level"
          required
          defaultValue={defaults ? (defaults.help_level ?? "unknown") : ""}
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
        <select name="pattern" defaultValue={defaults?.pattern_used_id ?? ""} className={fieldStyle}>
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
          defaultValue={defaults?.code ?? ""}
          className={`${fieldStyle} font-mono text-sm`}
        />
      </label>

      <label className="block font-medium">
        Notes (optional)
        <textarea
          name="notes"
          rows={3}
          maxLength={2000}
          defaultValue={defaults?.notes ?? ""}
          className={fieldStyle}
        />
      </label>
    </>
  );
}
