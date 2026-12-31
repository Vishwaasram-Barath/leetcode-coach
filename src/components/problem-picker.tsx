import { buttonStyle, fieldStyle } from "@/components/styles";

// Choose a problem, then go to `action?problem=<number>`. A plain form, so it
// works without any JavaScript.
export function ProblemPicker({
  action,
  problems,
}: {
  action: string;
  problems: { number: number; title: string }[];
}) {
  if (problems.length === 0) return <p>There are no problems in the database yet.</p>;
  return (
    <form action={action} className="space-y-4">
      <label className="block font-medium">
        Problem
        <select name="problem" required defaultValue="" className={fieldStyle}>
          <option value="" disabled>
            Choose a problem…
          </option>
          {problems.map((problem) => (
            <option key={problem.number} value={problem.number}>
              {problem.number}. {problem.title}
            </option>
          ))}
        </select>
      </label>
      <button className={buttonStyle}>Choose</button>
    </form>
  );
}
