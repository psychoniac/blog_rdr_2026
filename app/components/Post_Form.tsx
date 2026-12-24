'use client'
import Img from 'next/image'
import { useActionState } from 'react'
import { useEffect, useState } from 'react'
import { createPostAction, type CreatePostState } from '../dashboard/actions'
import { Button } from './ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Textarea } from './ui/textarea'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from './ui/select'

import { uploadPostCover } from '../../lib/supabase/upload-cover'

const initialState: CreatePostState = {}

function toSlug(value: string): string {
    return value
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
}

export function PostForm() {
    const [state, formAction, isPending] = useActionState(createPostAction, initialState)
    const [title, setTitle] = useState('')
    const [slug, setSlug] = useState('')
    const [slugEdited, setSlugEdited] = useState(false)
    const [status, setStatus] = useState<'draft' | 'published'>('draft')

    const [coverUrl, setCoverUrl] = useState('')
    const [previewUrl, setPreviewUrl] = useState<string | null>(null)
    const [uploading, setUploading] = useState(false)
    const [uploadError, setUploadError] = useState<string | null>(null)

    useEffect(() => {
        return () => {
            if (previewUrl) URL.revokeObjectURL(previewUrl)
        }
    }, [previewUrl])

    async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0]
        if (!file) return

        setUploadError(null)
        const objectUrl = URL.createObjectURL(file)
        setPreviewUrl(objectUrl)
        setUploading(true)

        try {
            const publicUrl = await uploadPostCover(file)
            setCoverUrl(publicUrl)
        } catch (err) {
            setCoverUrl('')
            setUploadError(err instanceof Error ? err.message : "Échec de l'upload.")
        } finally {
            setUploading(false)
        }
    }

    function handleTitleChange(value: string) {
        setTitle(value)
        if (!slugEdited) {
            setSlug(toSlug(value))
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Nouvel article</CardTitle>
                <CardDescription>
                    Rédigez un brouillon ou publiez directement sur le blog.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form action={formAction} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="cover_file">Image de couverture (optionnel)</Label>
                        <Input
                            id="cover_file"
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/avif"
                            onChange={handleFileChange}
                            disabled={uploading || isPending}
                        />
                        <input type="hidden" name="cover_image_url" value={coverUrl} />

                        {uploading && (
                            <p className="text-sm text-muted-foreground">Envoi de limage vers Storage...</p>
                        )}
                        {uploadError && <p className="text-sm text-red-600">{uploadError}</p>}

                        {previewUrl && (
                            <div className="mt-2 overflow-hidden rounded-md border">
                                <Img
                                    src={previewUrl}
                                    alt="Aperçu de la couverture"
                                    width={800}
                                    height={320}
                                    unoptimized
                                    className="max-h-60 w-full object-cover"
                                />
                            </div>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="title">Titre</Label>
                        <Input
                            id="title"
                            name="title"
                            required
                            value={title}
                            onChange={(e) => handleTitleChange(e.target.value)}
                            placeholder="Ex. Premiers pas avec Next.js et Supabase"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="slug">Slug (URL)</Label>
                        <Input
                            id="slug"
                            name="slug"
                            required
                            value={slug}
                            onChange={(e) => {
                                setSlugEdited(true)
                                setSlug(toSlug(e.target.value))
                            }}
                            placeholder="premiers-pas-avec-nextjs-et-supabase"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="excerpt">Chapeau / extrait (optionnel)</Label>
                        <Input
                            id="excerpt"
                            name="excerpt"
                            placeholder="Résumé court affiché dans la liste"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="cover_image_url">Image de couverture (URL, optionnel)</Label>
                        <Input
                            id="cover_image_url"
                            name="cover_image_url"
                            type="url"
                            placeholder="https://..."
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="content">Contenu</Label>
                        <Textarea
                            id="content"
                            name="content"
                            required
                            rows={10}
                            placeholder="Écrivez votre article ici..."
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="status">Statut</Label>
                        <input type="hidden" name="status" value={status} />
                        <Select
                            value={status}
                            onValueChange={(value) => setStatus(value as 'draft' | 'published')}
                        >
                            <SelectTrigger id="status">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="draft">Brouillon</SelectItem>
                                <SelectItem value="published">Publié</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {state.error && <p className="text-sm text-red-600">{state.error}</p>}
                    {state.success && <p className="text-sm text-emerald-600">{state.success}</p>}

                    <Button type="submit" disabled={isPending}>
                        {isPending
                            ? 'Enregistrement...'
                            : status === 'published'
                                ? "Publier l'article"
                                : 'Enregistrer le brouillon'}
                    </Button>
                </form>
            </CardContent>
        </Card>
    )
}