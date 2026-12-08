const entier = new Intl.NumberFormat("fr-CA");
const decimal = new Intl.NumberFormat("fr-CA", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export const nombre = (n: number) => entier.format(Math.round(n));
export const pourcent = (n: number) => `${decimal.format(n)} %`;

/** « 1 sur 61 » : plus parlant qu'un petit pourcentage. */
export function unSur(taux: number): string {
  if (!taux) return "aucun";
  return `1 sur ${nombre(100 / taux)}`;
}
