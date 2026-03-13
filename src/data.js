function productImage(label, colorA, colorB) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180">
      <defs>
        <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stop-color="${colorA}" />
          <stop offset="100%" stop-color="${colorB}" />
        </linearGradient>
      </defs>
      <rect width="240" height="180" rx="24" fill="url(#g)" />
      <circle cx="180" cy="44" r="28" fill="rgba(255,255,255,0.12)" />
      <text x="24" y="92" fill="white" font-family="Arial, sans-serif" font-size="24" font-weight="700">${label}</text>
      <text x="24" y="122" fill="rgba(255,255,255,0.75)" font-family="Arial, sans-serif" font-size="12">CommerceIQ product</text>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function editorialImage(label, colorA, colorB) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
      <defs>
        <linearGradient id="bg" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stop-color="${colorA}" />
          <stop offset="100%" stop-color="${colorB}" />
        </linearGradient>
      </defs>
      <rect width="1280" height="720" rx="48" fill="url(#bg)" />
      <circle cx="1060" cy="160" r="120" fill="rgba(255,255,255,0.1)" />
      <circle cx="1140" cy="540" r="72" fill="rgba(255,255,255,0.08)" />
      <text x="88" y="320" fill="white" font-family="Arial, sans-serif" font-size="76" font-weight="700">${label}</text>
      <text x="88" y="392" fill="rgba(255,255,255,0.82)" font-family="Arial, sans-serif" font-size="28">CommerceIQ editorial asset</text>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function userAvatar(name, colorA, colorB) {
  const initials = String(name ?? "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
      <defs>
        <linearGradient id="avatar" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stop-color="${colorA}" />
          <stop offset="100%" stop-color="${colorB}" />
        </linearGradient>
      </defs>
      <rect width="128" height="128" rx="36" fill="url(#avatar)" />
      <circle cx="96" cy="30" r="20" fill="rgba(255,255,255,0.14)" />
      <text x="64" y="75" text-anchor="middle" fill="white" font-family="Arial, sans-serif" font-size="42" font-weight="700">${initials}</text>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export const summaryCards = [
  { label: "Total Sales", value: 128400, format: "currencyCompact", delta: "+12.8%", tone: "violet" },
  { label: "Orders Today", value: "284", delta: "+6.2%", tone: "cyan" },
  { label: "New Customers", value: "96", delta: "+18.4%", tone: "emerald" },
  { label: "Refund Rate", value: "1.8%", delta: "-0.4%", tone: "amber" },
];

export const revenueSeries = [
  { name: "Jan", revenue: 18000, orders: 380 },
  { name: "Feb", revenue: 21000, orders: 420 },
  { name: "Mar", revenue: 19500, orders: 405 },
  { name: "Apr", revenue: 24800, orders: 490 },
  { name: "May", revenue: 28100, orders: 530 },
  { name: "Jun", revenue: 26500, orders: 510 },
  { name: "Jul", revenue: 31200, orders: 590 },
  { name: "Aug", revenue: 33800, orders: 640 },
  { name: "Sep", revenue: 30100, orders: 602 },
  { name: "Oct", revenue: 35400, orders: 688 },
  { name: "Nov", revenue: 38600, orders: 724 },
  { name: "Dec", revenue: 42700, orders: 790 },
];

export const categorySeries = [
  { name: "Fashion", value: 38 },
  { name: "Electronics", value: 27 },
  { name: "Home", value: 18 },
  { name: "Beauty", value: 11 },
  { name: "Sports", value: 6 },
];

export const topProducts = [
  { id: "PRD-1001", name: "Aether Wireless Headphones", category: "Electronics", stock: 84, sales: 1280, notes: "Best seller in Q1", image: productImage("Aether", "#8b5cf6", "#22d3ee") },
  { id: "PRD-1002", name: "Nova Running Shoes", category: "Sports", stock: 43, sales: 940, notes: "Low stock warning", image: productImage("Nova", "#0f766e", "#22c55e") },
  { id: "PRD-1003", name: "Luna Smart Lamp", category: "Home", stock: 122, sales: 785, notes: "Bundle-ready item", image: productImage("Luna", "#ec4899", "#8b5cf6") },
  { id: "PRD-1004", name: "Velour Hoodie", category: "Fashion", stock: 57, sales: 730, notes: "High return attention", image: productImage("Velour", "#f97316", "#ef4444") },
];

export const products = [
  { id: "PRD-1001", name: "Aether Wireless Headphones", price: 189, category: "Electronics", stock: 84, status: "Active", notes: "Best seller in Q1", image: productImage("Aether", "#8b5cf6", "#22d3ee") },
  { id: "PRD-1002", name: "Nova Running Shoes", price: 124, category: "Sports", stock: 43, status: "Active", notes: "Restock next Monday", image: productImage("Nova", "#0f766e", "#22c55e") },
  { id: "PRD-1003", name: "Luna Smart Lamp", price: 96, category: "Home", stock: 122, status: "Draft", notes: "New bundle launch", image: productImage("Luna", "#ec4899", "#8b5cf6") },
  { id: "PRD-1004", name: "Velour Hoodie", price: 72, category: "Fashion", stock: 57, status: "Active", notes: "High return watchlist", image: productImage("Velour", "#f97316", "#ef4444") },
  { id: "PRD-1005", name: "Solstice Serum", price: 48, category: "Beauty", stock: 18, status: "Active", notes: "Campaign item", image: productImage("Solstice", "#f59e0b", "#fb7185") },
  { id: "PRD-1006", name: "Atlas Travel Pack", price: 134, category: "Accessories", stock: 31, status: "Archived", notes: "Seasonal product", image: productImage("Atlas", "#0f172a", "#475569") },
  { id: "PRD-1007", name: "Orion Desk Stand", price: 58, category: "Office", stock: 76, status: "Active", notes: "Strong B2B demand", image: productImage("Orion", "#2563eb", "#0ea5e9") },
  { id: "PRD-1008", name: "Pulse Fitness Band", price: 112, category: "Electronics", stock: 27, status: "Draft", notes: "Awaiting supplier update", image: productImage("Pulse", "#16a34a", "#06b6d4") },
];

export const orders = [
  { id: "ORD-3021", customer: "Sophia Bennett", total: "$218.00", items: 3, date: "2026-03-10", status: "Pending", notes: "Gift wrap requested" },
  { id: "ORD-3020", customer: "Liam Carter", total: "$84.00", items: 1, date: "2026-03-10", status: "Shipped", notes: "Priority shipping" },
  { id: "ORD-3019", customer: "Noah Walker", total: "$512.00", items: 5, date: "2026-03-09", status: "Delivered", notes: "Corporate purchase" },
  { id: "ORD-3018", customer: "Emma Cooper", total: "$146.00", items: 2, date: "2026-03-09", status: "Pending", notes: "Address review" },
  { id: "ORD-3017", customer: "Ava Jenkins", total: "$320.00", items: 4, date: "2026-03-08", status: "Shipped", notes: "Split shipment" },
  { id: "ORD-3016", customer: "Mason Reed", total: "$61.00", items: 1, date: "2026-03-08", status: "Delivered", notes: "Delivered to front desk" },
  { id: "ORD-3015", customer: "Isabella James", total: "$274.00", items: 3, date: "2026-03-07", status: "Delivered", notes: "Repeat VIP customer" },
  { id: "ORD-3014", customer: "Ethan Murphy", total: "$410.00", items: 4, date: "2026-03-07", status: "Pending", notes: "Fraud review passed" },
  { id: "ORD-3013", customer: "Charlotte Brooks", total: "$158.00", items: 2, date: "2026-03-06", status: "Shipped", notes: "Warehouse B" },
  { id: "ORD-3012", customer: "James Peterson", total: "$96.00", items: 1, date: "2026-03-06", status: "Delivered", notes: "Eco packaging" },
];

export const customers = [
  { id: "CUS-101", name: "Sophia Bennett", email: "sophia.bennett@email.com", totalOrders: 14, totalSpent: "$2,480", segment: "VIP", notes: "Responds well to flash sales" },
  { id: "CUS-102", name: "Liam Carter", email: "liam.carter@email.com", totalOrders: 7, totalSpent: "$914", segment: "Returning", notes: "Prefers express shipping" },
  { id: "CUS-103", name: "Emma Cooper", email: "emma.cooper@email.com", totalOrders: 4, totalSpent: "$436", segment: "New", notes: "Joined this month" },
  { id: "CUS-104", name: "Noah Walker", email: "noah.walker@email.com", totalOrders: 10, totalSpent: "$1,940", segment: "VIP", notes: "B2B inquiries" },
  { id: "CUS-105", name: "Ava Jenkins", email: "ava.jenkins@email.com", totalOrders: 6, totalSpent: "$728", segment: "Returning", notes: "Loyalty coupon used" },
  { id: "CUS-106", name: "Mason Reed", email: "mason.reed@email.com", totalOrders: 2, totalSpent: "$149", segment: "New", notes: "First order on mobile" },
];

export const growthSeries = [
  { name: "Week 1", current: 180, previous: 140 },
  { name: "Week 2", current: 224, previous: 160 },
  { name: "Week 3", current: 260, previous: 196 },
  { name: "Week 4", current: 318, previous: 230 },
];

export const inventory = [
  { id: "INV-201", sku: "ATH-HEAD-01", warehouse: "Warehouse A", available: 84, reserved: 16, status: "Healthy", notes: "Top seller stock secured" },
  { id: "INV-202", sku: "NOVA-RUN-02", warehouse: "Warehouse B", available: 43, reserved: 10, status: "Low", notes: "Restock due in 3 days" },
  { id: "INV-203", sku: "LUNA-LAMP-03", warehouse: "Warehouse A", available: 122, reserved: 8, status: "Healthy", notes: "Bundle allocation open" },
  { id: "INV-204", sku: "VELO-HOOD-04", warehouse: "Warehouse C", available: 12, reserved: 6, status: "Critical", notes: "Urgent replenishment" },
  { id: "INV-205", sku: "PULSE-BAND-05", warehouse: "Warehouse B", available: 27, reserved: 5, status: "Low", notes: "Awaiting supplier confirmation" },
];

export const discounts = [
  { id: "DSC-101", code: "SPRING15", type: "Percentage", value: "15%", usage: 184, expires: "2026-04-15", status: "Active", notes: "Homepage hero campaign" },
  { id: "DSC-102", code: "VIP50", type: "Fixed", value: "$50", usage: 38, expires: "2026-05-01", status: "Active", notes: "VIP retention offer" },
  { id: "DSC-103", code: "FREESHIP", type: "Shipping", value: "Free", usage: 410, expires: "2026-03-30", status: "Active", notes: "Cart recovery flow" },
  { id: "DSC-104", code: "ARCHIVE20", type: "Percentage", value: "20%", usage: 64, expires: "2026-03-20", status: "Scheduled", notes: "Archived stock clearance" },
];

export const reviews = [
  { id: "REV-501", customer: "Sophia Bennett", product: "Aether Wireless Headphones", rating: 5, status: "Published", notes: "Strong social proof for ads" },
  { id: "REV-502", customer: "Emma Cooper", product: "Velour Hoodie", rating: 3, status: "Flagged", notes: "Sizing complaint needs reply" },
  { id: "REV-503", customer: "Liam Carter", product: "Nova Running Shoes", rating: 4, status: "Published", notes: "Positive fit and comfort note" },
  { id: "REV-504", customer: "Noah Walker", product: "Pulse Fitness Band", rating: 2, status: "Pending", notes: "Battery concern awaiting moderation" },
];

export const categories = [
  { id: "CAT-301", name: "Electronics", products: 24, featured: "Aether Wireless Headphones", status: "Active", notes: "Highest AOV category" },
  { id: "CAT-302", name: "Fashion", products: 18, featured: "Velour Hoodie", status: "Active", notes: "Needs size guide refresh" },
  { id: "CAT-303", name: "Home", products: 12, featured: "Luna Smart Lamp", status: "Active", notes: "Strong bundle potential" },
  { id: "CAT-304", name: "Beauty", products: 9, featured: "Solstice Serum", status: "Draft", notes: "Spring campaign draft" },
];

export const refunds = [
  { id: "RFD-401", orderId: "ORD-3018", customer: "Emma Cooper", amount: "$72.00", reason: "Sizing issue", status: "Pending", notes: "Awaiting return scan" },
  { id: "RFD-402", orderId: "ORD-3011", customer: "Daniel King", amount: "$48.00", reason: "Damaged packaging", status: "Approved", notes: "Refund to original method" },
  { id: "RFD-403", orderId: "ORD-3008", customer: "Grace Hill", amount: "$112.00", reason: "Battery issue", status: "Investigating", notes: "Supplier review open" },
  { id: "RFD-404", orderId: "ORD-3005", customer: "Mia Scott", amount: "$34.00", reason: "Wrong color", status: "Resolved", notes: "Replacement already shipped" },
];

export const customerDeposits = [
  {
    id: "DEP-501",
    customer: "Sophia Bennett",
    purpose: "Wallet top-up for flash sale",
    gateway: "PayPal",
    balance: 300,
    available: 180,
    status: "Active",
    lastActivity: "2026-03-11",
    notes: "Partial balance used against two open carts and one pre-order.",
  },
  {
    id: "DEP-502",
    customer: "Noah Walker",
    purpose: "Corporate prepayment",
    gateway: "Bank",
    balance: 1200,
    available: 1200,
    status: "Held",
    lastActivity: "2026-03-10",
    notes: "Funds reserved for a March office accessories batch order.",
  },
  {
    id: "DEP-503",
    customer: "Ava Jenkins",
    purpose: "Store credit after exchange",
    gateway: "Card",
    balance: 96,
    available: 62,
    status: "Active",
    lastActivity: "2026-03-09",
    notes: "Customer used part of the deposit on a replacement shipment.",
  },
  {
    id: "DEP-504",
    customer: "Liam Carter",
    purpose: "Manual reserve for backorder",
    gateway: "Stripe",
    balance: 140,
    available: 140,
    status: "Pending",
    lastActivity: "2026-03-08",
    notes: "Awaiting item restock confirmation before order conversion.",
  },
  {
    id: "DEP-505",
    customer: "Emma Cooper",
    purpose: "Deposit before size exchange",
    gateway: "Apple Pay",
    balance: 88,
    available: 0,
    status: "Refunded",
    lastActivity: "2026-03-07",
    notes: "Unused deposit returned after exchange request was canceled.",
  },
  {
    id: "DEP-506",
    customer: "Mason Reed",
    purpose: "Crypto prepaid balance",
    gateway: "Crypto",
    balance: 220,
    available: 220,
    status: "Active",
    lastActivity: "2026-03-06",
    notes: "USDT wallet balance kept for repeat gadget purchases.",
  },
];

export const settings = [
  { id: "SET-1", key: "Store Name", value: "CommerceIQ", group: "General", notes: "Used in invoices and emails" },
  { id: "SET-2", key: "Support Email", value: "support@commerceiq.dev", group: "General", notes: "Public contact inbox" },
  { id: "SET-3", key: "Default Currency", value: "USD", group: "Payments", notes: "Shown across storefront and reports" },
  { id: "SET-4", key: "Low Stock Threshold", value: "20", group: "Operations", notes: "Triggers stock alert notifications" },
];

export const accountingEntries = [
  {
    id: "ACC-901",
    date: "2026-03-11",
    account: "Operating Cash",
    reference: "Daily settlement",
    entryType: "Deposit",
    method: "Bank",
    debit: 8420,
    credit: 0,
    status: "Posted",
    notes: "Marketplace settlement received and posted to operating cash.",
  },
  {
    id: "ACC-902",
    date: "2026-03-11",
    account: "Refund Expense",
    reference: "RFD-401",
    entryType: "Refund",
    method: "Card",
    debit: 72,
    credit: 0,
    status: "Pending",
    notes: "Customer refund queued pending final return scan confirmation.",
  },
  {
    id: "ACC-903",
    date: "2026-03-10",
    account: "Advertising Expense",
    reference: "CMP-703",
    entryType: "Withdrawal",
    method: "Bank",
    debit: 0,
    credit: 3200,
    status: "Reconciled",
    notes: "Paid media budget released for free shipping recovery campaign.",
  },
  {
    id: "ACC-904",
    date: "2026-03-09",
    account: "Accounts Receivable",
    reference: "Manual adjustment",
    entryType: "Adjustment",
    method: "Journal",
    debit: 410,
    credit: 410,
    status: "Posted",
    notes: "Month-end receivable reclassification aligned with accrual policy.",
  },
  {
    id: "ACC-905",
    date: "2026-03-09",
    account: "PayPal Clearing",
    reference: "PP-SETTLEMENT-1182",
    entryType: "Deposit",
    method: "PayPal",
    debit: 1260,
    credit: 0,
    status: "Reconciled",
    notes: "PayPal payout settled net of fees to treasury account.",
  },
  {
    id: "ACC-906",
    date: "2026-03-09",
    account: "Crypto Treasury",
    reference: "BTC-ORDER-332",
    entryType: "Deposit",
    method: "Crypto",
    debit: 940,
    credit: 0,
    status: "Posted",
    notes: "USDT receipt converted and recognized in treasury ledger.",
  },
  {
    id: "ACC-907",
    date: "2026-03-08",
    account: "Stripe Clearing",
    reference: "STRIPE-FEE-820",
    entryType: "Expense",
    method: "Stripe",
    debit: 0,
    credit: 184,
    status: "Reconciled",
    notes: "Gateway processing fees posted against Stripe settlement.",
  },
  {
    id: "ACC-908",
    date: "2026-03-08",
    account: "Cash on Hand",
    reference: "PETTY-CASH-14",
    entryType: "Withdrawal",
    method: "Cash",
    debit: 0,
    credit: 220,
    status: "Posted",
    notes: "Office courier and document handling petty cash disbursement.",
  },
  {
    id: "ACC-909",
    date: "2026-03-07",
    account: "Apple Pay Clearing",
    reference: "APL-SETTLEMENT-42",
    entryType: "Deposit",
    method: "Apple Pay",
    debit: 1685,
    credit: 0,
    status: "Posted",
    notes: "Apple Pay batch recognized pending bank settlement window.",
  },
  {
    id: "ACC-910",
    date: "2026-03-07",
    account: "Refund Expense",
    reference: "PAYPAL-RFD-211",
    entryType: "Refund",
    method: "PayPal",
    debit: 96,
    credit: 0,
    status: "Pending",
    notes: "Refund submitted through PayPal and awaiting customer receipt confirmation.",
  },
  {
    id: "ACC-911",
    date: "2026-03-06",
    account: "Shop Pay Clearing",
    reference: "SHOPPAY-771",
    entryType: "Deposit",
    method: "Shop Pay",
    debit: 2140,
    credit: 0,
    status: "Reconciled",
    notes: "Accelerated checkout collections matched against settlement report.",
  },
  {
    id: "ACC-912",
    date: "2026-03-06",
    account: "Bank Charges",
    reference: "WIRE-FEE-18",
    entryType: "Expense",
    method: "Bank",
    debit: 0,
    credit: 45,
    status: "Posted",
    notes: "International supplier wire transfer fee recorded.",
  },
];

export const contentEntries = [
  {
    id: "CNT-201",
    title: "Spring Capsule Launch Journal",
    slug: "spring-capsule-launch-journal",
    author: "Aria Content",
    category: "Campaign Journal",
    classification: "Seasonal",
    status: "Published",
    channel: "Blog",
    publishDate: "2026-03-09",
    seoScore: 91,
    readTime: "6 min",
    keywords: "spring capsule, campaign journal, apparel launch",
    metaTitle: "Spring Capsule Launch Journal | CommerceIQ",
    metaDescription: "A behind-the-scenes editorial journal covering the spring capsule launch and merchandising direction.",
    excerpt: "Editorial recap of the new seasonal drop, merchandising cues, and product storytelling direction.",
    body:
      "<h2>Campaign context</h2><p>The spring capsule launch combines lightweight layering, high-intent accessories, and a more editorial storefront story. The goal is to connect product discovery with seasonal mood rather than only price-led promotion.</p><h2>Visual direction</h2><p>Use warm highlights, close crop product imagery, and short paragraphs that move quickly from inspiration into product benefit.</p><ul><li>Lead with the top three silhouettes.</li><li>Keep hero copy compact.</li><li>Link directly into featured bundles.</li></ul>",
    heroImage: editorialImage("Spring Journal", "#7c3aed", "#06b6d4"),
    imageAdjustments: { brightness: 104, contrast: 108, saturation: 112, scale: 100, rotation: 0 },
    altText: "Editorial collage for the spring capsule launch journal",
    notes: "Primary seasonal journal used for homepage SEO support and email traffic landing.",
  },
  {
    id: "CNT-202",
    title: "How To Choose Wireless Headphones For Daily Work",
    slug: "choose-wireless-headphones-for-daily-work",
    author: "Aria Content",
    category: "Buying Guide",
    classification: "Evergreen",
    status: "Draft",
    channel: "Blog",
    publishDate: "2026-03-14",
    seoScore: 84,
    readTime: "8 min",
    keywords: "wireless headphones buying guide, work headphones, audio guide",
    metaTitle: "How To Choose Wireless Headphones For Daily Work",
    metaDescription: "An evergreen buying guide that compares comfort, battery life, mic clarity, and price for workday headphone shoppers.",
    excerpt: "Evergreen SEO guide designed to capture upper-funnel search traffic around workday audio gear.",
    body:
      "<h2>Start with comfort</h2><p>Daily-use headphones live or die by fit. Long battery life matters, but pressure points and heat build-up are what create returns.</p><h2>Then compare microphones</h2><p>Shoppers researching work headphones often care about call quality as much as music performance.</p>",
    heroImage: editorialImage("Headphone Guide", "#0f766e", "#22c55e"),
    imageAdjustments: { brightness: 100, contrast: 102, saturation: 100, scale: 100, rotation: 0 },
    altText: "Wireless headphones buying guide hero image",
    notes: "Add comparison table and internal links to headphones and accessories.",
  },
  {
    id: "CNT-203",
    title: "Gift Edit: Under $100",
    slug: "gift-edit-under-100",
    author: "Nima SEO",
    category: "Collection Landing",
    classification: "Commercial",
    status: "Scheduled",
    channel: "Landing page",
    publishDate: "2026-03-18",
    seoScore: 88,
    readTime: "4 min",
    keywords: "gifts under 100, affordable gift edit, ecommerce gift guide",
    metaTitle: "Gift Edit Under $100 | CommerceIQ",
    metaDescription: "Shop an editorially curated gift guide under $100 with practical picks across tech, home, and lifestyle.",
    excerpt: "Commercial landing page built for gift-intent traffic with product grouping and category links.",
    body:
      "<h2>Intent</h2><p>This landing page should rank for affordable gift-related search terms while still feeling like an editorial gift edit.</p><p>Break the page into recipient-based blocks and keep CTAs tight.</p>",
    heroImage: editorialImage("Gift Edit", "#f97316", "#ef4444"),
    imageAdjustments: { brightness: 110, contrast: 106, saturation: 108, scale: 104, rotation: 0 },
    altText: "Gift edit landing page visual under 100 dollars",
    notes: "Pair with SPRING15 banner only if margin threshold stays above target.",
  },
  {
    id: "CNT-204",
    title: "Desk Setup Journal: Calm Workspaces",
    slug: "desk-setup-journal-calm-workspaces",
    author: "Nima SEO",
    category: "Journal",
    classification: "Lifestyle",
    status: "Published",
    channel: "Blog",
    publishDate: "2026-03-02",
    seoScore: 86,
    readTime: "5 min",
    keywords: "desk setup journal, calm workspace ideas, home office accessories",
    metaTitle: "Desk Setup Journal: Calm Workspaces",
    metaDescription: "A lifestyle editorial about creating calmer workspaces with practical accessories and lighting choices.",
    excerpt: "Lifestyle journal page used to connect home office products with inspiration-led search traffic.",
    body:
      "<h2>Editorial angle</h2><p>This page should feel soft, visual, and product-adjacent rather than transactional from the first paragraph.</p><p>Use image-led sections and link naturally into desk accessories and lighting.</p>",
    heroImage: editorialImage("Desk Journal", "#1d4ed8", "#38bdf8"),
    imageAdjustments: { brightness: 98, contrast: 104, saturation: 96, scale: 100, rotation: 0 },
    altText: "Calm workspace editorial hero image",
    notes: "Strong internal link bridge into Office and Home categories.",
  },
];

export const transfers = [
  { id: "TRF-601", sku: "VELO-HOOD-04", from: "Warehouse A", to: "Warehouse C", quantity: 20, eta: "2026-03-12", status: "In transit", notes: "Urgent replenishment transfer" },
  { id: "TRF-602", sku: "PULSE-BAND-05", from: "Warehouse B", to: "Warehouse A", quantity: 12, eta: "2026-03-13", status: "Requested", notes: "Influencer campaign allocation" },
  { id: "TRF-603", sku: "LUNA-LAMP-03", from: "Warehouse A", to: "Warehouse B", quantity: 8, eta: "2026-03-14", status: "Completed", notes: "Bundle balancing" },
];

export const campaigns = [
  { id: "CMP-701", name: "Spring Push", channel: "Email", budget: "$4,500", conversion: "6.2%", status: "Active", notes: "Centered on SPRING15" },
  { id: "CMP-702", name: "VIP Retention", channel: "SMS", budget: "$1,800", conversion: "8.4%", status: "Draft", notes: "Targets repeat customers" },
  { id: "CMP-703", name: "Free Ship Recovery", channel: "Ads", budget: "$3,200", conversion: "4.9%", status: "Active", notes: "Re-engages abandoned carts" },
];

export const claims = [
  { id: "CLM-801", refundId: "RFD-403", customer: "Grace Hill", evidence: "Battery issue video", priority: "High", status: "Open", notes: "Supplier escalation pending" },
  { id: "CLM-802", refundId: "RFD-401", customer: "Emma Cooper", evidence: "Fit photos", priority: "Medium", status: "Review", notes: "Need warehouse inspection" },
  { id: "CLM-803", refundId: "RFD-404", customer: "Mia Scott", evidence: "Color mismatch images", priority: "Low", status: "Closed", notes: "Resolved with replacement" },
];

export const initialNotifications = [
  { id: "NTF-1", title: "Inventory alert", message: "Velour Hoodie stock dropped below threshold.", tone: "warning", read: false, createdAt: "2026-03-11T08:30:00.000Z" },
  { id: "NTF-2", title: "Refund approved", message: "Refund RFD-402 was approved and queued for payout.", tone: "info", read: false, createdAt: "2026-03-11T07:20:00.000Z" },
  { id: "NTF-3", title: "Campaign performing", message: "SPRING15 usage is up 14% against yesterday.", tone: "success", read: true, createdAt: "2026-03-10T20:10:00.000Z" },
];

export const authUsers = [
  { id: "USR-1", name: "Saba Admin", email: "admin@commerceiq.dev", password: "admin123", image: userAvatar("Saba Admin", "#f43f5e", "#fb7185"), role: "admin", accessLevel: "main", status: "Active", title: "Store director", notes: "Primary governance seat with authority to create admin accounts and manage access levels." },
  { id: "USR-2", name: "Mina Ops", email: "ops@commerceiq.dev", password: "ops123", image: userAvatar("Mina Ops", "#0f766e", "#22c55e"), role: "manager", accessLevel: "elevated", status: "Active", title: "Operations manager", notes: "Oversees orders, inventory, categories, and promotion execution." },
  { id: "USR-3", name: "Reza Support", email: "support@commerceiq.dev", password: "support123", image: userAvatar("Reza Support", "#0284c7", "#22d3ee"), role: "support", accessLevel: "standard", status: "Active", title: "Customer support lead", notes: "Handles refunds, claims, review moderation, and customer case follow-up." },
  { id: "USR-4", name: "Niloofar Ledger", email: "accounting@commerceiq.dev", password: "account123", image: userAvatar("Niloofar Ledger", "#f59e0b", "#fb923c"), role: "accountant", accessLevel: "standard", status: "Active", title: "Senior accountant", notes: "Owns ledger accuracy, deposit controls, and refund reconciliation exports." },
  { id: "USR-5", name: "Aria Content", email: "content@commerceiq.dev", password: "content123", image: userAvatar("Aria Content", "#8b5cf6", "#ec4899"), role: "content", accessLevel: "standard", status: "Active", title: "SEO and content editor", notes: "Controls journals, media planning, metadata, and pre-publish reviews." },
  { id: "USR-6", name: "Sara Seller", email: "seller@commerceiq.dev", password: "seller123", image: userAvatar("Sara Seller", "#2563eb", "#0ea5e9"), role: "seller", accessLevel: "standard", status: "Active", title: "Marketplace seller lead", notes: "Manages catalog details, promotional pricing, and daily order flow." },
];

export const mockSeeds = {
  products,
  orders,
  customers,
  inventory,
  transfers,
  discounts,
  campaigns,
  reviews,
  categories,
  refunds,
  customerDeposits,
  claims,
  settings,
  accounting: accountingEntries,
  contentEntries,
  users: authUsers,
  notifications: initialNotifications,
};
