// Harbor & Home — seed data for the Lindqvist household, November 2026.
// Every figure is the family's own: income, planned budget, what was actually
// spent, bills, goals and the ledger. The ledger lines of a category add up
// to that category's spent figure exactly, and the planned budget adds up to
// the month's income exactly ($7,860). Spent so far: $7,701, leaving $159
// with $158 of bills still due — the month lands $1 to spare.

export const HOUSEHOLD = {
  name: "The Lindqvist Family",
  members: "Erik & Sofia, Astrid (9) and Noah (6)",
  month: "November 2026",
  daysInMonth: 30,
  dayToday: 29,
  currency: "USD",
};

export const INCOME = [
  { source: "Erik — Harbor Freight Co. salary", amount: 5400, note: "Paid 5th & 20th, $2,700 each" },
  { source: "Sofia — freelance illustration", amount: 2460, note: "Three client invoices, mid-month" },
];

export const CATEGORIES = [
  { id: "housing", name: "Housing", planned: 2150, spent: 2150, kind: "needs" },
  { id: "groceries", name: "Groceries", planned: 740, spent: 754, kind: "needs" },
  { id: "transport", name: "Transport", planned: 1094, spent: 1094, kind: "needs" },
  { id: "utilities", name: "Utilities", planned: 491, spent: 453, kind: "needs" },
  { id: "dining", name: "Dining out", planned: 210, spent: 287, kind: "wants" },
  { id: "kids", name: "Kids & school", planned: 461, spent: 341, kind: "needs" },
  { id: "health", name: "Health", planned: 272, spent: 272, kind: "needs" },
  { id: "fun", name: "Fun & treats", planned: 153, spent: 203, kind: "wants" },
  { id: "clothing", name: "Clothing", planned: 121, spent: 121, kind: "wants" },
  { id: "subscriptions", name: "Subscriptions", planned: 138, spent: 138, kind: "wants" },
  { id: "debt", name: "Extra debt payment", planned: 480, spent: 480, kind: "needs" },
  { id: "giving", name: "Giving", planned: 220, spent: 220, kind: "wants" },
  { id: "savings", name: "Savings", planned: 950, spent: 950, kind: "savings" },
  { id: "buffer", name: "Buffer & odd bits", planned: 380, spent: 238, kind: "wants" },
];

