import { put } from '@vercel/blob'
import { type NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { filename, contentType } = await request.json()

    if (!filename || !contentType) {
      return NextResponse.json(
        { error: 'Missing filename or contentType' },
        { status: 400 },
      )
    }

    // Return presigned URL info for client-side upload
    // In production, you'd implement proper signed URLs
    return NextResponse.json({
      filename,
      uploadUrl: `/api/upload/complete`,
    })
  } catch (error) {
    console.error('Upload preparation error:', error)
    return NextResponse.json(
      { error: 'Upload preparation failed' },
      { status: 500 },
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    const blob = await put(
      `items/${Date.now()}-${file.name}`,
      file,
      {
        access: 'public',
      },
    )

    return NextResponse.json({ url: blob.url })
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 })
  }
}
