# Djako — App de tontines digitales

## Prérequis
- Node.js 18+
- PostgreSQL
- Expo CLI (`npm install -g expo-cli`)

---

## Backend

```bash
cd backend
cp .env.example .env
# Remplis DATABASE_URL et JWT_SECRET dans .env
npm install
npm run migrate   # Crée les tables
npm run dev       # Démarre sur :3000
```

## Mobile

```bash
cd mobile
npm install
npx expo start
# Scanne le QR code avec Expo Go (iOS/Android)
```

---

## Écrans MVP

| Écran | Description |
|-------|-------------|
| Téléphone | Saisie numéro + indicatif pays |
| OTP | Vérification code (affiché en mode dev) |
| Dashboard | Épargne totale + transactions + accès rapide |
| Mes Tontines | Liste groupes avec progression |
| Détail groupe | Membres, paiements, code invitation |
| Créer tontine | Formulaire nom / montant / fréquence |
| Rejoindre | Via code d'invitation |
| Paiement | Enregistrement manuel |
| Notifications | Log des alertes (mock) |
| Profil | Infos + déconnexion |

---

## API Endpoints

### Auth
- `POST /auth/request-otp` — Demander OTP
- `POST /auth/verify-otp` — Vérifier OTP + obtenir token
- `GET /auth/me` — Profil utilisateur
- `PUT /auth/profile` — Mettre à jour le nom

### Groupes
- `GET /groups` — Mes groupes
- `POST /groups` — Créer un groupe
- `GET /groups/:id` — Détail groupe
- `GET /groups/invite/:code` — Infos par code
- `POST /groups/join` — Rejoindre
- `POST /groups/:id/invite` — Inviter par WhatsApp

### Paiements
- `GET /groups/:id/payments` — Historique
- `POST /groups/:id/payments` — Enregistrer
- `GET /groups/:id/payments/summary` — Résumé cycle
- `POST /groups/:id/payments/remind` — Envoyer rappels
- `PATCH /groups/:id/payments/cycle/next` — Cycle suivant
