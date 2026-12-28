# tasks-api-demo

Task tracker API: NestJS 12, Prisma 7, PostgreSQL 18, BullMQ.

```bash
npm ci
cp .env.example .env              # fill in JWT_SECRET
docker compose up -d --wait db
npx prisma migrate deploy
npx prisma generate
npm run start:dev
```
