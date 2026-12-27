# s3-group-5 · Section 3 · Group 5

CampusEats for IIUM: one app, every member's shop.
Live: https://s3-group-5.web.app

## Members

| Matric  | Role       | Shop                | Feature               | Branch                  | Folder                       |
| ------- | ---------- | ------------------- | --------------------- | ----------------------- | ---------------------------- |
| 2410813 | Setup lead | Los Pollos Hermanos | Favourites            | feature-favourites      | src/features/favourites      |
| 2414517 | Member     | Rahmat Restaurant   | Ratings               | feature-ratings         | src/features/ratings         |
| 2410463 | Member     | Ideal Bistro        | Estimated queue time  | feature-queue-estimator | src/features/queue-estimator |
| 2415349 | Member     | Krusty Krab         | Allergen & halal info | feature-allergens       | src/features/allergens       |
| 2418579 | Member     | Mene Cafe           | Promotions            | feature-promotions      | src/features/promotions      |

<!-- Each member adds their own row on their shop-<matric> branch. -->

## Features

| Feature               | Problem it solves (who it helps)                                                           | Screen / route                                                         | Firestore data                                                                  | Offline strategy |
| --------------------- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ---------------- |
| Favourites            | Students re-find and reorder the dishes they buy often                                     | /vendor/:id (heart on menu card), /favourites                          | users/{uid}/favourites                                                          | Firestore offline cache (Workbox: Network Only); hearts tapped offline sync later |
| Ratings               | Students don't know which shops have good food or service before spending money            | /vendor/:id (reviews), /orders (review a collected order)              | reviews/{orderId}                                                               | Uses Firestore's persistentLocalCache in src/firebase.js |
| Estimated queue time  | Students don't know how long they will wait before ordering at a busy shop                 | /vendor/:id (wait-time badge), /dashboard (vendor settings)            | queueSettings/{shopId}                                                          | (Week 12)        |
| Allergen & halal info | Students with allergies or halal concerns can't tell which dishes are safe before ordering | /vendor/:id (badges + filter), /dashboard (editor)                     | allergens, halal on vendors/{id}/menu/{itemId}                                  | Firestore cache: badges and filter use the saved menu, vendor edits queue and sync later. Cache-First route for menu photos       |
| Promotions            | Students can see active deals, promo codes, or discounted items before ordering            | /vendor/:id (promo prices), /cart (voucher code), /dashboard (manager) | promoPrice on vendors/{id}/menu/{itemId}; promos; promoCode, discount on orders | Firestore offline cache; vendor changes sync later, applying a voucher code needs a connection |

## Run it

1. git clone https://github.com/mmuazs/s3-group-5.git && cd s3-group-5
2. npm install
3. Create .env.local with the `VITE_FIREBASE_*` keys (from the group chat, never on GitHub)
4. npm run dev

## Test accounts (for the demo; passwords shared privately)

| Role    | Email                   |
| ------- | ----------------------- |
| Admin   | admin@test.com          |
| Vendor  | vendor-2410813@test.com |
| Student | student1@test.com       |

## Tech

React 19 + Vite · React Router · Context API · Firebase Auth, Firestore, Hosting · vite-plugin-pwa (Workbox)

## Releases

- v1.0 (13 Dec): every shop + every feature (screen, data, rule)
- v1.1 (27 Dec): installable, every feature works offline
| Queue numbers file | queue-estimator-data | StaleWhileRevalidate | 2410463 |
| Queue estimator screen | Firestore cache | Saved copy shown; prep time saved offline and sent later; unopened shop says it needs a connection | 2410463 |

## AI use

See AI_USAGE.md (each member logs their own entries under their matric).

<!-- Rules: every member's matric must be in the Members table (the status check reads it).
     Matric numbers and test emails only: no names, phone numbers, real emails or passwords. -->
