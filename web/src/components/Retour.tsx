import Link from "next/link";

export default function Retour() {
  return (
    <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-gris hover:text-encre">
      <span aria-hidden>←</span> Retour au tableau de bord
    </Link>
  );
}
