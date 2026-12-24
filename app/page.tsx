import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Badge } from '../app/components/ui/badge'
import { Button } from '../app/components/ui/button'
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

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: posts, error } = await supabase
    .from('posts')
    .select('id, title, slug, author_name, excerpt, content, cover_image_url, published_at')
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .limit(6)

  return (
    <main className="mx-auto max-w-6xl space-y-12 px-6 py-8">
      {/* Bannière éditoriale */}
      <section
        aria-label="Présentation du blog"
        className="relative overflow-hidden rounded-2xl border bg-zinc-950 text-zinc-50"
      >
        <img
          src="/assets/dark-porte-petit.jpg"
          alt="Illustrations porte glauque"
          className="h-72 w-full object-cover object-center opacity-75 sm:h-80 md:h-96"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/60 to-zinc-950/20"
        />

        <div className="relative z-10 -mt-52 flex flex-col justify-end gap-4 p-6 sm:-mt-56 sm:p-10">
          <p className="font-mono text-xs uppercase tracking-widest text-zinc-300">
            Édition &amp; notes
          </p>
          <h1 className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
            Blog de Psychoniac
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-zinc-200 sm:text-base">
            Récits, billets techniques et aperçu des dernières publications. Connectez-vous
            pour lire les articles complets et publier les vôtres.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {user ? (
              <>
                <Button nativeButton={false} render={<Link href="/blog" />} size="sm">
                  Lire les articles
                </Button>
                <Button
                  nativeButton={false}
                  render={<Link href="/dashboard" />}
                  variant="outline"
                  size="sm"
                  className="border-zinc-700 bg-zinc-900/70 text-zinc-50 hover:bg-zinc-800 hover:text-zinc-50"
                >
                  Ouvrir le dashboard
                </Button>
              </>
            ) : (
              <>
                <Button nativeButton={false} render={<Link href="/login" />} size="sm">
                  Connexion / Inscription
                </Button>
                <Button
                  nativeButton={false}
                  render={<Link href="/a-propos" />}
                  variant="outline"
                  size="sm"
                  className="border-zinc-700 bg-zinc-900/70 text-zinc-50 hover:bg-zinc-800 hover:text-zinc-50"
                >
                  À propos
                </Button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Grille des derniers articles */}
      <section className="space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Derniers articles</h2>
            <p className="text-sm text-muted-foreground">
              Résumé des billets récemment publiés par la communauté.
            </p>
          </div>
        </div>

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
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
          </div>
        )}
      </section>
    </main>
  )
}