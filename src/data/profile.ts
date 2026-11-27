export interface TechTag {
  label: string
}

export const profile = {
  firstName: "Cristian Leandro",
  lastName: "Henao Santa",
  role: "Senior Cloud & Full-Stack Engineer",
  summary:
    "Diseño y construyo productos completos en la nube: desde la interfaz en Vue y Nuxt hasta el backend en Node.js y Python sobre AWS. Mi formación en ingeniería electrónica me permite llevar esas soluciones hasta el hardware con IoT.",
  email: "cristian@jukidev.com",
  linkedinUrl: "https://www.linkedin.com/in/cristianleandrohenaosanta/",
  githubUrl: "https://github.com/juki-dev",
  // Image paths relative to public/. Keep null to show the placeholder;
  // set to e.g. 'images/profile/avatar.jpg' once the file is added.
  photo: "images/profile/picture.png" as string | null,
  logo: "images/logo/juki-dev.png" as string | null,
};

export const techTags: TechTag[] = [
  { label: 'AWS' },
  { label: 'Node.js' },
  { label: 'Python' },
  { label: 'Vue' },
  { label: 'Nuxt' },
  { label: 'TypeScript' },
  { label: 'Docker' },
  { label: 'MongoDB' },
]
