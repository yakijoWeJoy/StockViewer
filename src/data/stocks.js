// A hand-picked list of companies a 12-year-old already knows.
// risk: 1 = calm, 2 = moves a bit, 3 = stormy (big jumps up and down).
// These are rough, simplified labels for learning, not investment advice.

export const CATEGORIES = [
  { id: 'all', label: 'הכל', emoji: '✨' },
  { id: 'tech', label: 'טכנולוגיה', emoji: '💻' },
  { id: 'games', label: 'משחקים ובידור', emoji: '🎮' },
  { id: 'food', label: 'אוכל ושתייה', emoji: '🍔' },
  { id: 'shopping', label: 'קניות ואופנה', emoji: '👟' },
  { id: 'cars', label: 'רכב ותחבורה', emoji: '🚗' },
  { id: 'israel', label: 'חברות ישראליות', emoji: '🇮🇱' },
  { id: 'basket', label: 'סל של הרבה חברות', emoji: '🧺' }
];

export const RISK_LEVELS = {
  1: { label: 'רגועה', emoji: '🐢', className: 'bg-green-100 text-green-800', tip: 'המחיר זז בדרך כלל לאט' },
  2: { label: 'קצת קופצת', emoji: '🐇', className: 'bg-yellow-100 text-yellow-800', tip: 'יש ימים עם עליות וירידות' },
  3: { label: 'סוערת', emoji: '🎢', className: 'bg-red-100 text-red-800', tip: 'המחיר יכול לקפוץ או לצנוח מהר' }
};

export const FEATURED_STOCKS = [
  { symbol: 'AAPL', name: 'Apple', nameHe: 'אפל', emoji: '🍎', category: 'tech', risk: 2,
    about: 'עושים את האייפון, האייפד והמחשבים מק.' },
  { symbol: 'MSFT', name: 'Microsoft', nameHe: 'מייקרוסופט', emoji: '🪟', category: 'tech', risk: 1,
    about: 'Windows, אקסל ו-Xbox. גם הבעלים של מיינקראפט.' },
  { symbol: 'GOOGL', name: 'Alphabet (Google)', nameHe: 'גוגל', emoji: '🔎', category: 'tech', risk: 2,
    about: 'מנוע החיפוש, יוטיוב ואנדרואיד.' },
  { symbol: 'NVDA', name: 'NVIDIA', nameHe: 'אנבידיה', emoji: '🎛️', category: 'tech', risk: 3,
    about: 'מייצרים כרטיסי מסך ושבבים שמריצים בינה מלאכותית.' },
  { symbol: 'META', name: 'Meta Platforms', nameHe: 'מטא', emoji: '📱', category: 'tech', risk: 3,
    about: 'אינסטגרם, וואטסאפ ופייסבוק.' },
  { symbol: 'AMZN', name: 'Amazon', nameHe: 'אמזון', emoji: '📦', category: 'shopping', risk: 2,
    about: 'החנות הכי גדולה באינטרנט, וגם שירותי ענן.' },
  { symbol: 'NKE', name: 'Nike', nameHe: 'נייקי', emoji: '👟', category: 'shopping', risk: 2,
    about: 'נעלי ספורט ובגדי ספורט.' },
  { symbol: 'MAT', name: 'Mattel', nameHe: 'מאטל', emoji: '🧸', category: 'shopping', risk: 3,
    about: 'ברבי, הוט ווילס ואונו.' },
  { symbol: 'RBLX', name: 'Roblox', nameHe: 'רובלוקס', emoji: '🧱', category: 'games', risk: 3,
    about: 'הפלטפורמה שבה שחקנים בונים משחקים לשחקנים אחרים.' },
  { symbol: 'EA', name: 'Electronic Arts', nameHe: 'EA', emoji: '⚽', category: 'games', risk: 2,
    about: 'משחקי כדורגל FC, The Sims ועוד.' },
  { symbol: 'DIS', name: 'Walt Disney', nameHe: 'דיסני', emoji: '🏰', category: 'games', risk: 2,
    about: 'סרטים, פיקסאר, מארוול, מלחמת הכוכבים ופארקים.' },
  { symbol: 'NFLX', name: 'Netflix', nameHe: 'נטפליקס', emoji: '🎬', category: 'games', risk: 3,
    about: 'סדרות וסרטים בסטרימינג.' },
  { symbol: 'SPOT', name: 'Spotify', nameHe: 'ספוטיפיי', emoji: '🎧', category: 'games', risk: 3,
    about: 'מוזיקה ופודקאסטים בסטרימינג.' },
  { symbol: 'KO', name: 'Coca-Cola', nameHe: 'קוקה קולה', emoji: '🥤', category: 'food', risk: 1,
    about: 'משקאות קלים בכל העולם. חברה ותיקה שמחלקת דיבידנד.' },
  { symbol: 'MCD', name: "McDonald's", nameHe: 'מקדונלד׳ס', emoji: '🍟', category: 'food', risk: 1,
    about: 'רשת ההמבורגרים הכי מוכרת בעולם.' },
  { symbol: 'SBUX', name: 'Starbucks', nameHe: 'סטארבקס', emoji: '☕', category: 'food', risk: 2,
    about: 'בתי קפה בכל העולם.' },
  { symbol: 'TSLA', name: 'Tesla', nameHe: 'טסלה', emoji: '⚡', category: 'cars', risk: 3,
    about: 'מכוניות חשמליות וסוללות.' },
  { symbol: 'UBER', name: 'Uber', nameHe: 'אובר', emoji: '🚕', category: 'cars', risk: 3,
    about: 'אפליקציה להזמנת נסיעות ומשלוחי אוכל.' },
  { symbol: 'MBLY', name: 'Mobileye', nameHe: 'מובילאיי', emoji: '👁️', category: 'israel', risk: 3,
    about: 'חברה ישראלית שמפתחת מערכות לרכב שנוסע לבד.' },
  { symbol: 'WIX', name: 'Wix.com', nameHe: 'וויקס', emoji: '🌐', category: 'israel', risk: 3,
    about: 'חברה ישראלית שעוזרת לכל אחד לבנות אתר.' },
  { symbol: 'MNDY', name: 'monday.com', nameHe: 'מאנדיי', emoji: '🗓️', category: 'israel', risk: 3,
    about: 'חברה ישראלית שעושה תוכנה לניהול עבודה בצוות.' },
  { symbol: 'CHKP', name: 'Check Point', nameHe: 'צ׳ק פוינט', emoji: '🛡️', category: 'israel', risk: 1,
    about: 'חברה ישראלית ותיקה שמגינה על מחשבים מהאקרים.' },
  { symbol: 'TEVA', name: 'Teva', nameHe: 'טבע', emoji: '💊', category: 'israel', risk: 2,
    about: 'חברת תרופות ישראלית גדולה.' },
  { symbol: 'SPY', name: 'S&P 500 ETF', nameHe: 'סל 500 החברות הגדולות', emoji: '🧺', category: 'basket', risk: 1,
    about: 'קונים מניה אחת ומקבלים חתיכה קטנה מ-500 החברות הגדולות בארה״ב.' },
  { symbol: 'QQQ', name: 'Nasdaq 100 ETF', nameHe: 'סל 100 חברות הטכנולוגיה', emoji: '🚀', category: 'basket', risk: 2,
    about: 'סל של 100 חברות גדולות בנאסד״ק, בעיקר טכנולוגיה.' }
];

export const findFeatured = (symbol) => FEATURED_STOCKS.find(s => s.symbol === symbol);
