# Clinique : frontend Angular (DS2)

Frontend Angular du projet **Clinique** réalisé au DS1 (Spring Boot). Il consomme l'API REST du backend avec `HttpClient`.

> **Groupe :** Mohamed Boukhris, Bayrem Jridi, Moudather Ben Kmicha, Rayen Mezghich
> **Classe :** _à compléter_
> **Enseignant validateur :** ajouté comme collaborateur du dépôt (awadi.hatem@gmail.com)

## 1. Contexte métier

Une clinique gère ses **spécialités**, ses **médecins**, ses **patients**, la prise de **rendez-vous**, les **ordonnances** délivrées après une consultation et son catalogue de **médicaments**.

L'application permet :

- le CRUD complet des 6 entités (liste, ajout, modification, suppression) ;
- le cycle de vie d'un rendez-vous : *Planifié* → *Terminé* ou *Annulé* ;
- la création d'une ordonnance (avec un ou plusieurs médicaments) pour un rendez-vous terminé ;
- l'utilisation des 3 requêtes personnalisées du backend : médecins d'une spécialité, agenda d'un médecin pour un jour, médicaments déjà prescrits à un patient.

## 2. Technologies

Angular 19 (composants standalone), TypeScript, HTML / CSS, Bootstrap 5, `HttpClient`.

## 3. Organisation du projet

```
src/app/
 ├─ components/
 │   ├─ specialite-list/    specialite-form/
 │   ├─ medecin-list/       medecin-form/
 │   ├─ patient-list/       patient-form/      patient-detail/   patient-card/ (enfant)
 │   ├─ medicament-list/    medicament-form/
 │   ├─ rendez-vous-list/   rendez-vous-form/
 │   ├─ ordonnance-list/    ordonnance-form/
 │   └─ message/            (enfant réutilisable : messages de succès / d'erreur)
 ├─ model/        specialite.ts, medecin.ts, patient.ts, medicament.ts, rendez-vous.ts, ordonnance.ts
 ├─ service/      un service par entité (*.service.ts) + erreur.ts (lecture des erreurs HTTP)
 ├─ pipe/         statut-rdv.pipe.ts, nom-complet.pipe.ts (pipes personnalisés)
 ├─ app.routes.ts
 ├─ app.config.ts
 └─ app.component.*
```

Les interfaces de `model/` ont **les mêmes noms de champs** que les entités Java (`nom`, `prenom`, `dateNaissance`, `dateHeure`, `statut`, `rendezVous`, `medicaments`...), pour que le JSON échangé corresponde exactement.

## 4. Routes Angular

Chaque entité a une route **liste**, une route **ajout** (`/new`) et une route **modification** (`/:id/edit`), plus une route **détails** pour les patients. Les routes `new` et `:id/edit` affichent la liste avec le formulaire ouvert dans une **fenêtre modale** (même principe que l'exemple du prof : `users/new`, `users/:id/edit`, `UserList` + `UserForm`).

| Route | Composant | Vue |
| --- | --- | --- |
| `/` | redirection vers `/rendezvous` | |
| `/rendezvous` | RendezVousListComponent | Liste, agenda d'un médecin, terminer / annuler |
| `/rendezvous/new` | RendezVousListComponent + fenêtre RendezVousFormComponent | Prendre un rendez-vous |
| `/rendezvous/:id/edit` | RendezVousListComponent + fenêtre RendezVousFormComponent | Modifier un rendez-vous planifié |
| `/patients` | PatientListComponent | Liste (cartes) + recherche |
| `/patients/new` | PatientListComponent + fenêtre PatientFormComponent | Ajout |
| `/patients/:id/edit` | PatientListComponent + fenêtre PatientFormComponent | Modification |
| `/patients/:id` | PatientDetailComponent | **Détails** : infos, historique, médicaments prescrits |
| `/medecins` | MedecinListComponent | Liste + filtre par spécialité |
| `/medecins/new`, `/medecins/:id/edit` | MedecinListComponent + fenêtre MedecinFormComponent | Ajout / modification |
| `/specialites` | SpecialiteListComponent | Liste + recherche |
| `/specialites/new`, `/specialites/:id/edit` | SpecialiteListComponent + fenêtre SpecialiteFormComponent | Ajout / modification |
| `/medicaments` | MedicamentListComponent | Liste + recherche |
| `/medicaments/new`, `/medicaments/:id/edit` | MedicamentListComponent + fenêtre MedicamentFormComponent | Ajout / modification |
| `/ordonnances` | OrdonnanceListComponent | Liste |
| `/ordonnances/new`, `/ordonnances/:id/edit` | OrdonnanceListComponent + fenêtre OrdonnanceFormComponent | Ajout / modification |

## 5. Configuration de la connexion au backend

- Le backend Spring Boot tourne sur **http://localhost:8082** (voir `server.port` dans `application.properties` du backend).
- Chaque service Angular contient l'URL de sa ressource, par exemple dans `service/patient.service.ts` :

  ```ts
  private apiUrl = 'http://localhost:8082/api/patients';
  ```

- `HttpClient` est activé dans `app.config.ts` avec `provideHttpClient()`.
- Côté backend, chaque controller porte `@CrossOrigin(origins = "http://localhost:4200")` : sans cette annotation, le navigateur bloque les appels du front (port 4200) vers l'API (port 8082).

| Opération | Méthode HTTP | Exemple d'URL |
| --- | --- | --- |
| Lister | GET | `/api/patients` |
| Lire un élément | GET | `/api/patients/1` |
| Ajouter | POST | `/api/patients` |
| Modifier | PUT | `/api/patients/1` |
| Supprimer | DELETE | `/api/patients/1` |
| Terminer / annuler un rendez-vous | PATCH | `/api/rendezvous/1/terminer` |
| Requête perso n°1 | GET | `/api/medecins/specialite/Cardiologie` |
| Requête perso n°2 | GET | `/api/rendezvous/medecin/1?date=2027-01-12` |
| Requête perso n°3 | GET | `/api/medicaments/patient/1` |

## 6. Gestion des erreurs HTTP

Le backend renvoie ses erreurs au format `{ status, error, message, details }`. La fonction `lireErreur()` (`service/erreur.ts`) transforme chaque erreur en message lisible, affiché par le composant `<app-message>` :

- **serveur arrêté** (statut 0) : « Le serveur ne répond pas » ;
- **404** : « Ressource introuvable » (ex. `/patients/999`), le formulaire est masqué et un bouton de retour est proposé ;
- **400 / 409** à l'ajout ou à la modification : le message du backend est affiché (horaires, email déjà utilisé...), le bouton *Enregistrer* est réactivé et les données saisies sont conservées ;
- **409** à la suppression (donnée encore utilisée) : message d'erreur, puis la liste est rechargée pour rester cohérente avec la base.

## 7. Lancer le projet

1. Créer la base MySQL avec `database/clinique_db.sql` (dans le projet backend), puis démarrer le backend Spring Boot (port 8082).
2. Dans ce dossier :

   ```bash
   npm install
   ng serve
   ```

   (ou `npm start` si la CLI Angular n'est pas installée globalement)
3. Ouvrir **http://localhost:4200**.
