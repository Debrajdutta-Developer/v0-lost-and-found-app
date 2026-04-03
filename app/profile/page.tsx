'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Image from 'next/image'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import {
  AlertCircle,
  Loader2,
  Upload,
  X,
  ArrowLeft,
  Star,
  MessageCircle,
  Trophy,
} from 'lucide-react'

export default function ProfilePage() {
  const router = useRouter()
  const supabase = createClient()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    bio: '',
    photo_url: '',
  })

  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [photoFile, setPhotoFile] = useState<File | null>(null)

  // Load user data
  useEffect(() => {
    async function loadProfile() {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession()

        if (!session) {
          router.push('/auth/login')
          return
        }

        setUser(session.user)

        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single()

        if (profileError) throw profileError

        setProfile(profileData)
        setFormData({
          name: profileData?.name || '',
          phone: profileData?.phone || '',
          bio: profileData?.bio || '',
          photo_url: profileData?.photo_url || '',
        })
        setPhotoPreview(profileData?.photo_url)
      } catch (err) {
        console.error('Error loading profile:', err)
      } finally {
        setIsLoading(false)
      }
    }

    loadProfile()
  }, [router, supabase])

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setPhotoFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSaveProfile = async () => {
    if (!user || !profile) return

    setIsSaving(true)
    setError('')

    try {
      let photoUrl = formData.photo_url

      // Upload new photo if selected
      if (photoFile) {
        const formDataObj = new FormData()
        formDataObj.append('file', photoFile)

        const uploadRes = await fetch('/api/upload', {
          method: 'PUT',
          body: formDataObj,
        })

        if (!uploadRes.ok) {
          throw new Error('Photo upload failed')
        }

        const uploadData = await uploadRes.json()
        photoUrl = uploadData.url
      }

      // Update profile
      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          name: formData.name,
          phone: formData.phone,
          bio: formData.bio,
          photo_url: photoUrl,
        })
        .eq('id', user.id)

      if (updateError) throw updateError

      setProfile({
        ...profile,
        name: formData.name,
        phone: formData.phone,
        bio: formData.bio,
        photo_url: photoUrl,
      })

      setFormData((prev) => ({ ...prev, photo_url: photoUrl }))
      setPhotoFile(null)
      setIsEditing(false)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 p-4">
        <Link href="/home">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </Link>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">My Profile</CardTitle>
          </CardHeader>

          <CardContent className="space-y-6">
            {error && (
              <div className="flex gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Profile Photo */}
            <div className="flex flex-col items-center gap-4">
              <Avatar className="w-24 h-24 border-4 border-blue-100">
                <AvatarImage
                  src={photoPreview || formData.photo_url}
                  alt={formData.name}
                />
                <AvatarFallback className="bg-gradient-to-br from-blue-400 to-indigo-600 text-white text-2xl">
                  {formData.name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>

              {isEditing && (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
                >
                  <Upload className="w-4 h-4" />
                  Change Photo
                </button>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoSelect}
                hidden
              />
            </div>

            {/* Profile Stats */}
            <div className="grid grid-cols-3 gap-4 py-4 border-y border-gray-200">
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <Star className="w-5 h-5 text-yellow-500" />
                  <span className="text-2xl font-bold text-gray-900">
                    {profile?.trust_score || 0}
                  </span>
                </div>
                <p className="text-xs text-gray-600">Trust Score</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <Trophy className="w-5 h-5 text-blue-500" />
                  <span className="text-2xl font-bold text-gray-900">0</span>
                </div>
                <p className="text-xs text-gray-600">Items Found</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <MessageCircle className="w-5 h-5 text-green-500" />
                  <span className="text-2xl font-bold text-gray-900">0</span>
                </div>
                <p className="text-xs text-gray-600">Posted Items</p>
              </div>
            </div>

            {/* Edit Mode */}
            {isEditing ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Full Name</label>
                  <Input
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, name: e.target.value }))
                    }
                    disabled={isSaving}
                    className="border-gray-300"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Phone</label>
                  <Input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, phone: e.target.value }))
                    }
                    disabled={isSaving}
                    className="border-gray-300"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Bio</label>
                  <Textarea
                    value={formData.bio}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, bio: e.target.value }))
                    }
                    disabled={isSaving}
                    placeholder="Tell others about yourself..."
                    className="border-gray-300 h-24"
                  />
                </div>

                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsEditing(false)
                      setPhotoFile(null)
                      setPhotoPreview(formData.photo_url)
                    }}
                    disabled={isSaving}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSaveProfile}
                    disabled={isSaving}
                    className="flex-1 bg-blue-500 hover:bg-blue-600"
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      'Save Changes'
                    )}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-medium text-gray-600 uppercase">Name</p>
                  <p className="text-lg text-gray-900 font-medium">{formData.name}</p>
                </div>

                <div>
                  <p className="text-xs font-medium text-gray-600 uppercase">Phone</p>
                  <p className="text-lg text-gray-900">{formData.phone || 'Not provided'}</p>
                </div>

                <div>
                  <p className="text-xs font-medium text-gray-600 uppercase">Bio</p>
                  <p className="text-gray-700">{formData.bio || 'No bio yet'}</p>
                </div>

                <Button
                  onClick={() => setIsEditing(true)}
                  className="w-full bg-blue-500 hover:bg-blue-600"
                >
                  Edit Profile
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Logout Button */}
        <div className="mt-6">
          <Button
            variant="outline"
            className="w-full border-red-200 text-red-600 hover:bg-red-50"
            onClick={async () => {
              await supabase.auth.signOut()
              router.push('/auth/login')
            }}
          >
            Logout
          </Button>
        </div>
      </main>
    </div>
  )
}