// [day, merchant, categoryId, amount, note]
export const TRANSACTIONS = [
  [1, "Harbor Bank — mortgage", "housing", 2150, "November mortgage, autopay"],
  [2, "Northwind Groceries", "groceries", 118.40, "Weekly shop"],
  [2, "City Transit — monthly passes", "transport", 68, "Two adult passes"],
  [3, "Bluebird Cafe", "dining", 42.50, "Family brunch"],
  [3, "Pharmacy — Harbor Drug", "health", 34.20, "Allergy meds"],
  [3, "StreamFlix", "subscriptions", 15.49, "Monthly"],
  [4, "Shell Harbor Rd", "transport", 52, "Fuel"],
  [5, "Transfer to Harbor Fund", "savings", 950, "Payday: savings first"],
  [5, "Extra car loan payment", "debt", 480, "Snowball: car loan"],
  [5, "Waveform Music", "subscriptions", 10.99, "Monthly"],
  [6, "Northwind Groceries", "groceries", 96.20, "Weekly shop"],
  [6, "Cinema — Harbor Lights", "fun", 32, "Movie night, four tickets"],
  [7, "City Power & Light", "utilities", 168, "Electric bill"],
  [7, "Board Game Harbor", "fun", 28.50, "Astrid picked it"],
  [8, "Kids' music lessons", "kids", 120, "November, both kids"],
  [8, "CloudKeep 200 GB", "subscriptions", 9.99, "Monthly"],
  [9, "Water District", "utilities", 74, "Water bill"],
  [9, "Northwind Groceries", "groceries", 84.75, "Weekly shop"],
  [10, "Taco Harbor", "dining", 28.75, "Tuesday tacos"],
  [10, "Sofia — new sweater", "clothing", 57, "Winter sweater"],
  [11, "Shell Harbor Rd", "transport", 48.50, "Fuel"],
  [11, "Morning Paper", "subscriptions", 12.00, "Monthly"],
  [12, "Northwind Groceries", "groceries", 102.30, "Weekly shop + pantry stock"],
  [12, "Coworking — Sofia's studio desk", "buffer", 95, "Sofia's desk"],
  [12, "Dentist — Harbor Dental", "health", 85, "Erik checkup copay"],
  [13, "Noodle House", "dining", 36.20, "Takeout Friday"],
  [13, "Bookshop — Harbor Reads", "fun", 42.10, "Two novels"],
  [14, "School lunch — November", "kids", 45, "Astrid + Noah"],
  [14, "Harbor Parking", "transport", 22, "Downtown Saturday"],
  [14, "FitLoop", "subscriptions", 7.99, "Monthly"],
  [15, "Harbor Internet", "utilities", 79, "Internet bill"],
  [15, "Northwind Groceries", "groceries", 76.55, "Weekly shop"],
  [16, "Food Bank Harbor — donation", "giving", 120, "Monthly giving"],
  [16, "Shell Harbor Rd", "transport", 55, "Fuel"],
  [17, "Pizza Harbor", "dining", 18.90, "Kids' pizza night"],
  [17, "Vitamins — Harbor Drug", "health", 18.90, "Family vitamins"],
  [17, "AstroKids", "subscriptions", 6.99, "Monthly"],
  [18, "Phones — Harbor Mobile", "utilities", 132, "Two lines"],
  [18, "Northwind Groceries", "groceries", 89.90, "Weekly shop"],
  [19, "Concert — Harbor Hall", "fun", 68, "Two tickets, Sofia + Erik"],
  [19, "Car wash — Harbor Auto", "transport", 14, ""],
  [20, "Bluebird Cafe", "dining", 54.60, "Sofia's birthday lunch"],
  [20, "Astrid's winter jacket", "clothing", 64, "Grew out of the old one"],
  [20, "Astrid's school shoes", "kids", 68, "Grew two sizes"],
  [20, "GreenCrate meal kit", "subscriptions", 32.55, "Monthly"],
  [21, "Gym — Harbor Fitness", "health", 54, "Family plan"],
  [21, "Northwind Groceries", "groceries", 112.45, "Weekly shop + Thanksgiving prep"],
  [21, "Shell Harbor Rd", "transport", 61.50, "Fuel"],
  [22, "School fundraiser", "giving", 100, "Fall fair"],
  [22, "Sushi Harbor", "dining", 22.40, "Takeout"],
  [23, "Physio — Harbor Clinic", "health", 79.90, "Erik's knee"],
  [23, "Northwind Groceries", "groceries", 73.45, "Weekly shop"],
  [24, "Field trip — Maritime Museum", "kids", 38, "Astrid's class"],
  [24, "Streaming bundle — TV + music", "subscriptions", 42, "Monthly"],
  [24, "Ice Cream Harbor", "fun", 12.40, "After-school treat"],
  [25, "City Transit — top-up", "transport", 34, "Bus top-up"],
  [25, "Art supplies — Harbor Crafts", "kids", 45.50, "Noah's watercolors"],
  [26, "Thanksgiving table — Bluebird", "dining", 31.15, "Pies to go"],
  [26, "Harbor Parking", "transport", 18, "Downtown"],
  [26, "Car insurance — Harbor Mutual", "transport", 286, "Monthly premium"],
  [27, "Noah's storybooks", "kids", 24.50, "Three picture books"],
  [27, "Shell Harbor Rd", "transport", 25, "Fuel top-up"],
  [28, "Corner Bakery", "dining", 27.80, "Saturday pastries"],
  [28, "Coffee treats — Harbor Roast", "fun", 20, "Beans + a latte"],
  [28, "Car payment — Harbor Auto Loan", "transport", 410, "Monthly, autopay"],
  [29, "Odd bits — hardware store", "buffer", 48.20, "Light bulbs, batteries"],
  [29, "Odd bits — post office", "buffer", 55.40, "Parcel to grandma"],
  [29, "Odd bits — gift wrap", "buffer", 39.40, "Christmas wrap + cards"],
  [29, "Ramen Harbor", "dining", 24.70, "Rainy-day ramen"],
];

