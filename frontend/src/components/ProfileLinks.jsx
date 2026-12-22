import { Globe, Linkedin } from "lucide-react";
import { webUrl } from "../resumeValidation";

export default function ProfileLinks({ info }) {
  const linkedin = webUrl(info?.linkedin);
  const portfolio = webUrl(info?.website);

  return (
    <>
      {linkedin && (
        <a href={linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 underline underline-offset-2">
          <Linkedin className="size-4" /> LinkedIn
        </a>
      )}
      {portfolio && (
        <a href={portfolio} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 underline underline-offset-2">
          <Globe className="size-4" /> Portfolio
        </a>
      )}
    </>
  );
}
