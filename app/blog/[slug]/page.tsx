// app/blog/[slug]/page.tsx
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createClient } from '../../../lib/supabase/server'
import { Badge } from '../../components/ui/badge'

type PageProps = {
    params: Promise<{ slug: string }>
}

export const revalidate = 60

function formatDate(isoDate: string | null): string {
    if (!isoDate) return 'Publié récemment'
    return new Intl.DateTimeFormat('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(new Date(isoDate))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { slug } = await params
    const supabase = await createClient()

    const { data: post } = await supabase
        .from('posts')
        .select('title, excerpt, cover_image_url')
        .eq('slug', slug)
        .eq('status', 'published')
        .maybeSingle()

    if (!post) {
        return { title: 'Article introuvable' }
    }

    return {
        title: post.title,
        description: post.excerpt ?? undefined,
        openGraph: {
            title: post.title,
            description: post.excerpt ?? undefined,
            images: post.cover_image_url ? [post.cover_image_url] : undefined,
        },
    }
}

export default async function BlogPostPage({ params }: PageProps) {
    const { slug } = await params
    const supabase = await createClient()

    const { data: post, error } = await supabase
        .from('posts')
        .select('id, title, slug, excerpt, content, cover_image_url, published_at, updated_at')
        .eq('slug', slug)
        .eq('status', 'published')
        .maybeSingle()

    if (error || !post) {
        notFound()
    }

    const paragraphs = post.content
        .split(/\n{2,}/)
        .map((block) => block.trim())
        .filter(Boolean)

    return (
        <article className="mx-auto max-w-3xl space-y-8 p-6">
            <div className="space-y-4">
                <Link
                    href="/blog"
                    className="inline-block text-sm text-muted-foreground hover:text-foreground"
                >
                    ← Retour aux articles
                </Link>

                <div className="flex items-center gap-3">
                    <Badge variant="secondary">{formatDate(post.published_at)}</Badge>
                </div>

                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{post.title}</h1>

                {post.excerpt && (
                    <p className="text-lg text-muted-foreground">{post.excerpt}</p>
                )}
            </div>

            {post.cover_image_url && (
                <div className="overflow-hidden rounded-lg border">
                    <img
                        src={post.cover_image_url}
                        alt={post.title}
                        className="max-h-[460px] w-full object-cover"
                    />
                </div>
            )}

            <div className="space-y-5 leading-relaxed text-foreground">
                {paragraphs.map((paragraph, index) => (
                    <p key={index} className="whitespace-pre-line">
                        {paragraph}
                    </p>
                ))}
            </div>
        </article>
    )
}