function Footer() {
  return (
    <footer className="bg-white border-t mt-auto">
      <div className="container mx-auto px-4 py-6 max-w-6xl text-center text-sm text-gray-500 space-y-1">
        <p className="font-bold text-gray-700">שוברים את השוק 📈 משחק השקעות לילדים</p>
        <p>הכסף במשחק וירטואלי. המחירים מבוססים על מחירי מניות אמיתיים, אבל זו לא המלצה להשקעה.</p>
        <p>© {new Date().getFullYear()}</p>
      </div>
    </footer>
  );
}

export default Footer;
