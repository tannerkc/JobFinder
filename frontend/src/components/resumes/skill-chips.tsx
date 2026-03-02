export function SkillChips({ skills }: { skills: string[] }) {
  if (!skills.length) return null

  return (
    <div className="flex flex-wrap gap-1.5">
      {skills.map((skill) => (
        <span
          key={skill}
          className="inline-flex items-center rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium"
        >
          {skill}
        </span>
      ))}
    </div>
  )
}
