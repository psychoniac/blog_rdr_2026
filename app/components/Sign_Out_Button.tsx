'use client'

import { useRouter } from 'next/navigation'
import { createClient } from '../../lib/supabase/client'
import { Button } from './ui/button'

export function SignOutButton() {
    const router = useRouter()
    const supabase = createClient()

    async function handleSignOut() {
        await supabase.auth.signOut()
        router.refresh()
        router.push('/login')
    }

    return (
        <Button variant="outline" onClick={handleSignOut}>
            Déconnexion
        </Button>
    )
}