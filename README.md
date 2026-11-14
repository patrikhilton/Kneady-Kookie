# KneadyKookie website

Static site (HTML, CSS, JavaScript) hosted on GitHub Pages, with an order basket on the menu page. Orders arrive by email (via Formspree) and are paid with a SumUp payment link or at pickup.

## Files

| File | What it is |
|---|---|
| `index.html` | Home page in the Linktree style |
| `menu.html` | Products, basket and order form |
| `about.html` | Her story and FAQ (pickup, allergens, etc.) |
| `thank-you.html` | Page customers see after sending an order |
| `legal.html` | Impressum and privacy policy (placeholders) |
| `css/styles.css` | All styling. Colours are at the top. |
| `js/main.js` | Mobile menu, menu filter, footer year, basket and order form. **Settings are at the top.** |
| `images/` | Put `logo.png` and product photos here |

Anything highlighted in yellow on the site is a placeholder to fill in.

## 1. Run it locally in VS Code
Install the **Live Server** extension, right-click `index.html` and choose **Open with Live Server**.

## 2. Connect the order form (Formspree)
The site has no server, so a free form service emails each order to her.
1. Create a free account at formspree.io **with her email address** (orders go to the account's email).
2. Click **New form**, name it "Cookie orders", and copy the form address (`https://formspree.io/f/...`).
3. Open `js/main.js` and paste it between the quotes at the top: `const ORDER_FORM_ENDPOINT = "https://formspree.io/f/...";`
4. Send a test order from the site. The first time, Formspree may ask her to confirm her email address.
5. Check the free plan's monthly submission limit on Formspree's pricing page, and upgrade if she gets busy.

Also at the top of `js/main.js`: `MIN_DAYS_AHEAD` sets how many days ahead people must order.

**Prices and products** live in `menu.html`: each product has `data-name` and `data-price` (use a dot, e.g. `3.50`). The price on the card and the basket total are calculated from these.

## 2b. Getting paid with SumUp
When an order arrives by email:
1. Check she can bake it for the pickup date.
2. If the customer chose online payment: in the SumUp app or dashboard, go to **Payment Links** → **Create payment link**, choose **Fixed amount**, enter the order total, put the order number (e.g. `KK-1A2B3C`) in the description, and leave **reusable** switched off.
3. Reply to the customer (email or WhatsApp) to confirm the order and include the link.
4. Bake once SumUp shows the payment as paid. For "pay at pickup" orders, take cash or card at pickup.

The SumUp account must be in her name (identity check and payouts go to her).

## 3. Publish on GitHub Pages
1. Create a new repo on GitHub and push this folder to it.
2. In the repo, go to **Settings → Pages → Build and deployment**, choose **Deploy from a branch**, then `main` / `root`.
3. After a minute or so the site is live at `https://YOUR-USERNAME.github.io/REPO-NAME/`.
4. Optional custom domain: add it under **Custom domain**, set the DNS records at the domain registrar following GitHub's instructions, and tick **Enforce HTTPS**.

## 4. Point Linktree at the new site
Add the new URL as the top link on her Linktree, or replace the Linktree link in her Instagram bio.
