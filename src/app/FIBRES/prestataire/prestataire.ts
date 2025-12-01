export const PRESTATAIRE_EMAILS: string[] = [
 //'mouhamadoumoustapha.sy2@orange-sonatel.com'
];

export function hasPrestataireAccess(email: string | undefined | null): boolean {
  return !!email && PRESTATAIRE_EMAILS.includes(email.toLowerCase());
}