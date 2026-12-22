import { webUrl } from "../resumeValidation";

export default function ProjectLinks({ project }) {
  const live = webUrl(project.live_link);
  const github = webUrl(project.github_link);
  if (!live && !github) return null;

  return (
    <div className="flex gap-3 text-sm text-blue-600 whitespace-nowrap">
      {live && <a href={live} target="_blank" rel="noopener noreferrer" className="underline">Live</a>}
      {github && <a href={github} target="_blank" rel="noopener noreferrer" className="underline">GitHub</a>}
    </div>
  );
}
