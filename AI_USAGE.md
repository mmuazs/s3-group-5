# AI usage log · s3-group-5

Using AI never costs marks; a vague or missing log does.
Each member adds their own section under their matric, one entry per week.
Did not use AI? Write "None" under Tool(s).

## 2410813

### Week 9

- Tool(s): Claude
- What I asked: Help choosing and cleaning my Week 7 build as the group base app (removing my individual Favourites code and the other shops, adding the shopOwner helper, README and firebase.json).
- What I kept, changed or rejected, and why: Kept the shopOwner helper, README and firebase.json, because every member's rules and the deploy use them.
- One thing the AI got wrong and how I fixed it:

### Week 12

- Tool(s): Claude
- What I asked: Do the PWA setup (vite-plugin-pwa config, icons, Firestore offline cache)
- What I kept, changed or rejected, and why: Kept the manifest, icons, service worker and Firestore cache, because v1.1 must be installable and work offline.
- One thing the AI got wrong and how I fixed it:

### Week 12 · Review and merge

- Tool(s): Claude
- What I asked: Check the 4 offline pull requests, fix the voucher error in Promotions and the vite.config.js conflict in Queue estimator, approve and merge all 4 from my account, and update the README and this log.
- What I kept, changed or rejected, and why: Kept the voucher fix, because the form closed with no error when saving failed online. Kept both sides of the vite.config.js conflict, because each member's block must stay.
- One thing the AI got wrong and how I fixed it: The git steps it wrote did not work on the Queue estimator branch, so main was not merged in. I asked it to fix the conflict on GitHub instead.

## 2415349 · Allergen & halal info

- Tool(s):
  Claude
- What I asked for:
  - Step-by-step guidance to build my feature: allergens and halal fields on each menu item, badges on menu cards, a filter for students on the shop page, and an editor for vendors on the dashboard.
  - How to write my firestore.rules block using shopOwner(shopId), and how to test it in the Rules Playground.
- What I kept, changed or rejected, and why:
  - Kept the fixed allergen list so badges and filters always match.
  - Changed the filter to chip buttons and made it collapsible, so the shop page looks cleaner.
  - Rejected tightening the shared menu rule in this PR, because it could break MenuManager and is a group decision.
- One thing the AI got wrong and how I fixed it:
  - The AI put item.halal and the allergens inside the row's React key in AllergenEditor. Firestore updates the snapshot locally as soon as you save, so the key changed and the row remounted before the save finished, and "Saved ✓" or the error message never showed. My reviewer spotted it; I changed the key to item.id so the row keeps its status.

  ### Week 12 · Offline

- Tool(s): Claude
- What I asked for: Help making my allergen editor work offline, adding my caching route in vite.config.js, and testing it.
- What I kept, changed or rejected, and why:
  - Kept using Firestore's hasPendingWrites to show "waiting to sync", because it is still correct after a reload.
  - Kept a Cache-First route for menu photos, but the app does not show photos yet. The offline menu data comes from Firestore's cache, not from this route.
- One thing the AI got wrong and how I fixed it: Its first version of handleSave used await, so offline it stayed on "Saving…". I removed the await and show the pending state instead.

## 2418579 · Promotions

- Tool(s):
  Gemini
- What I asked for:
  - Implementation help for the Promotions & Vouchers feature in CampusEats: allowing vendors to set item price cuts and create promo vouchers in a slide-out sidebar and allowing students to apply voucher codes at checkout.
  - Matching firestore.rules blocks for promos and item promoPrice updates using shopOwner(shopId).
  - Troubleshooting runtime errors and UI adjustments after testing.
- What I kept, changed, or rejected, and why:
  - Kept the promos collection design and checkout voucher flow so vendors manage promos and students apply codes at checkout.
  - Changed the styling setup to use only a single global src/index.css file instead of creating a separate promotions.css file, keeping styles centralized across the project.
  - Changed the item price cut input in PromotionsManager.jsx to clear back to empty after saving a cut price so the input field resets cleanly while the live discounted price and clear option remain visible.
- Issues found and how I fixed them:
  - Cart variable ordering (CartProvider.jsx): An initial edit placed total before cart was declared in CartProvider.jsx, causing Uncaught ReferenceError: cart is not defined; moving const [cart, setCart] = useLocalStorage(...) first resolved the error.
  - Firestore permissions on voucher creation (firestore.rules): Creating a voucher failed with Missing or insufficient permissions until the promos security rules were added and published to Firestore and tested with an account matching the shop owner.

## 2414517 · Ratings

### Week 10

- Tool(s):
  Gemini
- What I asked for:
  How to set up the reviews/{orderId} structure and security rules so only students with a 'Collected' order can review. Also, how to connect the review form in OrdersPage.jsx, show the stars on VendorPage.jsx, and test it in the Firebase Rules Playground.
- What I kept, changed, or rejected:
  Kept: Using orderId as the document ID (reviews/{orderId}) instead of random IDs. It's cleaner and guarantees one review per order.
  Changed: I adjusted the rules and the OrdersPage.jsx button to match our app's exact field names (like studentUid and the 'Collected' status string).
  Rejected: I didn't update the shop's average rating directly in the database. Instead, I calculate the average live on VendorPage.jsx. This keeps my feature simple and avoids messing with the base app's shop write rules.

- One thing AI got wrong & how I fixed it:
  Gemini told me to use addDoc to save reviews, but that creates random IDs and would let someone review the same order twice (breaking my rule). I switched it to setDoc(doc(db, "reviews", orderId), ...) so the order ID is always the document ID. I also added a quick check in VendorPage.jsx to prevent a NaN error if a shop has zero reviews.

### Week 11
- Tool(s): Gemini
- What I asked for: How to handle vite.config.js, fix ReviewForm.jsx offline, and test it in DevTools.
- What I kept, changed or rejected, and why: Kept Firestore's persistentLocalCache instead of caching reviews in Workbox.
- One thing the AI got wrong and how I fixed it: -

## 2410463 · Queue estimator

### Week 12

- Tool(s):
  Claude
- What I asked for:
  Help fixing my Queue estimator offline problems for v1.1: "Saved" never showed when saving the prep time offline, and a shop I had never opened showed a made-up "about 10 minutes". I also asked how to add my own caching route in vite.config.js, and for step-by-step Git help (updating main, a stale branch, and the merge conflict).
- What I kept, changed or rejected, and why:
  Kept: saving without waiting (no await), so offline it shows "Saved on this phone. Waiting to send." and changes to "Saved" after it syncs. Kept: reading exists and fromCache from the Firestore snapshot, so a shop never saved on this phone shows "Queue time needs a connection" instead of a fake time. Kept: moving the fixed numbers into public/data/queue-estimator.json with a StaleWhileRevalidate route (cache queue-estimator-data), because my feature only uses Firestore and had no HTTP data to cache otherwise. Changed: I deleted two README rows it told me to add, because they landed in the Releases list; I filled in my row in the Features table instead. I tested everything myself with npm run build, npm run preview and DevTools Offline, and checked the merged vite.config.js still had everyone's blocks.
- One thing the AI got wrong and how I fixed it:
  The two bugs came from code the AI gave me in v1.0: it awaited the Firestore save, which never finishes offline, and it treated "no saved copy" as "no setting" and showed the default 10 minutes. I found this by testing offline, then fixed both with the changes above. It also told me to add rows to an "Offline behaviour" table in the README that doesn't exist in our file, so I removed them.
