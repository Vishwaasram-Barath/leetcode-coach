import { groupByTopic } from "@/lib/independence-map";

export type ProblemChoice = { number: number; title: string; topic?: string };

// The <option>s for choosing a problem. With topics they are grouped, in the
// NeetCode 150's order. Blind redo passes no topics, because a topic is a hint.
export function ProblemOptions({ problems }: { problems: ProblemChoice[] }) {
  const option = ({ number, title }: ProblemChoice) => (
    <option key={number} value={number}>
      {number}. {title}
    </option>
  );
  const withTopics = problems.flatMap((p) => (p.topic ? [{ ...p, topic: p.topic }] : []));
  if (withTopics.length < problems.length) return problems.map(option);
  return groupByTopic(withTopics).map(({ topic, problems }) => (
    <optgroup key={topic} label={topic}>
      {problems.map(option)}
    </optgroup>
  ));
}
