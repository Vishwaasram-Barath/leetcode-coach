# Study notes

One short section per task: what each new file does, and two interview questions.

## Task 0: safety net

- `.gitignore`: lists what Git must never save: `node_modules`, build output, `.env*` (keys) and `*.csv` (private notes). `!.env.example` lets the empty example through.
- `docs/QUEUE.md`: the list of tasks and the rules for each.
- `docs/DECISIONS.md`: choices made along the way, and why.
- `docs/STUDY.md`: this file.

**Q: Why add `.gitignore` before the first commit?**
A: Git keeps history. A key committed once stays in old commits even after the file is deleted.

**Q: What is the difference between a commit and a push?**
A: A commit saves a snapshot on this computer. A push copies commits to a server such as GitHub.
