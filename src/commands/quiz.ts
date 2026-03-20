import { runQuiz } from "../scripts/quiz.js";

export async function cmdQuiz(args: string[]): Promise<void> {
  const userTask = args.join(" ");
  if (!userTask) {
    console.error('Usage: suca quiz "<task description>"');
    process.exit(1);
  }

  const projectName = await runQuiz(userTask);
  console.log(`\nQuiz end. Project: ${projectName}`);
  console.log("Next: suca plan");
}
