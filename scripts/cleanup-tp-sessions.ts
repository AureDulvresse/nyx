import { config } from 'dotenv'
import Redis from 'ioredis'

config({ path: '.env.local' })

async function main(): Promise<void> {
  const email = process.argv[2]?.trim().toLowerCase()
  if (!email) throw new Error('Usage : npm run docker:cleanup-tp -- <email-du-compte>')
  if (!process.env.REDIS_URL) throw new Error('REDIS_URL est requis.')

  console.log('Recherche des sessions TP du compte...')
  const { prisma } = await import('../src/lib/prisma')
  const { dockerLabService } = await import('../src/infrastructure/docker/docker.service')
  const { getDockerClient } = await import('../src/infrastructure/docker/docker.client')
  const user = await prisma.user.findUnique({ where: { email }, select: { id: true } })
  if (!user) throw new Error('Aucun compte Nyx ne correspond à cette adresse.')

  const redis = new Redis(process.env.REDIS_URL, { lazyConnect: true, maxRetriesPerRequest: 3 })
  try {
    await redis.connect()
    const prefix = process.env.REDIS_PREFIX ?? 'nyx:'
    const sessionIds = new Set<string>()
    let cursor = '0'

    do {
      const [nextCursor, keys] = await redis.scan(cursor, 'MATCH', `${prefix}tp:session:*`, 'COUNT', 100)
      cursor = nextCursor
      for (const key of keys) {
        const value = await redis.get(key)
        if (!value) continue
        const session: unknown = JSON.parse(value)
        if (typeof session !== 'object' || session === null || !('ownerId' in session) || session.ownerId !== user.id) continue
        sessionIds.add(key.slice(`${prefix}tp:session:`.length))
      }
    } while (cursor !== '0')

    const containers = await getDockerClient().listContainers({
      all: true,
      filters: { label: [`nyx.sessionKind=tp`, `nyx.ownerId=${user.id}`] },
    })
    for (const container of containers) {
      const sessionId = container.Labels?.['nyx.sessionId']
      if (sessionId) sessionIds.add(sessionId)
    }

    if (sessionIds.size === 0) {
      console.log('Aucune session TP trouvée.')
      return
    }

    console.log(`${sessionIds.size} session(s) trouvée(s). Arrêt en cours...`)
    for (const sessionId of sessionIds) {
      await dockerLabService.stopTPEnvironment(sessionId)
      console.log(`Session ${sessionId} arrêtée.`)
    }
    console.log(`Nettoyage terminé : ${sessionIds.size} session(s) TP arrêtée(s).`)
  } finally {
    redis.disconnect()
    await prisma.$disconnect()
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
})
