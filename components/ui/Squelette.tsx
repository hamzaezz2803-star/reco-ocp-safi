// Bloc gris animé affiché à la place d'un contenu en cours de chargement.
export function Squelette({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`animate-pulse rounded-md bg-bordure/60 motion-reduce:animate-none ${className}`} />;
}
