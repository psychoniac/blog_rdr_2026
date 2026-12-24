import Link from 'next/link'
import { createClient } from '../../lib/supabase/server'
import { Badge } from '../components/ui/badge'
import {
    Card,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '../components/ui/card'
export const revalidate = 60 // Revalidation ISR de secours (en plus de revalidatePath)

type PostSummary = {
    id: string
    title: string
    slug: string
    excerpt: string | null
    cover_image_url: string | null
    published_at: string | null
}

function formatDate(isoDate: string | null): string {
    if (!isoDate) return 'Publié récemment'
    return new Intl.DateTimeFormat('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(new Date(isoDate))
}

export default async function BlogPage() {
    const supabase = await createClient()

    const { data: posts, error } = await supabase
        .from('posts')
        .select('id, title, slug, excerpt, cover_image_url, published_at')
        .eq('status', 'published')
        .order('published_at', { ascending: false })

    if (error) {
        return (
            <main className="mx-auto max-w-5xl p-6">
                <p className="text-sm text-red-600">
                    Impossible de charger les articles : {error.message}
                </p>
            </main>
        )
    }

    return (
        <main className="mx-auto max-w-5xl space-y-8 p-6">
            <header className="flex flex-col gap-2 border-b pb-6 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Le Blog</h1>
                    <p className="text-sm text-muted-foreground">
                        Derniers articles publiés, notes et retours d&apos;expérience.
                    </p>
                </div>
                <Link
                    href="/dashboard"
                    className="text-sm font-medium underline underline-offset-4 hover:text-primary"
                >
                    Espace auteur
                </Link>
            </header>

            {!posts?.length ? (
                <p className="py-12 text-center text-muted-foreground">
                    Aucun article publié pour le moment.
                </p>
            ) : (
                <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {(posts as PostSummary[]).map((post) => (
                        <Card key={post.id} className="flex flex-col overflow-hidden">

                            {post.cover_image_url && (
                                <Link href={`/blog/${post.slug}`} className="block overflow-hidden">
                                    <img
                                        src={post.cover_image_url}
                                        alt={post.title}
                                        className="h-48 w-full object-cover transition-transform duration-300 hover:scale-105"
                                    />
                                </Link>
                            )}

                            <CardHeader className="flex-1">
                                <div className="mb-2">
                                    <Badge variant="secondary">{formatDate(post.published_at)}</Badge>
                                </div>
                                <CardTitle className="line-clamp-2 text-xl">
                                    <Link href={`/blog/${post.slug}`} className="hover:underline">
                                        {post.title}
                                    </Link>
                                </CardTitle>
                                {post.excerpt && (
                                    <CardDescription className="line-clamp-3">
                                        {post.excerpt}
                                    </CardDescription>
                                )}
                            </CardHeader>
                            <CardFooter>
                                <Link
                                    href={`/blog/${post.slug}`}
                                    className="text-sm font-medium text-primary hover:underline"
                                >
                                    Lire l&apos;article →
                                </Link>
                            </CardFooter>
                        </Card>
                    ))}
                </section>
            )}
        </main>
    )
}