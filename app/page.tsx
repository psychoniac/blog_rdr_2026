

export default function Page() {
  return (
    <div className="flex min-h-svh p-6">
      <div className="flex max-w-md min-w-0 flex-col gap-4 text-sm leading-loose">
        <div>
          <h1 className="font-medium">Blog de Psychoniac</h1>
          <div className="w-[500px] flex justify-center items-center border border-red-600 bg-red-100 rounded-lg p-4">
            <img src="/assets/dark-porte-petit.jpg" alt="Illustrations porte glauque" className="w-[250px] object-cover" />
          </div>
        </div>
        <div className="font-mono text-xs text-muted-foreground">
          (Press <kbd>d</kbd> to toggle dark mode)
        </div>
        <footer>
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} Blog de Psychoniac. Tous droits réservés.
          </p>
        </footer>
      </div>
    </div>
  )
}
