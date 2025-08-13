export default function Header() {
  return (
    <header className="glass-effect rounded-3xl p-8 mb-8 text-center" data-testid="header-main">
      <div className="flex items-center justify-center mb-4">
        <div className="text-6xl text-sacred-gold mr-4">🕉️</div>
        <div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">
            84 Ghats of Varanasi
          </h1>
          <p className="text-blue-100 text-lg font-noto">
            Sacred Audio Journey | भारत की आध्यात्मिक राजधानी
          </p>
        </div>
      </div>
      <div className="text-yellow-200 text-sm">
        Department of Tourism, Government of Uttar Pradesh
      </div>
    </header>
  );
}
