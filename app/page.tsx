import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Badge } from '../app/components/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../app/components/ui/card'

export const revalidate = 60

type HomePost = {
  id: string
  title: string
  slug: string
  author_name: string | null
  excerpt: string | null
  content: string
  cover_image_url: string | null
  published_at: string | null
}

function getFirstSentence(excerpt: string | null, content: string): string {
  const source = (excerpt?.trim() || content.trim()).replace(/\s+/g, ' ')
  const match = source.match(/^.*?[.!?](?:\s|$)/)
  if (match) return match[0].trim()
  return source.length > 140 ? `${source.slice(0, 140).trim()}…` : source
}

export default async function HomePage() {
  const supabase = await createClient()

  const { data: posts, error } = await supabase
    .from('posts')
    .select('id, title, slug, author_name, excerpt, content, cover_image_url, published_at')
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .limit(6)

  return (
    <main className="mx-auto max-w-6xl space-y-10 px-6 py-10">
      <section className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Derniers articles
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          Découvrez les dernières publications de la communauté. Connectez-vous pour lire
          les articles complets et publier les vôtres.
        </p>
      </section>

      {error && (
        <p className="text-sm text-red-600">
          Impossible de charger les articles : {error.message}
        </p>
      )}

      {!error && !posts?.length ? (
        <p className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
          Aucun article publié pour le moment.
        </p>
      ) : (
        <section
          aria-label="Derniers articles publiés"
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {(posts as HomePost[] | null)?.map((post) => (
            <Card key={post.id} className="flex flex-col overflow-hidden">
              {post.cover_image_url ? (
                <img
                  src={post.cover_image_url}
                  alt={post.title}
                  className="h-44 w-full object-cover"
                />
              ) : (
                <div className="flex h-44 w-full items-center justify-center bg-muted text-xs text-muted-foreground">
                  Sans illustration
                </div>
              )}

              <CardHeader className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="secondary">
                    {post.author_name?.trim() || 'Auteur'}
                  </Badge>
                </div>
                <CardTitle className="line-clamp-2 text-lg">
                  <Link href={`/blog/${post.slug}`} className="hover:underline">
                    {post.title}
                  </Link>
                </CardTitle>
              </CardHeader>

              <CardContent className="flex-1">
                <CardDescription className="line-clamp-3 text-sm leading-relaxed">
                  {getFirstSentence(post.excerpt, post.content)}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </section>
      )}
    </main>
  )
}