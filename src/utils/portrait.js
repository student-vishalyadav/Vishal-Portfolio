export function resolveAboutImageUrl(content) {
  if (content.about.showProfileImage !== true) return "";
  return content.about.profileImageUrl || content.hero.portraitUrl || "";
}
