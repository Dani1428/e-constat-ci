# E-Constat Sécurité Routière CI

Application mobile de gestion des constats d'accidents pour la sécurité routière en Côte d'Ivoire.

## Structure du Projet

```
├── mobile/          # Application React Native (Expo)
│   ├── views/       # Écrans de l'application
│   ├── services/    # Services API
│   └── assets/      # Images et ressources
│
└── backend/         # API Node.js/Express
    ├── src/         # Code source
    │   ├── controllers/
    │   ├── routes/
    │   ├── middlewares/
    │   └── services/
    ├── prisma/      # Schéma de base de données
    └── uploads/     # Fichiers uploadés
```

## Installation

### Backend
```bash
cd backend
npm install
# Configurer .env avec vos credentials MySQL
npx prisma migrate dev --name init
npm run dev
```

### Mobile
```bash
cd mobile
npm install
npx expo start
```

## Technologies

- **Mobile**: React Native, Expo, NativeWind
- **Backend**: Node.js, Express, TypeScript, Prisma
- **Database**: MySQL
- **Security**: JWT, Bcrypt, Helmet, Rate Limiting
