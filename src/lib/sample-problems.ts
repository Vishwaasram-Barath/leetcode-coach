import type { Evidence } from "./evidence";

export type SampleProblem = {
  number: number;
  title: string;
  evidence: Evidence;
};

// Made-up results. A database will replace this file in a later step.
export const sampleProblems: SampleProblem[] = [
  { number: 704, title: "Binary Search", evidence: "proven" },
  { number: 206, title: "Reverse Linked List", evidence: "tracked" },
  { number: 70, title: "Climbing Stairs", evidence: "self-reported" },
];
