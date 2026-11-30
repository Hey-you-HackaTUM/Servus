const MAX_SIDE = 1400

/** The picture formats the backend takes, for the `accept` of a file input. */
export const PICTURE_TYPES = 'image/jpeg,image/png,image/webp,image/gif'

/** Makes phone photos small before uploading (faster on bad Wi-Fi). Falls back to the original. */
export async function shrinkImage(file: File): Promise<Blob> {
  if (file.type === 'image/gif' || file.size < 400_000) return file
  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    const context = canvas.getContext('2d')!
    context.fillStyle = '#ffffff' // JPEG has no transparency
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85))
    return blob ?? file
  } catch {
    return file
  }
}
