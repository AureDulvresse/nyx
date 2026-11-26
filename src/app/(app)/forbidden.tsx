import { StatusPage } from '@/components/common/StatusPage'

export default function Forbidden(): React.JSX.Element {
  return (
    <StatusPage
      code="403"
      title="Accès réservé"
      description="Ton compte n’a pas les droits pour ouvrir cette page. Si tu penses que c’est une erreur, demande à un administrateur de vérifier ton rôle."
      actions={[
        { href: '/', label: 'Retour à Aujourd’hui', primary: true },
        { href: '/account', label: 'Mon compte' },
      ]}
    />
  )
}
