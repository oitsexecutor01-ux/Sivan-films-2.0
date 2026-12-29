const files = import.meta.glob('../content/images/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}', { eager: true, query: '?url', import: 'default' })

/** Address of a picture in src/content/images, or null. */
export function imageUrl(name) {
  if (!name) return null
  if (name.includes('/')) return name // an address, as in the website content
  const url = files[`../content/images/${name}`]
  if (!url) console.warn(`Picture not found in src/content/images: ${name}`)
  return url ?? null
}
