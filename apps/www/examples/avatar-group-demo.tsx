import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { AvatarGroup } from "@/components/ui/avatar-group"

const people = [
  { name: "Amara Okafor", initials: "AO", tint: "bg-brand-gradient text-white" },
  { name: "Marco Rossi", initials: "MR" },
  { name: "Sana Khan", initials: "SK" },
  { name: "Jonas Weber", initials: "JW" },
  { name: "Lina Haddad", initials: "LH" },
  { name: "Tom Becker", initials: "TB" },
]

function People() {
  return people.map((person) => (
    <Avatar key={person.name} role="img" aria-label={person.name}>
      <AvatarFallback className={person.tint}>{person.initials}</AvatarFallback>
    </Avatar>
  ))
}

export default function AvatarGroupDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5 rounded-3xl bg-card p-6 shadow-soft">
      <div className="flex items-center justify-between gap-4">
        <span className="text-sm font-semibold">Assignees</span>
        <AvatarGroup aria-label="Assignees" max={4} ringColor="var(--card)">
          {People()}
        </AvatarGroup>
      </div>
      <div className="flex items-center justify-between gap-4">
        <span className="text-sm font-semibold">Watching</span>
        <AvatarGroup aria-label="Watching" size="sm" max={3} total={128} ringColor="var(--card)">
          {People()}
        </AvatarGroup>
      </div>
      <div className="flex items-center justify-between gap-4">
        <span className="text-sm font-semibold">Owners</span>
        <AvatarGroup aria-label="Owners" size="lg" ringColor="var(--card)">
          {People().slice(0, 2)}
        </AvatarGroup>
      </div>
    </div>
  )
}
