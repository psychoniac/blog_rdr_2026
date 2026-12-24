import { redirect } from 'next/navigation'
import { createClient } from '../../lib/supabase/server'
import { SignOutButton } from '../components/sign-out-button'
import { PostForm } from '../components/Post_Form'
import { DashboardPost, PostRowActions } from '../components/Post_Raw_Actions'

export default async function DashboardPage() {
    const supabase = await createClient()
    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    const { data: myPosts } = await supabase
        .from('posts')
        .select('id, title, slug, excerpt, content, cover_image_url, status, updated_at')
        .eq('author_id', user.id)
        .order('updated_at', { ascending: false })

    return (
        <main className="mx-auto max-w-3xl space-y-8 p-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold">Tableau de bord</h1>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                </div>
                <SignOutButton />
            </div>

            <PostForm />

            <section className="space-y-3">
                <h2 className="text-lg font-medium">Mes articles</h2>
                <div className="divide-y rounded-md border px-4">
                    {(myPosts as DashboardPost[] | null)?.map((post) => (
                        <PostRowActions key={post.id} post={post} />
                    ))}
                    {!myPosts?.length && (
                        <p className="py-6 text-center text-sm text-muted-foreground">
                            Aucun article pour le moment.
                        </p>
                    )}
                </div>
            </section>
        </main>
    )
}