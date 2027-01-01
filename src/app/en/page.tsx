import Image from "next/image";
import Link from "next/link";

export const metadata = {
  title: "Sajulab - Your Birth Animal, Love Fortune & Compatibility",
  description:
    "Enter a birthday to find your birth animal, today's love fortune and how two people match. Free, in Korean.",
};

export default function HomeEn() {
  return (
    <div lang="en" className="min-h-screen bg-gradient-to-b from-saju-dark to-gray-900 text-white">
      {/* Hero */}
      <main className="max-w-4xl mx-auto px-6 py-24 text-center">
        <div className="mb-6 flex justify-center">
          <Image
            src="/nyang_default.png"
            alt="Nyang Dosa"
            width={120}
            height={120}
            priority
          />
        </div>
        <h1 className="text-4xl font-bold mb-4">Sajulab</h1>
        <p className="text-xl text-gray-300 mb-2">
          Your birth animal, today&apos;s love fortune and compatibility
        </p>
        <p className="text-gray-400 mb-12">
          Discover your fate with Nyang Dosa
        </p>

        {/* CTA */}
        <Link
          href="/today"
          className="inline-block bg-saju-primary hover:bg-purple-600 text-white font-semibold px-8 py-4 rounded-2xl text-lg transition-colors"
        >
          Try it on the web (in Korean)
        </Link>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-20 text-left">
          <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
            <p className="text-2xl mb-3">🐶</p>
            <h3 className="font-semibold text-lg mb-2">Your birth animal</h3>
            <p className="text-gray-400 text-sm">
              In Korean Four Pillars astrology, every day belongs to one of 60
              animals. Enter a birthday to see yours and what it says about you
              in love.
            </p>
          </div>
          <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
            <p className="text-2xl mb-3">🔮</p>
            <h3 className="font-semibold text-lg mb-2">Today&apos;s love fortune</h3>
            <p className="text-gray-400 text-sm">
              A new reading every day, with a good time to get in touch.
            </p>
          </div>
          <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
            <p className="text-2xl mb-3">💬</p>
            <h3 className="font-semibold text-lg mb-2">Compatibility</h3>
            <p className="text-gray-400 text-sm">
              Add the birthday of someone you like to see how the two of you
              match. For ages 19 and over.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 mt-12">
        <div className="max-w-4xl mx-auto px-6 py-8 text-sm text-gray-500">
          <p>Sajulab | Independent developer Sangduk Han</p>
          <p className="mt-1">Contact: richramsang@gmail.com</p>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
            <Link href="/en/terms" className="hover:text-gray-300">
              Terms of Service
            </Link>
            <Link href="/en/privacy" className="hover:text-gray-300">
              Privacy Policy
            </Link>
            <Link href="/en/messenger-terms" className="hover:text-gray-300">
              Dugeun Saju Terms
            </Link>
            <Link href="/en/support" className="hover:text-gray-300">
              Support
            </Link>
            <Link href="/" className="hover:text-gray-300">
              한국어
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
