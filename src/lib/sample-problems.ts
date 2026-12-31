import type { TileState } from "./map-tile";

// Made-up results, shown to visitors who haven't signed in.
export const sampleProblems: { number: number; title: string; state: TileState }[] = [
  { number: 217, title: "Contains Duplicate", state: "proven" },
  { number: 242, title: "Valid Anagram", state: "proven" },
  { number: 1, title: "Two Sum", state: "proven" },
  { number: 125, title: "Valid Palindrome", state: "one-pass" },
  { number: 20, title: "Valid Parentheses", state: "proven" },
  { number: 704, title: "Binary Search", state: "one-pass" },
  { number: 206, title: "Reverse Linked List", state: "solved" },
  { number: 49, title: "Group Anagrams", state: "solved" },
  { number: 121, title: "Best Time to Buy and Sell Stock", state: "one-pass" },
  { number: 15, title: "3Sum", state: "code" },
  { number: 155, title: "Min Stack", state: "solved" },
  { number: 853, title: "Car Fleet", state: "unsolved" },
  { number: 70, title: "Climbing Stairs", state: "solved" },
  { number: 200, title: "Number of Islands", state: "code" },
  { number: 23, title: "Merge K Sorted Lists", state: "untried" },
  { number: 84, title: "Largest Rectangle in Histogram", state: "untried" },
];
