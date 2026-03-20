import { getConfig } from "./config.js";

export function getCurrentProject() {
  const config = getConfig();

  const { currentProject, projects } = config;
  const current = projects.find((f) => f.key === currentProject);

  if (!projects || !currentProject || !current) {
    throw new Error("Cannot find current project:" + currentProject);
  }

  return current;
}
