import { getGetChallengeQrCodeUrl } from '../../../api/generated/stickers/stickers'

type Props = { slug: string; title: string; className?: string }

/** The QR code that opens a challenge's page, drawn by the backend in the style of the printed stickers. */
export function ChallengeQr({ slug, title, className }: Props) {
  return <img className={className} src={getGetChallengeQrCodeUrl(slug)} alt={`QR code that opens “${title}”`} />
}
