import { useEffect, useRef } from "react";
import "./resumePrint.css";
import MinimalImageTemplate from "../assets/templates/MinimalImageTemplate";
import MinimalTemplate from "../assets/templates/MinimalTemplate";
import ModernTemplate from "../assets/templates/ModernTemplate";
import ClassicTemplate from "../assets/templates/ClassicTemplate";

function ResumePreview({ data, template, accentColor, classes = "" }) {
  const preview = useRef(null);

  useEffect(() => {
    const root = document.documentElement;
    const fitPage = () => {
      const page = preview.current;
      root.classList.add("printing-resume");
      // The measured box includes the text inset. Reserve 1mm for PDF rounding.
      const availableHeight = 296 * 96 / 25.4;
      root.style.removeProperty("--section-extra");
      const maxSize = page.querySelector("aside") ? 18.5 : 17;
      for (let size = maxSize; size >= 13; size -= 0.25) {
        root.style.setProperty("--resume-size", size + "px");
        root.classList.toggle("compact-resume", size < 14);
        const remaining = availableHeight - page.getBoundingClientRect().height;
        if (remaining >= 0) {
          // Only count vertical gaps. The photo template has parallel columns.
          const gaps = Math.max(
            page.querySelectorAll("section:not(:last-child):not(aside section, .grid > section)").length,
            page.querySelectorAll("aside section:not(:last-child)").length,
          );
          if (gaps) {
            root.style.setProperty("--section-extra", Math.min(24, remaining / gaps) + "px");
            if (page.getBoundingClientRect().height > availableHeight + 0.5) {
              root.style.removeProperty("--section-extra");
            }
          }
          return;
        }
      }
      // Keep long resumes readable across pages.
      root.classList.remove("compact-resume");
      root.style.setProperty("--resume-size", "14px");
    };
    const reset = () => {
      root.classList.remove("printing-resume", "compact-resume");
      root.style.removeProperty("--resume-size");
      root.style.removeProperty("--section-extra");
    };
    window.addEventListener("beforeprint", fitPage);
    window.addEventListener("afterprint", reset);
    return () => {
      window.removeEventListener("beforeprint", fitPage);
      window.removeEventListener("afterprint", reset);
      reset();
    };
  }, []);

  const renderTemplate = () => {
    switch (template) {
      case "modern":
        return <ModernTemplate data={data} accentColor={accentColor} />;
      case "minimal-image":
        return <MinimalImageTemplate data={data} accentColor={accentColor} />;
      case "minimal":
        return <MinimalTemplate data={data} accentColor={accentColor} />;
      default:
        return <ClassicTemplate data={data} accentColor={accentColor} />;
    }
  };

  return (
    <div className="w-full bg-gray-100">
      <div
        ref={preview}
        id="resume-preview"
        className={`bg-white border border-gray-200 ${classes}`}
      >
        {renderTemplate()}
      </div>
    </div>
  );
}

export default ResumePreview;
