import Link from 'next/link';
import { FaLinkedin, FaTwitter, FaFacebook, FaInstagram } from 'react-icons/fa';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-white border-t border-primary-200">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="xl:grid xl:grid-cols-3 xl:gap-8">
          <div className="space-y-8 xl:col-span-1">
            <div>
              <h2 className="text-xl font-bold text-primary-600">RecruitPro</h2>
              <p className="text-primary-700 text-sm mt-2">
                Votre plateforme de recrutement innovante avec entretiens assistés par IA.
              </p>
            </div>
            <div className="flex space-x-6">
              <a href="#" className="text-primary-700 hover:text-primary-900">
                <span className="sr-only">LinkedIn</span>
                <FaLinkedin className="h-6 w-6" />
              </a>
              <a href="#" className="text-primary-700 hover:text-primary-900">
                <span className="sr-only">Twitter</span>
                <FaTwitter className="h-6 w-6" />
              </a>
              <a href="#" className="text-primary-700 hover:text-primary-900">
                <span className="sr-only">Facebook</span>
                <FaFacebook className="h-6 w-6" />
              </a>
              <a href="#" className="text-primary-700 hover:text-primary-900">
                <span className="sr-only">Instagram</span>
                <FaInstagram className="h-6 w-6" />
              </a>
            </div>
          </div>
          <div className="mt-12 grid grid-cols-2 gap-8 xl:col-span-2 xl:mt-0">
            <div className="md:grid md:grid-cols-2 md:gap-8">
              <div>
                <h3 className="text-sm font-semibold text-primary-800">Solutions</h3>
                <ul role="list" className="mt-4 space-y-4">
                  <li>
                    <Link href="/offres" className="text-sm text-primary-700 hover:text-primary-900">
                      Offres d'emploi
                    </Link>
                  </li>
                  <li>
                    <Link href="/recruteurs" className="text-sm text-primary-700 hover:text-primary-900">
                      Pour les recruteurs
                    </Link>
                  </li>
                  <li>
                    <Link href="/candidats" className="text-sm text-primary-700 hover:text-primary-900">
                      Pour les candidats
                    </Link>
                  </li>
                  <li>
                    <Link href="/ia" className="text-sm text-primary-700 hover:text-primary-900">
                      Notre technologie IA
                    </Link>
                  </li>
                </ul>
              </div>
              <div className="mt-12 md:mt-0">
                <h3 className="text-sm font-semibold text-primary-800">Support</h3>
                <ul role="list" className="mt-4 space-y-4">
                  <li>
                    <Link href="/aide" className="text-sm text-primary-700 hover:text-primary-900">
                      Centre d'aide
                    </Link>
                  </li>
                  <li>
                    <Link href="/contact" className="text-sm text-primary-700 hover:text-primary-900">
                      Contactez-nous
                    </Link>
                  </li>
                  <li>
                    <Link href="/faq" className="text-sm text-primary-700 hover:text-primary-900">
                      FAQ
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
            <div className="md:grid md:grid-cols-2 md:gap-8">
              <div>
                <h3 className="text-sm font-semibold text-primary-800">Entreprise</h3>
                <ul role="list" className="mt-4 space-y-4">
                  <li>
                    <Link href="/a-propos" className="text-sm text-primary-700 hover:text-primary-900">
                      À propos
                    </Link>
                  </li>
                  <li>
                    <Link href="/blog" className="text-sm text-primary-700 hover:text-primary-900">
                      Blog
                    </Link>
                  </li>
                  <li>
                    <Link href="/partenaires" className="text-sm text-primary-700 hover:text-primary-900">
                      Partenaires
                    </Link>
                  </li>
                </ul>
              </div>
              <div className="mt-12 md:mt-0">
                <h3 className="text-sm font-semibold text-primary-800">Légal</h3>
                <ul role="list" className="mt-4 space-y-4">
                  <li>
                    <Link href="/confidentialite" className="text-sm text-primary-700 hover:text-primary-900">
                      Politique de confidentialité
                    </Link>
                  </li>
                  <li>
                    <Link href="/conditions" className="text-sm text-primary-700 hover:text-primary-900">
                      Conditions d'utilisation
                    </Link>
                  </li>
                  <li>
                    <Link href="/cookies" className="text-sm text-primary-700 hover:text-primary-900">
                      Politique de cookies
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-12 border-t border-primary-200 pt-8">
          <p className="text-sm text-primary-700 xl:text-center">
            &copy; {currentYear} RecruitPro. Tous droits réservés.
          </p>
        </div>
      </div>
    </footer>
  );
}