import { StatusPage } from '@/components/common/StatusPage'

export default function NotFound(): React.JSX.Element {
  return (
    <StatusPage
      code="404"
      title="Cette page n’existe pas"
      description="Le lien est peut-être erroné, ou ce contenu a été déplacé ou retiré. Ta progression, elle, n’a pas bougé."
      actions={[
        { href: '/', label: 'Retour à Aujourd’hui', primary: true },
        { href: '/courses', label: 'Voir les cours' },
      ]}
    />
  )
}
