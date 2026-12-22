export function webUrl(value) {
  const input = value?.trim()
  if (!input || /[\s\\]/.test(input)) return ""
  try {
    const url = new URL(/^https?:\/\//i.test(input) ? input : `https://${input}`)
    if (url.username || url.password || !url.hostname.includes(".") || url.hostname.split(".").some(part => !part)) return ""
    return url.href
  } catch {
    return ""
  }
}

export function sectionError(section, resume) {
  const info = resume.personal_info ?? {}
  switch (section) {
    case "personal":
      if (!info.full_name?.trim()) return "Enter your full name."
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(info.email?.trim() ?? "")) return "Enter a valid email address."
      if (info.linkedin?.trim() && !webUrl(info.linkedin)) return "Enter a valid LinkedIn URL."
      if (info.website?.trim() && !webUrl(info.website)) return "Enter a valid portfolio URL."
      break
    case "summary":
      if (!resume.professional_summary?.trim()) return "Write your professional summary."
      break
    case "experience":
      break
    case "education":
      if (!resume.education?.length) return "Add at least one education entry."
      for (const [index, entry] of resume.education.entries()) {
        if (!entry.institution?.trim() || !entry.degree?.trim() || !entry.field?.trim() ||
            !/^\d{4}-(0[1-9]|1[0-2])$/.test(entry.graduation_date)) {
          return `Complete the institution, degree, field of study and graduation month for education entry #${index + 1}.`
        }
      }
      break
    case "project":
      if (!resume.project?.length) return "Add at least one project."
      for (const [index, entry] of resume.project.entries()) {
        if (!entry.name?.trim() || !entry.type?.trim() || !entry.description?.trim()) {
          return `Complete the name, type and description for project #${index + 1}.`
        }
        if ([entry.live_link, entry.github_link].some(link => link?.trim() && !webUrl(link))) {
          return `Check the URLs for project #${index + 1}.`
        }
      }
      break
    case "skills":
      if (!resume.skills?.some(skill => skill.trim())) return "Add at least one skill."
      break
  }
  return ""
}