export const BILLS = [
  { name: "Mortgage — Harbor Bank", amount: 2150, due: 1, paid: true, note: "Autopay", category: "housing" },
  { name: "Electric — City Power & Light", amount: 168, due: 7, paid: true, note: "Autopay", category: "utilities" },
  { name: "Water — Water District", amount: 74, due: 9, paid: true, note: "Autopay", category: "utilities" },
  { name: "Coworking — Sofia's studio desk", amount: 95, due: 12, paid: true, note: "Sofia's desk", category: "buffer" },
  { name: "Internet — Harbor Internet", amount: 79, due: 15, paid: true, note: "Autopay", category: "utilities" },
  { name: "Phones — Harbor Mobile", amount: 132, due: 18, paid: true, note: "Two lines", category: "utilities" },
  { name: "Gym — Harbor Fitness", amount: 54, due: 21, paid: true, note: "Family plan", category: "health" },
  { name: "Streaming bundle", amount: 42, due: 24, paid: true, note: "TV + music", category: "subscriptions" },
  { name: "Car insurance — Harbor Mutual", amount: 286, due: 26, paid: true, note: "Monthly premium", category: "transport" },
  { name: "Car payment — Harbor Auto Loan", amount: 410, due: 28, paid: true, note: "Autopay", category: "transport" },
  { name: "Piano tuning — Harbor Music", amount: 120, due: 29, paid: false, note: "Due today", category: "kids" },
  { name: "Trash & recycling — City Services", amount: 38, due: 30, paid: false, note: "Due tomorrow", category: "utilities" },
];

export const SUBSCRIPTIONS = [
  { name: "StreamFlix", amount: 15.49, use: "Weekly family movie night", keep: true },
  { name: "Waveform Music", amount: 10.99, use: "Daily, both commutes", keep: true },
  { name: "CloudKeep 200 GB", amount: 9.99, use: "Family photos backup", keep: true },
  { name: "Morning Paper", amount: 12.00, use: "Sofia reads it daily", keep: true },
  { name: "FitLoop", amount: 7.99, use: "Not opened since September", keep: false },
  { name: "AstroKids", amount: 6.99, use: "Astrid's star app, weekly", keep: true },
  { name: "GreenCrate meal kit", amount: 32.55, use: "Skipped 3 of the last 4 weeks", keep: false },
];

export const GOALS = [
  { name: "Emergency fund", saved: 9400, target: 12000, note: "Six months of essentials" },
  { name: "Summer cabin trip", saved: 2150, target: 3000, note: "A week on the coast, July" },
  { name: "Astrid's bike", saved: 180, target: 320, note: "Birthday in March" },
  { name: "New water heater", saved: 640, target: 1400, note: "Current one is 14 years old" },
  { name: "Christmas fund", saved: 890, target: 1200, note: "Gifts + the big dinner" },
];

export const HISTORY = [
  { month: "Jun", income: 7450, spent: 6980 },
  { month: "Jul", income: 7520, spent: 7120 },
  { month: "Aug", income: 7890, spent: 7340 },
  { month: "Sep", income: 7610, spent: 7050 },
  { month: "Oct", income: 7740, spent: 7210 },
  { month: "Nov", income: 7860, spent: 7701 },
];

export const NET_WORTH = {
  assets: [
    { name: "House — Harbor Lane", amount: 385000 },
    { name: "Savings & cash", amount: 15400 },
    { name: "Car — 2021 Harbor Wagon", amount: 14200 },
  ],
  debts: [
    { name: "Mortgage balance", amount: 302000 },
    { name: "Car loan balance", amount: 8400 },
    { name: "Credit card", amount: 1850 },
  ],
  trend: [94800, 96900, 98400, 99750, 101100, 102350],
};

export const DEBTS = [
  { name: "Credit card — Harbor Bank", balance: 1850, apr: 21.9, min: 45 },
  { name: "Car loan — Harbor Auto", balance: 8400, apr: 6.9, min: 410 },
];

export const PAYDAYS = [
  { label: "Erik's payday", date: "Dec 5", amount: 2700, daysAway: 6 },
  { label: "Sofia's invoices due", date: "Dec 15", amount: 1980, daysAway: 16 },
  { label: "Erik's payday", date: "Dec 20", amount: 2700, daysAway: 21 },
];
