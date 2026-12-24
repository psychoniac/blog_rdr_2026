'use client'

import { useEffect, useState } from 'react'
import { useTheme } from '../components/theme-provider'
import { Button } from '../components/ui/button'

export function ThemeToggle() {
    const { theme, toggleTheme } = useTheme()
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    const isDark =
        mounted &&
        (theme === 'dark' ||
            (theme === 'system' &&
                typeof window !== 'undefined' &&
                window.matchMedia('(prefers-color-scheme: dark)').matches))

    return (
        <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={toggleTheme}
            aria-label={isDark ? 'Passer en thème clair' : 'Passer en thème sombre'}
            title={isDark ? 'Thème clair (touche d)' : 'Thème sombre (touche d)'}
        >
            {mounted ? (isDark ? 'Clair' : 'Sombre') : 'Thème'}
        </Button>
    )
}