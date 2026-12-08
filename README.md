# CampOil

**Turning campus waste into campus fuel.**

CampOil is a B2B web platform that buys used cooking oil (UCO) from campus food vendors, refines it into biodiesel, and sells it to shuttle and maintenance fleets. It runs across **Campus A** and **Campus B**.

Built by **Group 36**.

---

## The problem

Campus food spots and campus transport usually work separately, which wastes money and resources on both sides.

- **Vendors have used oil to get rid of.** Pouring it down drains blocks pipes and harms the environment, and paying someone to haul it away eats into small profits.
- **Campus fleets pay a lot for diesel.** Shuttles and maintenance vehicles depend on expensive petroleum diesel.
- **Collection is disorganised.** Gathering small amounts of oil from many independent vendors is hard without a system.

## The solution

CampOil connects these sides in one loop:

```
Vendors  -->  CampOil collection team  -->  Shuttle fleet
(sell used oil)   (collect + refine)      (buy biodiesel)
```

1. **Vendors** request a pickup and get paid for their oil.
2. **Collection teams** (from the halls) collect the oil, pay vendors, and refine it in batches.
3. **Shuttle fleets** order the finished biodiesel at a price below pump diesel.

---

## Features

### Vendor portal
- Request a pickup by container size (25L jerrycan, 50L drum, 100L drum) and quantity
- Live payout estimate before submitting
- "Filtered oil" check, because food bits ruin biodiesel
- Pickup and payment history (Pending, Collected, Paid)
- Totals for oil supplied, money waiting, and money earned

### Collection team portal
- Pickup queue grouped by campus
- Mark pickups as collected, then mark vendors as paid
- Refining batch tracker with four stages: Filtering, Transesterification, Quality tested, Ready for sale
- A new batch can only use oil that has actually been collected
- Approve and deliver fleet orders
- Adjustable prices: vendor rate, biodiesel price, pump diesel price

### Shuttle fleet portal
- See biodiesel currently in stock
- Compare CampOil price with pump price
- Order litres for a named vehicle and choose the delivery campus
- Orders cannot exceed available stock
- Order history and total money saved

### General
- Sign up and log in as Vendor, Collection team, or Shuttle fleet
- Oil-to-fuel loading animation
- Animated live counters on the home page
- Mobile friendly, navy, gold, sky blue and white design

---

## Who can sign up

| Role | Options |
|---|---|
| Vendor | Mummy Blossom Shop, Mummy Nike Shop, Mummy Destiny, Mr Friday, Cafe A, Cafe B, Cliqueve, Annex Cafe |
| Collection team | Purity Hall, Peace Hall, Guest House, Patient Hall, Progress Hall, Peculiar Hall |
| Shuttle fleet | Any unit or department (for example, Campus Shuttle Unit) |

To change these lists, edit `VENDORS` and `HALLS` at the top of `app.js`.

---

## Try it

### Run on your computer
1. Download or clone this repo.
2. Open the folder in VS Code.
3. Right-click `index.html` and choose **Open with Live Server** (or just double-click the file).

No installation, build step, or server is needed.

### Demo accounts

| Role | Phone | PIN |
|---|---|---|
| Vendor | 0800000001 | 1111 |
| Collection team | 0800000002 | 2222 |
| Shuttle fleet | 0800000003 | 3333 |

There are also demo buttons on the log in page.

### Suggested walkthrough
1. Log in as the **Vendor** and request a pickup.
2. Log out and log in as the **Collection team**. Mark the pickup collected, then paid.
3. Start a refining batch and move it through all four stages to "Ready for sale".
4. Log in as the **Shuttle fleet** and order some biodiesel.
5. Back as the Collection team, approve the order and mark it delivered.
6. Check the fleet's "You have saved" figure.

---

## Project structure

```
campoil/
├── index.html      Pages and layout
├── style.css       Design, colours, animations
├── app.js          All the logic (accounts, pickups, batches, orders)
├── images/
│   └── campus.jpg  Background photo (replace to change it)
└── README.md
```

Built with plain **HTML, CSS and JavaScript**, with no frameworks.

---

## How the numbers work

These are starting assumptions, and you can change them in the Collection team portal.

| Setting | Default |
|---|---|
| Paid to vendors | ₦300 per litre |
| CampOil biodiesel price | ₦950 per litre |
| Pump diesel price | ₦1,200 per litre |
| Oil to biodiesel yield | 88% (set as `YIELD` in `app.js`) |

- **Biodiesel stock** = biodiesel from batches marked "Ready for sale" minus everything already ordered.
- **Fleet savings** = litres delivered × (pump price − CampOil price).
- **Oil cost per litre of fuel** is about ₦341 (₦300 ÷ 0.88), before collection and chemical costs.

The prices above are examples. Replace them with real local figures before presenting.

---

## Put it online with GitHub Pages

1. Open the repo's **Settings**, then **Pages**.
2. Under **Branch**, choose `main` and the `/ (root)` folder, then save.
3. After a minute, your site is live at `https://<your-username>.github.io/<repo-name>/`.

---

## Limitations

This is a working prototype for a pilot or demo.

- Accounts and data are stored in the browser (`localStorage`), so they live on one device only and are not shared between users.
- PINs are stored as plain text, so there is no real security.
- There is no real payment system. Payments are only recorded as "Paid".
- There is no GPS or map routing. Pickups are grouped by campus.
- Quality testing is a simple status step, not real lab data.

## Roadmap

- Real database and secure login (for example, Firebase or Supabase)
- Payment integration for vendor payouts and fleet purchases
- Pickup routing by zone with a map
- SMS or WhatsApp alerts for new pickups and approved orders
- Lab test records for each batch
- Reports on litres collected, fuel produced and emissions avoided

## Pilot plan

A suggested first trial runs for 30 days with 3 vendors and 2 shuttle vehicles. Measure litres collected, biodiesel produced, cost per litre, and money saved against pump diesel.

---

## Note on biodiesel

Biodiesel works in **diesel engines only**, not petrol engines. Check each vehicle's engine type and manufacturer guidance before using any biodiesel blend.

---

## Team

**Group 36**

| Name | Role |
|---|---|
| Emmanuel Comfort Chidimma | The Web Developer |
| (add name) | (add role) |
| (add name) | (add role) |

## Contact

Email: ENT36@gmail.com

---

&copy; 2026 CampOil, Group 36. All rights reserved.
