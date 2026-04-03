import { put, del } from '@vercel/blob'

/**
 * Compress image before uploading
 * Reduces file size while maintaining reasonable quality
 */
export async function compressImage(file: File): Promise<Blob> {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = (event) => {
      const img = new Image()
      img.src = event.target?.result as string
      img.onload = () => {
        const canvas = document.createElement('canvas')
        const maxWidth = 1200
        const maxHeight = 1200
        let width = img.width
        let height = img.height

        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width)
            width = maxWidth
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height)
            height = maxHeight
          }
        }

        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')!
        ctx.drawImage(img, 0, 0, width, height)

        canvas.toBlob((blob) => {
          resolve(blob || file)
        }, 'image/jpeg', 0.7)
      }
    }
  })
}

/**
 * Upload image to Vercel Blob
 */
export async function uploadImage(
  file: File,
  folder: string = 'items',
): Promise<string> {
  try {
    const compressed = await compressImage(file)
    const filename = `${folder}/${Date.now()}-${file.name}`

    const response = await fetch('/api/upload', {
      method: 'POST',
      body: JSON.stringify({
        filename,
        contentType: compressed.type,
      }),
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) throw new Error('Upload failed')
    const data = await response.json()
    return data.url
  } catch (error) {
    console.error('Image upload error:', error)
    throw error
  }
}

/**
 * Delete image from Vercel Blob
 */
export async function deleteImage(url: string): Promise<void> {
  try {
    await fetch('/api/delete', {
      method: 'DELETE',
      body: JSON.stringify({ url }),
      headers: {
        'Content-Type': 'application/json',
      },
    })
  } catch (error) {
    console.error('Image delete error:', error)
    throw error
  }
}
