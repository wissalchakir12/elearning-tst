# Doc setup (Backend + Frontend)

Ce document explique comment démarrer le projet en local via Docker.

## Prérequis

- Docker Desktop installé et démarré
- Git Bash / PowerShell (Windows) ou terminal Linux/macOS

## Démarrage Backend (`AgentStore-Backend/`)

1) Se placer dans le dossier backend :

```bash
cd AgentStore-Backend
```

2) Démarrer les services (build inclus) :

```bash
docker compose up -d --build
```

3) Vérifier RabbitMQ (attendre que les services soient enregistrés comme consumers) :

```bash
docker exec rabbitmq rabbitmqctl list_queues name consumers
```

Répéter jusqu’à voir des consumers non nuls sur les queues attendues.

4) Appliquer les migrations Prisma :

```bash
docker compose exec gateway npx prisma migrate deploy --schema=/app/prisma/schema.prisma
```

5) Seed (données par défaut) :

```bash
docker compose exec gateway sh -lc "npm i -D tsx && npx tsx prisma/seed.ts"
```

6) Vérifier que la DB est bien remplie :

```bash
docker compose exec postgres psql -U admin -d lms_talent_performer -c "SELECT email, role, active FROM \"User\";"
```

## Démarrage Frontend (`AgentStore-Front/`)

1) Se placer dans le dossier front :

```bash
cd ../AgentStore-Front
```

2) Démarrer (build inclus) :

```bash
docker compose up -d --build
```

## Dépannage

### Les services “Coming soon” / données AgentStore non chargées

Si tout est démarré mais que l’UI affiche “coming soon” (cache JSON), supprimer le cache côté gateway puis redémarrer :

```bash
docker exec gateway sh -lc "rm -f /tmp/agentstore-cache.json"
docker restart gateway
```

Ensuite rafraîchir la page.

