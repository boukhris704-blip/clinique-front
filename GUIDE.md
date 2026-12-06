# Guide d'étude DS2 : où se trouve chaque notion du cours

Pour chaque exigence du sujet DS2 : le fichier où elle est utilisée et la slide du cours correspondante.

## 1. Tableau des notions

| Exigence DS2 | Où dans le code | Cours |
| --- | --- | --- |
| **Routing** : routes liste / ajout / modification / détails | `app.routes.ts` (`patients`, `patients/new`, `patients/:id/edit`, `patients/:id`) | Ch. 5, slide 22 |
| `Router.navigate(...)` | méthodes `createXxx()` / `editXxx()` / `onEnregistre()` / `fermer()` des listes | Ch. 5, slide 16 |
| `routerLink` + `<router-outlet>` | `app.component.html` | Ch. 5, slide 22 |
| **Formulaire en fenêtre modale** (comme l'exemple du prof, `UserForm`) | chaque liste affiche `<app-xxx-form *ngIf="showModal" [id]="selectedId" (enregistre)="onEnregistre()" (annule)="showModal = false">` ; le formulaire a `@Input() id`, `@Output() enregistre`, `@Output() annule` | Ch. 4, slides 23–26 |
| `ActivatedRoute` (lire l'id de l'URL) | `ngOnInit()` des listes (route `:id/edit`) et de `patient-detail` | Ch. 5, slide 18 |
| **Interpolation** `{{ }}` | partout, ex. `{{ title }}` dans `app.component.html` | Ch. 4, slide 13 |
| **Property binding** `[ ]` | `[disabled]="patientForm.invalid \|\| enCours"`, `[patient]="p"`, `[routerLink]="[...]"` | Ch. 4, slide 14 |
| **Event binding** `( )` | `(click)="deleteMedecin(m.id!)"`, `(ngSubmit)="savePatient()"` | Ch. 4, slide 15 |
| **Two-way binding** `[( )]` | `[(ngModel)]="recherche"` (listes), `[(ngModel)]="medecinAgenda"` / `dateAgenda` (agenda) | Ch. 4, slide 16 |
| `*ngIf` | messages d'erreur des formulaires, boutons *Terminer / Annuler* seulement si `PLANIFIE` | Ch. 4, slide 18 |
| `*ngFor` | toutes les listes et les `<select>` | Ch. 4, slide 19 |
| `ngClass` | badge du statut (`rendez-vous-list`), `is-invalid` des champs, couleur de `<app-message>` | Ch. 4, slide 21 |
| `ngStyle` | bordure orange (enfant) ou bleue (adulte) dans `patient-card` | Ch. 4, slide 22 |
| **@Input** | `patient-card` (`@Input() patient`), `message` (`@Input() texte`, `@Input() type`) | Ch. 4, slide 24 |
| **@Output + EventEmitter** | `patient-card` émet `supprimer` (id) ; `message` émet `fermer` | Ch. 4, slides 25-26 |
| **Pipes standards** | `date:'dd/MM/yyyy HH:mm'`, `uppercase`, `lowercase` | Ch. 4, slides 28-29 |
| **Pipes personnalisés** | `pipe/statut-rdv.pipe.ts` (`PLANIFIE` → `Planifié`), `pipe/nom-complet.pipe.ts` | Ch. 4, slide 30 |
| **ngOnInit** | chargement des données dans tous les composants de liste / formulaire / détails | Ch. 4, slide 33 ; ch. 5, slide 16 |
| **ngOnChanges** | `message.component.ts` : relance le minuteur quand le parent change le texte | Ch. 4, slides 33-35 |
| **ngOnDestroy** | `message.component.ts` : annule le minuteur quand on quitte la page | Ch. 4, slides 33 et 36 |
| **Formulaires réactifs** `FormBuilder`, `FormGroup`, `formControlName` | tous les `*-form.component.*` | Ch. 5, slides 5-6 et 18-19 |
| **Validation** `Validators.required`, `email`, `minLength`, `maxLength`, `pattern` | constructeurs des `*-form.component.ts` | Ch. 5, slide 8 |
| **Messages d'erreur** `hasError(...)` | `*-form.component.html` | Ch. 5, slide 8 |
| `<select>` + `[ngValue]` (objet complet) | spécialité du médecin, patient / médecin du rendez-vous, médicaments de l'ordonnance | Ch. 5, slide 19 |
| **Interface (modèle)** | `model/*.ts` | Ch. 5, slide 13 |
| **Service + HttpClient** (GET, POST, PUT, DELETE) | `service/*.service.ts` | Ch. 5, slide 23 |
| `provideHttpClient()` | `app.config.ts` | Ch. 5, slide 23 |
| Bootstrap | `angular.json` (styles) + classes `btn`, `table`, `card`... | Ch. 5, slide 11 |
| `window.confirm` avant suppression | méthodes `deleteXxx()` | Ch. 5, slide 16 |

## 2. Justification des hooks (question classique à l'oral)

- **ngOnInit** : le constructeur sert seulement à injecter les services ; les appels HTTP se font dans `ngOnInit`, quand le composant est prêt. En modification, c'est aussi là qu'on lit l'id dans l'URL et qu'on remplit le formulaire.
- **ngOnChanges** (`MessageComponent`) : le composant reçoit son texte par `@Input`. Chaque fois que le parent change ce texte, `ngOnChanges` est appelé : pour un message de succès, on démarre un minuteur de 4 secondes qui demande au parent de le fermer (`@Output fermer`).
- **ngOnDestroy** (`MessageComponent`) : si l'utilisateur change de page avant la fin des 4 secondes, le composant est détruit. On annule alors le minuteur (`clearTimeout`) pour qu'il ne s'exécute pas sur un composant qui n'existe plus (fuite mémoire).

## 3. Suivre une action de bout en bout

Exemple : **supprimer un patient**

1. Dans `patient-card.component.html`, le bouton *Supprimer* appelle `onSupprimer()` (event binding).
2. L'enfant émet l'id du patient : `this.supprimer.emit(this.patient.id)` (`@Output` + `EventEmitter`).
3. Le parent l'écoute : `<app-patient-card (supprimer)="onSupprimer($event)">` dans `patient-list.component.html`.
4. `PatientListComponent.onSupprimer()` demande confirmation, puis appelle `patientService.delete(id)`.
5. Le service envoie `DELETE http://localhost:8082/api/patients/{id}` avec `HttpClient`.
6. Succès (204) : message vert et rechargement de la liste. Erreur 409 (le patient a des rendez-vous) : message rouge du backend, et la liste est rechargée pour rester juste.

Exemple : **prendre un rendez-vous**

1. Le bouton *Prendre un rendez-vous* navigue vers `/rendezvous/new`, qui ouvre `RendezVousFormComponent` dans une fenêtre modale. `ngOnInit` charge les patients puis les médecins pour les listes déroulantes.
2. Le bouton *Enregistrer* reste désactivé tant que le formulaire est invalide (`[disabled]`).
3. `saveRendezVous()` envoie `POST /api/rendezvous` avec `{ dateHeure, motif, patient, medecin }`.
4. Si le backend refuse (400 : date passée ou hors 08:00-17:59 ; 409 : créneau déjà pris), le message s'affiche, les données saisies restent et le bouton est réactivé.
5. Sinon, le formulaire émet `(enregistre)` : la liste ferme la fenêtre et revient à `/rendezvous`, qui se recharge.

## 4. Questions probables à l'oral

**Différence entre formulaire réactif et formulaire basé sur des modèles ?**
Réactif : la structure et les validations sont dans le TypeScript (`FormBuilder`, `Validators`). Basé sur des modèles : tout est dans le HTML avec `ngModel` et des attributs comme `required`. On utilise le réactif pour nos formulaires complets, et `ngModel` pour les petits champs de recherche.

**Pourquoi `[ngValue]` et pas `[value]` dans les `<select>` des formulaires ?**
`[value]` ne transmet que du texte ; `[ngValue]` transmet l'objet complet (ex. la spécialité `{ id, nom }`), qu'on envoie directement au backend.

**Pourquoi chercher l'objet dans la liste avant `patchValue` (`this.specialites.find(...)`) ?**
Le `<select>` ne sélectionne une option que si c'est **le même objet** que celui de la liste. L'objet reçu du backend est une autre copie, donc on retrouve celui de la liste par son id (ch. 5, slide 18).

**À quoi sert `subscribe` ?**
`HttpClient` renvoie un `Observable` : la requête ne part qu'au `subscribe`. `next` reçoit la réponse, `error` reçoit l'erreur HTTP.

**Pourquoi `@CrossOrigin` dans le backend ?**
Le front (port 4200) et l'API (port 8082) n'ont pas la même origine. Le navigateur bloque l'appel sauf si le backend l'autorise explicitement.

**Pourquoi les interfaces ont-elles les mêmes champs que les entités Java ?**
Le JSON envoyé et reçu doit correspondre exactement, sinon le backend ignore les champs ou renvoie une erreur (le sujet pénalise toute incohérence front / back).

**Comment évitez-vous un état incohérent après une erreur ?**
Après un échec de suppression, la liste est rechargée depuis la base ; après un échec d'enregistrement, le formulaire garde les données et le bouton est réactivé ; si une ressource n'existe pas (404), le formulaire n'est pas affiché.
