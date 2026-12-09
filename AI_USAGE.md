# AI usage log · s3-group-5

Using AI never costs marks; a vague or missing log does.
Each member adds their own section under their matric, one entry per week.
Did not use AI? Write "None" under Tool(s).

## 2410813

### Week 9

- Tool(s): Claude
- What I asked: Help choosing and cleaning my Week 7 build as the group base app (removing my individual Favourites code and the other shops, adding the shopOwner helper, README and firebase.json).
- What I kept, changed or rejected, and why:
- One thing the AI got wrong and how I fixed it:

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

## 2418579 · Promotions

- Tool(s):
  Gemini
  What I asked for:
- Implementation help for the Promotions & Vouchers feature in CampusEats: allowing vendors to set item price cuts and create promo vouchers in a slide-out sidebar and allowing students to apply voucher codes at checkout
- Matching firestore.rules blocks for promos and item promoPrice updates using shopOwner(shopId).
- Troubleshooting runtime errors and UI adjustments after testing.
  What I kept, changed, or rejected, and why:
- Kept the promos collection design and checkout voucher flow so vendors manage promos and students apply codes at checkout.
- Changed the styling setup to use only a single global src/index.css file instead of creating a separate promotions.css file, keeping styles centralized across the project.
- Changed the item price cut input in PromotionsManager.jsx to clear back to empty after saving a cut price so the input field resets cleanly while the live discounted price and clear option remain visible.
  Issues found and how I fixed them:
- Cart variable ordering (CartProvider.jsx): An initial edit placed total before cart was declared in CartProvider.jsx, causing Uncaught ReferenceError: cart is not defined; moving const [cart, setCart] = useLocalStorage(...) first resolved the error.
- Firestore permissions on voucher creation (firestore.rules): Creating a voucher failed with Missing or insufficient permissions until the promos security rules were added and published to Firestore and tested with an account matching the shop owner.
