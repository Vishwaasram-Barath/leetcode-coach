-- The first problems. Facts and links only: no LeetCode descriptions.

-- For solutions that don't match any pattern on the list.
insert into public.patterns (name) values ('Other');

insert into public.problems (number, title, difficulty, topic, url, expected_pattern_id)
select
  new.number, new.title, new.difficulty, new.topic,
  'https://leetcode.com/problems/' || new.slug || '/',
  -- If a pattern name is misspelt this is null, and the whole insert fails.
  (select id from public.patterns where name = new.pattern)
from (values
  (1, 'Two Sum', 'Easy', 'Arrays & Hashing', 'two-sum', 'Hash map'),
  (217, 'Contains Duplicate', 'Easy', 'Arrays & Hashing', 'contains-duplicate', 'Hash set'),
  (242, 'Valid Anagram', 'Easy', 'Arrays & Hashing', 'valid-anagram', 'Hash map'),
  (49, 'Group Anagrams', 'Medium', 'Arrays & Hashing', 'group-anagrams', 'Hash map'),
  (347, 'Top K Frequent Elements', 'Medium', 'Arrays & Hashing', 'top-k-frequent-elements', 'Bucket sort'),
  (238, 'Product of Array Except Self', 'Medium', 'Arrays & Hashing', 'product-of-array-except-self', 'Prefix and suffix'),
  (36, 'Valid Sudoku', 'Medium', 'Arrays & Hashing', 'valid-sudoku', 'Hash set'),
  (128, 'Longest Consecutive Sequence', 'Medium', 'Arrays & Hashing', 'longest-consecutive-sequence', 'Hash set'),
  (271, 'Encode and Decode Strings', 'Medium', 'Arrays & Hashing', 'encode-and-decode-strings', 'String encoding'),
  (125, 'Valid Palindrome', 'Easy', 'Two Pointers', 'valid-palindrome', 'Two pointers'),
  (167, 'Two Sum II - Input Array Is Sorted', 'Medium', 'Two Pointers', 'two-sum-ii-input-array-is-sorted', 'Two pointers'),
  (15, '3Sum', 'Medium', 'Two Pointers', '3sum', 'Two pointers'),
  (11, 'Container With Most Water', 'Medium', 'Two Pointers', 'container-with-most-water', 'Two pointers'),
  (42, 'Trapping Rain Water', 'Hard', 'Two Pointers', 'trapping-rain-water', 'Two pointers'),
  (20, 'Valid Parentheses', 'Easy', 'Stack', 'valid-parentheses', 'Stack'),
  (155, 'Min Stack', 'Medium', 'Stack', 'min-stack', 'Stack'),
  (150, 'Evaluate Reverse Polish Notation', 'Medium', 'Stack', 'evaluate-reverse-polish-notation', 'Stack'),
  (22, 'Generate Parentheses', 'Medium', 'Stack', 'generate-parentheses', 'Backtracking'),
  (739, 'Daily Temperatures', 'Medium', 'Stack', 'daily-temperatures', 'Monotonic stack')
) as new (number, title, difficulty, topic, slug, pattern);
