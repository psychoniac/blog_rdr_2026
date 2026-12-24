// components/site-header.tsx
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Button } from '../components/ui/button'
import { SignOutButton } from '../components/Sign_Out_Button'
import { ThemeToggle } from '../components/Theme_Toggle'

export async function SiteHeader() {
    const supabase = await createClient()
    const {
        data: { user },
    } = await supabase.auth.getUser()

    return (
        <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
            <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
                <Link href="/" className="font-semibold tracking-tight">
                    Blog de Psychoniac
                </Link>

                <nav aria-label="Navigation principale" className="flex items-center gap-3 text-sm">
                    {!user ? (
                        <>
                            <Link
                                href="/a-propos"
                                className="text-muted-foreground transition-colors hover:text-foreground"
                            >
                                À propos
                            </Link>
                            <Button render={<Link href="/login" />} nativeButton={false} size="sm">
                                Connexion / Inscription
                            </Button>
                        </>
                    ) : (
                        <>
                            <Link
                                href="/blog"
                                className="text-muted-foreground transition-colors hover:text-foreground"
                            >
                                Articles
                            </Link>
                            <Link
                                href="/dashboard"
                                className="text-muted-foreground transition-colors hover:text-foreground"
                            >
                                Dashboard
                            </Link>
                            <Link
                                href="/a-propos"
                                className="text-muted-foreground transition-colors hover:text-foreground"
                            >
                                À propos
                            </Link>
                            <SignOutButton />
                        </>
                    )}

                    <ThemeToggle />
                </nav>
            </div>
        </header>
    )
}