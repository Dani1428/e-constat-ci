# Guide de Configuration MySQL

## Étape 1: Vérifier MySQL

Vérifiez que MySQL est installé et en cours d'exécution :
```bash
mysql --version
```

## Étape 2: Tester la Connexion

Testez votre connexion MySQL avec vos vrais identifiants :
```bash
mysql -u VOTRE_USERNAME -p
# Entrez votre mot de passe quand demandé
```

## Étape 3: Créer la Base de Données

Une fois connecté à MySQL :
```sql
CREATE DATABASE e_constat_db;
SHOW DATABASES;
EXIT;
```

## Étape 4: Mettre à Jour .env

Dans `backend/.env`, remplacez la ligne DATABASE_URL par :
```env
DATABASE_URL="mysql://VOTRE_USERNAME:VOTRE_PASSWORD@localhost:3306/e_constat_db"
```

**Exemples courants:**
- XAMPP/WAMP: `mysql://root:@localhost:3306/e_constat_db` (pas de password)
- MySQL standard: `mysql://root:votre_password@localhost:3306/e_constat_db`

## Étape 5: Relancer la Migration

```bash
cd backend
npx prisma migrate dev --name init
```

## Problèmes Courants

**Port différent?** Changez `3306` par votre port MySQL
**Pas de mot de passe?** Utilisez `mysql://root:@localhost:3306/e_constat_db`
**Utilisateur différent?** Remplacez `root` par votre username
