'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '../../lib/supabase/client'
import { Button } from './ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { useSearchParams } from 'next/navigation'

export function AuthForm() {
    const router = useRouter()
    const supabase = createClient()

    const [mode, setMode] = useState<'login' | 'signup'>('login')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState<string | null>(null)
    const [error, setError] = useState<string | null>(null)

    const searchParams = useSearchParams()
    const nextParam = searchParams.get('next')
    const redirectTo =
        nextParam && nextParam.startsWith('/') && !nextParam.startsWith('//')
            ? nextParam
            : '/dashboard'

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setLoading(true)
        setError(null)
        setMessage(null)

        if (mode === 'signup') {
            const { error: signUpError } = await supabase.auth.signUp({
                email,
                password,
            })
            if (signUpError) {
                setError(signUpError.message)
            } else {
                setMessage('Compte créé. Vérifiez votre boîte mail si la confirmation est activée.')
            }
        } else {
            const { error: signInError } = await supabase.auth.signInWithPassword({
                email,
                password,
            })
            if (signInError) {
                setError(signInError.message)
            } else {
                router.refresh()
                router.push('/dashboard')
                router.push(redirectTo)
            }
        }

        setLoading(false)
    }

    return (
        <Card className="mx-auto w-full max-w-md">
            <CardHeader>
                <CardTitle>{mode === 'login' ? 'Connexion' : 'Inscription'}</CardTitle>
                <CardDescription>
                    {mode === 'login'
                        ? 'Connectez-vous pour gérer vos articles.'
                        : 'Créez un compte auteur sur le blog.'}
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="password">Mot de passe</Label>
                        <Input
                            id="password"
                            type="password"
                            required
                            minLength={6}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>

                    {error && <p className="text-sm text-red-600">{error}</p>}
                    {message && <p className="text-sm text-emerald-600">{message}</p>}

                    <Button type="submit" className="w-full" disabled={loading}>
                        {loading ? 'Traitement...' : mode === 'login' ? 'Se connecter' : "S'inscrire"}
                    </Button>
                </form>

                <Button
                    type="button"
                    variant="link"
                    className="mt-4 w-full"
                    onClick={() => {
                        setMode(mode === 'login' ? 'signup' : 'login')
                        setError(null)
                        setMessage(null)
                    }}
                >
                    {mode === 'login' ? "Pas de compte ? S'inscrire" : 'Déjà un compte ? Se connecter'}
                </Button>
            </CardContent>
        </Card>
    )
}