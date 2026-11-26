import { StatusPage } from '@/components/common/StatusPage'

// URLs matching no route at all render outside the app frame: give them the canvas themselves.
export default function NotFound(): React.JSX.Element {
  return (
    <main className="canvas flex min-h-screen items-center justify-center">
      <StatusPage
        code="404"
        title="Cette page n’existe pas"
        description="Le lien est peut-être erroné, ou cette page a été déplacée. Reviens à l’accueil pour reprendre ta séance."
        actions={[{ href: '/', label: 'Retour à l’accueil', primary: true }]}
      />
    </main>
  )
}
