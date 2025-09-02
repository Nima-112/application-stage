'use client';

import { Fragment, useState } from 'react';
import { Disclosure, Menu, Transition } from '@headlessui/react';
import { Bars3Icon, XMarkIcon, UserIcon } from '@heroicons/react/24/outline';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { UserRole } from '@/types';
import { useAuth } from '@/contexts/AuthContext';

interface NavbarProps {
  userRole?: UserRole;
  userName?: string;
  userImage?: string;
}

export default function Navbar({ userRole: propUserRole, userName: propUserName, userImage: propUserImage }: NavbarProps) {
  // Utiliser le contexte d'authentification, mais permettre aussi de passer les props directement
  const auth = useAuth();
  const router = useRouter();
  const userRole = propUserRole || auth.userRole;
  const userName = propUserName || auth.userName;
  const userImage = propUserImage || auth.userImage;
  const pathname = usePathname();
  
  // Navigation de base pour tous les utilisateurs
  const publicNavigation = [
    { name: 'Accueil', href: '/' },
    { name: 'Offres d\'emploi', href: '/offres' },
    { name: 'Aide', href: '/aide' },
  ];

  // Navigation spécifique pour les candidats
  const candidateNavigation = [
    { name: 'Accueil', href: '/candidat' },
    { name: 'Offres d\'emploi', href: '/candidat/offres' },
    { name: 'Aide', href: '/aide' },
    { name: 'Mes candidatures', href: '/candidat/candidatures' },
    { name: 'Profil', href: '/profil' },
  ];

  // Navigation spécifique pour les recruteurs
  const recruiterNavigation = [
    ...publicNavigation,
    { name: 'Mes offres', href: '/recruteur/offres' },
    { name: 'Candidats', href: '/recruteur/candidats' },
    { name: 'Rapports', href: '/recruteur/rapports' },
    { name: 'Dashboard', href: '/recruteur/dashboard' },
    { name: 'Profil', href: '/profil' },
  ];

  // Navigation spécifique pour les administrateurs
  const adminNavigation = [
    ...publicNavigation,
    { name: 'Candidats', href: '/admin/candidats' },
    { name: 'Recruteurs', href: '/admin/recruteurs' },
    { name: 'Offres', href: '/admin/offres' },
    { name: 'Dashboard', href: '/admin/dashboard' },
    { name: 'Profil', href: '/profil' },
  ];

  // Sélectionner la navigation en fonction du rôle de l'utilisateur
  const navigation = userRole === UserRole.ADMIN
    ? adminNavigation
    : userRole === UserRole.RECRUITER
      ? recruiterNavigation
      : userRole === UserRole.CANDIDATE
        ? candidateNavigation
        : publicNavigation;

  // Options du menu utilisateur
  const userNavigation = [
    { name: 'Profil', href: '/profil' },
    { name: 'Paramètres', href: '/parametres' },
    { name: 'Déconnexion', href: '/auth/logout' },
  ];

  function classNames(...classes: string[]) {
    return classes.filter(Boolean).join(' ');
  }

  return (
    <Disclosure as="nav" className="bg-white shadow">
      {({ open }) => (
        <>
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex h-16 justify-between">
              <div className="flex">
                <div className="flex flex-shrink-0 items-center">
                  <Link href="/">
                    <div className="h-8 w-auto cursor-pointer">
                      {/* Logo de l'application */}
                      <div className="font-bold text-xl text-primary-600">RecruitPro</div>
                    </div>
                  </Link>
                </div>
                <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
                  {/* Navigation desktop */}
                  {navigation.map((item) => (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={classNames(
                        pathname === item.href
                          ? 'border-primary-500 text-primary-800'
                          : 'border-transparent text-primary-700 hover:border-primary-300 hover:text-primary-900',
                        'inline-flex items-center border-b-2 px-1 pt-1 text-sm font-medium'
                      )}
                    >
                      {item.name}
                    </Link>
                  ))}
                </div>
              </div>
              <div className="hidden sm:ml-6 sm:flex sm:items-center">
                {/* Menu utilisateur desktop */}
                {userRole ? (
                  <Menu as="div" className="relative ml-3">
                    <div>
                      <Menu.Button className="flex rounded-full bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2">
                        <span className="sr-only">Ouvrir le menu utilisateur</span>
                        {userImage ? (
                          <Image
                            className="h-8 w-8 rounded-full"
                            src={userImage}
                            alt=""
                            width={32}
                            height={32}
                          />
                        ) : (
                          <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center">
                            <UserIcon className="h-5 w-5 text-primary-600" aria-hidden="true" />
                          </div>
                        )}
                      </Menu.Button>
                    </div>
                    <Transition
                      as={Fragment}
                      enter="transition ease-out duration-200"
                      enterFrom="transform opacity-0 scale-95"
                      enterTo="transform opacity-100 scale-100"
                      leave="transition ease-in duration-75"
                      leaveFrom="transform opacity-100 scale-100"
                      leaveTo="transform opacity-0 scale-95"
                    >
                      <Menu.Items className="absolute right-0 z-10 mt-2 w-48 origin-top-right rounded-md bg-white py-1 shadow-lg ring-1 ring-primary-200 ring-opacity-5 focus:outline-none">
                        <div className="px-4 py-2 text-sm text-primary-800 border-b border-primary-200">
                          <p className="font-medium">{userName || 'Utilisateur'}</p>
                          <p className="text-xs text-primary-700">
                            {userRole === UserRole.ADMIN ? 'Administrateur' : 
                             userRole === UserRole.RECRUITER ? 'Recruteur' : 'Candidat'}
                          </p>
                        </div>
                        {userNavigation.map((item) => (
                          <Menu.Item key={item.name}>
                            {({ active }) => (
                              item.href === '/auth/logout' ? (
                                <button
                                  onClick={async () => {
                                    try {
                                      await auth.logout();
                                      // Rediriger directement vers la page d'accueil
                                      router.push('/');
                                    } catch (error) {
                                      console.error('Erreur lors de la déconnexion:', error);
                                      // En cas d'erreur, rediriger quand même vers la page d'accueil
                                      router.push('/');
                                    }
                                  }}
                                  className={classNames(
                                    active ? 'bg-primary-50' : '',
                                    'block w-full text-left px-4 py-2 text-sm text-primary-800'
                                  )}
                                >
                                  {item.name}
                                </button>
                              ) : (
                                <Link
                                  href={item.href}
                                  className={classNames(
                                    active ? 'bg-primary-50' : '',
                                    'block px-4 py-2 text-sm text-primary-800'
                                  )}
                                >
                                  {item.name}
                                </Link>
                              )
                            )}
                          </Menu.Item>
                        ))}
                      </Menu.Items>
                    </Transition>
                  </Menu>
                ) : (
                  <div className="flex space-x-4">
                    <Link
                      href="/auth/login"
                      className="inline-flex items-center rounded-md border border-primary-300 bg-white px-4 py-2 text-sm font-medium text-primary-600 hover:bg-primary-50 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                    >
                      Connexion
                    </Link>
                    <Link
                      href="/auth/register"
                      className="inline-flex items-center rounded-md border border-transparent bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                    >
                      Inscription
                    </Link>
                  </div>
                )}
              </div>
              <div className="-mr-2 flex items-center sm:hidden">
                {/* Bouton menu mobile */}
                <Disclosure.Button className="inline-flex items-center justify-center rounded-md p-2 text-primary-600 hover:bg-primary-100 hover:text-primary-800 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500">
                  <span className="sr-only">Ouvrir le menu principal</span>
                  {open ? (
                    <XMarkIcon className="block h-6 w-6" aria-hidden="true" />
                  ) : (
                    <Bars3Icon className="block h-6 w-6" aria-hidden="true" />
                  )}
                </Disclosure.Button>
              </div>
            </div>
          </div>

          <Disclosure.Panel className="sm:hidden">
            <div className="space-y-1 pb-3 pt-2">
              {/* Navigation mobile */}
              {navigation.map((item) => (
                <Disclosure.Button
                  key={item.name}
                  as="a"
                  href={item.href}
                  className={classNames(
                    pathname === item.href
                      ? 'bg-primary-100 border-primary-600 text-primary-800'
                      : 'border-transparent text-primary-600 hover:bg-primary-50 hover:border-primary-400 hover:text-primary-800',
                    'block border-l-4 py-2 pl-3 pr-4 text-base font-medium'
                  )}
                >
                  {item.name}
                </Disclosure.Button>
              ))}
            </div>
            {userRole ? (
              <div className="border-t border-primary-200 pb-3 pt-4">
                <div className="flex items-center px-4">
                  {userImage ? (
                    <div className="flex-shrink-0">
                      <Image
                        className="h-10 w-10 rounded-full"
                        src={userImage}
                        alt=""
                        width={40}
                        height={40}
                      />
                    </div>
                  ) : (
                    <div className="h-10 w-10 rounded-full bg-primary-200 flex items-center justify-center">
                      <UserIcon className="h-6 w-6 text-primary-700" aria-hidden="true" />
                    </div>
                  )}
                  <div className="ml-3">
                    <div className="text-base font-medium text-primary-900">{userName || 'Utilisateur'}</div>
                    <div className="text-sm font-medium text-primary-800">
                      {userRole === UserRole.ADMIN ? 'Administrateur' : 
                       userRole === UserRole.RECRUITER ? 'Recruteur' : 'Candidat'}
                    </div>
                  </div>
                </div>
                <div className="mt-3 space-y-1">
                  {userNavigation.map((item) => (
                    item.href === '/auth/logout' ? (
                      <Disclosure.Button
                        key={item.name}
                        as="button"
                        onClick={async () => {
                          try {
                            await auth.logout();
                            // Rediriger directement vers la page d'accueil
                            router.push('/');
                          } catch (error) {
                            console.error('Erreur lors de la déconnexion:', error);
                            // En cas d'erreur, rediriger quand même vers la page d'accueil
                            router.push('/');
                          }
                        }}
                        className="block w-full text-left px-4 py-2 text-base font-medium text-primary-600 hover:bg-primary-100 hover:text-primary-800"
                      >
                        {item.name}
                      </Disclosure.Button>
                    ) : (
                      <Disclosure.Button
                        key={item.name}
                        as="a"
                        href={item.href}
                        className="block px-4 py-2 text-base font-medium text-primary-600 hover:bg-primary-100 hover:text-primary-800"
                      >
                        {item.name}
                      </Disclosure.Button>
                    )
                  ))}
                </div>
              </div>
            ) : (
              <div className="border-t border-primary-200 pt-4 pb-3">
                <div className="flex items-center justify-around px-4">
                  <Link
                    href="/auth/login"
                    className="rounded-md bg-white px-4 py-2 text-sm font-medium text-primary-600 hover:bg-primary-50 border border-primary-300 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                  >
                    Connexion
                  </Link>
                  <Link
                    href="/auth/register"
                    className="rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                  >
                    Inscription
                  </Link>
                </div>
              </div>
            )}
          </Disclosure.Panel>
        </>
      )}
    </Disclosure>
  );
}