# Checkout — test cases

Feature: a signed-in user buys the items in the cart. Three steps: **Your Information → Overview → Complete**.

**Open questions raised before testing** (no answers on a demo site, but this is where they go on a real project):
- Is tax always 8%, or does it depend on postal code / region?
- Is there a maximum quantity per item or per order?
- What should happen if a product is removed from the catalogue while it sits in the cart?
- Postal code accepts any text, including letters only — intended?

| ID | Title | Preconditions | Steps | Expected result | Priority | Automate? |
|---|---|---|---|---|---|---|
| CO-01 | Purchase several items end to end | Signed in, cart empty | Add 3 items → Cart → Checkout → fill valid info → Continue → Finish | "Thank you for your order!", cart badge cleared | P1 | Yes — `checkout.spec.ts` @smoke |
| CO-02 | Subtotal equals the sum of item prices | CO-01 up to Overview | Read Item total | Equals the sum of prices of items in the cart | P1 | Yes |
| CO-03 | Tax is 8% of the subtotal, total = subtotal + tax | CO-01 up to Overview | Read Tax and Total | Tax = round(subtotal × 0.08, 2); Total = subtotal + tax | P1 | Yes |
| CO-04 | Item removed in cart is not charged | 2 items in cart | Remove one in Cart → Checkout → Overview | Only the remaining item and its price are shown | P2 | Yes |
| CO-05 | First name is required | Item in cart, on Your Information | Leave first name empty, fill the rest → Continue | "First Name is required", stays on step one | P2 | Yes (parametrized) |
| CO-06 | Last name is required | Same | Leave last name empty | "Last Name is required" | P2 | Yes (parametrized) |
| CO-07 | Postal code is required | Same | Leave postal code empty | "Postal Code is required" | P2 | Yes (parametrized) |
| CO-08 | Checkout with an empty cart | Cart empty | Cart → Checkout | Expected: blocked or warned. Actual on demo: allowed — **raise with product** | P2 | No — needs a decision on expected behaviour first |
| CO-09 | Cancel on Overview keeps the cart | Items in cart, on Overview | Cancel | Back to Products, cart badge unchanged | P3 | Later |
| CO-10 | Long and non-Latin names, spaces only | On Your Information | Try 255+ chars, Cyrillic, only spaces | Accepted or a clear validation message — no broken layout | P3 | No, manual — visual check, exploratory |
| CO-11 | Totals with the most and least expensive items | — | Buy the jacket ($49.99) alone, then the onesie ($7.99) alone | Rounding of tax stays correct to the cent | P3 | Later (boundary values for rounding) |

**Summary:** 11 cases — 3 × P1, 6 × P2, 2 × P3. Automated: CO-01…CO-07. Manual / pending: CO-08 (needs a product decision), CO-10 (visual), CO-09 and CO-11 (later).
