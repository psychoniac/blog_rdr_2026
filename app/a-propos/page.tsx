import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'

export default async function AboutPage() {
    const supabase = await createClient()
    const {
        data: { user },
    } = await supabase.auth.getUser()

    return (
        <main className="mx-auto max-w-4xl space-y-8 px-6 py-10">
            <header className="space-y-2 border-b pb-6">
                <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                    À propos
                </p>
                <h1 className="text-3xl font-semibold tracking-tight">Blog de Psychoniac</h1>
                <p className="text-sm text-muted-foreground sm:text-base">
                    Espace éditorial construit avec Next.js (App Router), shadcn/ui et Supabase.
                </p>
            </header>

            <section className="grid gap-6 sm:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Accès &amp; lecture</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm text-muted-foreground">
                        <p>
                            La page d&apos;accueil présente un aperçu des derniers articles. La lecture
                            intégrale des billets et l&apos;espace auteur sont réservés aux comptes
                            inscrits.
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Publication &amp; sécurité</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm text-muted-foreground">
                        <p>
                            Authentification par cookies SSR, politiques RLS côté base de données et
                            couvertures hébergées dans Supabase Storage.
                        </p>
                    </CardContent>
                </Card>
            </section>

            <div className="flex flex-wrap items-center gap-3">
                {user ? (
                    <>
                        <Button render={<Link href="/blog" />}>Accéder aux articles</Button>
                        <Button render={<Link href="/dashboard" />} variant="outline">
                            Ouvrir le dashboard
                        </Button>
                    </>
                ) : (
                    <>
                        <Button render={<Link href="/login" />}>Connexion / Inscription</Button>
                        <Button render={<Link href="/" />} variant="outline">
                            Retour à l&apos;accueil
                        </Button>
                    </>
                )}
            </div>
        </main>
    )
}