'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const navItems = {
  '/': {
    name: 'Home',
  },
  '/blog': {
    name: 'Blog',
  },
  '/research': {
    name: 'Research',
  },
}

export function Navbar({ showBlog }: { showBlog: boolean }) {
  const pathname = usePathname()
  const links = Object.entries(navItems).filter(([path]) => showBlog || path !== '/blog')

  return (
    <nav className="site-nav" id="nav">
      {links.map(([path, { name }]) => (
        <Link
          key={path}
          href={path}
          className="nav-link"
          aria-current={pathname === path || (path !== '/' && pathname.startsWith(`${path}/`)) ? 'page' : undefined}
        >
          {name}
        </Link>
      ))}
    </nav>
  )
}
