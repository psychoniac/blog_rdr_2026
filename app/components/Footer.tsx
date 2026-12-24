// app/components/Footer.tsx
'use client'

import { Button } from '../components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '../components/ui/dialog'

function DialogStickyFooter() {
    return (
        <Dialog>
            <DialogTrigger render={<Button variant="outline" size="sm" />}>
                Mentions légales
            </DialogTrigger>

            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Mentions légales</DialogTitle>
                    <DialogDescription>
                        Informations éditoriales du blog.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-3 text-sm text-muted-foreground">
                    <p>Blog de Psychoniac — propulsé par Next.js et Supabase.</p>
                </div>

                <DialogFooter>
                    <Button type="button" variant="secondary">
                        Fermer
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

export function Footer() {
    return (
        <footer className="border-t bg-background">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 text-sm text-muted-foreground">
                <span>Blog de Psychoniac</span>
                <DialogStickyFooter />
            </div>
        </footer>
    )
}