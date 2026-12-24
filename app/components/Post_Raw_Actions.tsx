'use client'

import { useActionState, useEffect, useState, useTransition } from 'react'
import {
    deletePostAction,
    togglePostStatusAction,
    updatePostAction,
    type PostMutationState,
} from '../dashboard/actions'
import { uploadPostCover } from '../../lib/supabase/upload-cover'
import { Badge } from './ui/badge'
import { Button } from '@/app/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from './ui/dialog'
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

export type DashboardPost = {
    id: string
    title: string
    slug: string
    excerpt: string | null
    content: string
    cover_image_url: string | null
    status: 'draft' | 'published'
    updated_at: string
}

const initialState: PostMutationState = {}

export function PostRowActions({ post }: { post: DashboardPost }) {
    const [open, setOpen] = useState(false)
    const [status, setStatus] = useState<'draft' | 'published'>(post.status)
    const [coverUrl, setCoverUrl] = useState(post.cover_image_url ?? '')
    const [uploading, setUploading] = useState(false)
    const [uploadError, setUploadError] = useState<string | null>(null)
    const [feedback, setFeedback] = useState<string | null>(null)
    const [isPendingTransition, startTransition] = useTransition()

    const boundUpdateAction = updatePostAction.bind(null, post.id)
    const [updateState, formAction, isUpdating] = useActionState(boundUpdateAction, initialState)

    useEffect(() => {
        if (updateState.success) {
            setFeedback(updateState.success)
            setOpen(false)
        } else if (updateState.error) {
            setFeedback(updateState.error)
        }
    }, [updateState])

    async function handleCoverChange(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0]
        if (!file) return

        setUploadError(null)
        setUploading(true)
        try {
            const publicUrl = await uploadPostCover(file)
            setCoverUrl(publicUrl)
        } catch (err) {
            setUploadError(err instanceof Error ? err.message : "Échec de l'upload.")
        } finally {
            setUploading(false)
        }
    }

    function handleToggleStatus() {
        setFeedback(null)
        startTransition(async () => {
            const res = await togglePostStatusAction(post.id, post.status)
            setFeedback(res.error ?? res.success ?? null)
        })
    }

    function handleDelete() {
        const confirmed = window.confirm(
            `Supprimer définitivement « ${post.title} » ? Cette action est irréversible.`
        )
        if (!confirmed) return

        setFeedback(null)
        startTransition(async () => {
            const res = await deletePostAction(post.id)
            setFeedback(res.error ?? res.success ?? null)
        })
    }

    return (
        <div className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
                <div className="flex items-center gap-2">
                    <span className="font-medium">{post.title}</span>
                    <Badge variant={post.status === 'published' ? 'default' : 'secondary'}>
                        {post.status === 'published' ? 'Publié' : 'Brouillon'}
                    </Badge>
                </div>
                <p className="text-xs text-muted-foreground">/blog/{post.slug}</p>
                {feedback && <p className="text-xs text-muted-foreground">{feedback}</p>}
            </div>

            <div className="flex flex-wrap items-center gap-2">
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isPendingTransition || isUpdating}
                    onClick={handleToggleStatus}
                >
                    {post.status === 'published' ? 'Passer en brouillon' : 'Publier'}
                </Button>

                <Dialog
                    open={open}
                    onOpenChange={(nextOpen) => {
                        setOpen(nextOpen)
                        if (nextOpen) {
                            setStatus(post.status)
                            setCoverUrl(post.cover_image_url ?? '')
                            setUploadError(null)
                        }
                    }}
                >
                    <DialogTrigger asChild>
                        <Button type="button" variant="secondary" size="sm">
                            Modifier
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
                        <DialogHeader>
                            <DialogTitle>Modifier l&apos;article</DialogTitle>
                            <DialogDescription>
                                Mettez à jour le contenu ou le statut de publication.
                            </DialogDescription>
                        </DialogHeader>

                        <form action={formAction} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor={`title-${post.id}`}>Titre</Label>
                                <Input
                                    id={`title-${post.id}`}
                                    name="title"
                                    defaultValue={post.title}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor={`slug-${post.id}`}>Slug</Label>
                                <Input
                                    id={`slug-${post.id}`}
                                    name="slug"
                                    defaultValue={post.slug}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor={`excerpt-${post.id}`}>Extrait</Label>
                                <Input
                                    id={`excerpt-${post.id}`}
                                    name="excerpt"
                                    defaultValue={post.excerpt ?? ''}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor={`cover-${post.id}`}>Remplacer la couverture</Label>
                                <Input
                                    id={`cover-${post.id}`}
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp,image/avif"
                                    onChange={handleCoverChange}
                                    disabled={uploading || isUpdating}
                                />
                                <input type="hidden" name="cover_image_url" value={coverUrl} />
                                {uploading && (
                                    <p className="text-xs text-muted-foreground">Upload en cours...</p>
                                )}
                                {uploadError && <p className="text-xs text-red-600">{uploadError}</p>}
                                {coverUrl && (
                                    <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                                        <span className="truncate">{coverUrl}</span>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => setCoverUrl('')}
                                        >
                                            Retirer
                                        </Button>
                                    </div>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor={`content-${post.id}`}>Contenu</Label>
                                <Textarea
                                    id={`content-${post.id}`}
                                    name="content"
                                    rows={8}
                                    defaultValue={post.content}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor={`status-${post.id}`}>Statut</Label>
                                <input type="hidden" name="status" value={status} />
                                <Select
                                    value={status}
                                    onValueChange={(val) => setStatus(val as 'draft' | 'published')}
                                >
                                    <SelectTrigger id={`status-${post.id}`}>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="draft">Brouillon</SelectItem>
                                        <SelectItem value="published">Publié</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {updateState.error && (
                                <p className="text-sm text-red-600">{updateState.error}</p>
                            )}

                            <div className="flex justify-end gap-2">
                                <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
                                    Annuler
                                </Button>
                                <Button type="submit" disabled={uploading || isUpdating}>
                                    {isUpdating ? 'Enregistrement...' : 'Enregistrer'}
                                </Button>
                            </div>
                        </form>
                    </DialogContent>
                </Dialog>

                <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    disabled={isPendingTransition || isUpdating}
                    onClick={handleDelete}
                >
                    Supprimer
                </Button>
            </div>
        </div>
    )
}