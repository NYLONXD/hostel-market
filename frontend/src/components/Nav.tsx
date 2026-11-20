"use client";

import { ChevronDown, LayoutGrid, List, LogOut, Menu, MessageCircle, Plus, ReceiptText, Shield, Soup, UserRound, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { api } from "@/lib/api";
import { useAuth } from "./AuthProvider";

export function Nav() {
  const { user, signOut } = useAuth();
  const pathname = usePathname();
  const [unread, setUnread] = useState(0);
  const [openOn, setOpenOn] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const open = openOn === pathname;

  useEffect(() => {
    if (!user) return;
    let alive = true;
    const load = () => api.get<{ unread: number }>("/conversations/unread-count")
      .then((r) => { if (alive) setUnread(r.unread); }).catch(() => {});
    load();
    const timer = setInterval(load, 15000);
    return () => { alive = false; clearInterval(timer); };
  }, [user, pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenOn(null);
        toggleRef.current?.focus();
      }
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Node && !menuRef.current?.contains(target) && !toggleRef.current?.contains(target)) {
        setOpenOn(null);
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const links = [
    { href: "/listings", label: "Browse", icon: LayoutGrid },
    { href: "/my-listings", label: "My listings", icon: List },
    { href: "/orders", label: "Orders", icon: ReceiptText },
    { href: "/chat", label: unread ? `Chats (${unread})` : "Chats", icon: MessageCircle },
    ...(user?.role === "admin" ? [{ href: "/admin", label: "Admin", icon: Shield }] : []),
  ];
  function navLinks() {
    return links.map(({ href, label, icon: Icon }) => {
      const active = pathname === href || (pathname.startsWith(href + "/") && pathname !== "/listings/new");
      return (
        <Link key={href} href={href} className="nav-link" aria-current={active ? "page" : undefined} onClick={() => setOpenOn(null)}>
          <Icon size={16} aria-hidden />{label}
        </Link>
      );
    });
  }

  return (
    <header className="site-nav">
      <nav aria-label="Main navigation" className="nav-inner">
        <Link href={user ? "/listings" : "/"} className="wordmark" aria-label="Midnight Munchies home">
          <span className="brand-stamp"><Soup size={25} strokeWidth={2.2} aria-hidden /></span>
          <span>Midnight <span className="wordmark-tail">Munchies</span></span>
        </Link>
        {user ? (
          <>
            <div className="desktop-links">{navLinks()}</div>
            <div className="nav-actions">
              <Link href="/listings/new" className="nav-cta"><Plus size={16} aria-hidden />Sell</Link>
              <button ref={toggleRef} type="button" className="account-toggle" aria-label="Account and navigation menu" aria-expanded={open}
                aria-controls="account-menu" onClick={() => setOpenOn(open ? null : pathname)}>
                <span className="avatar">{user.full_name.trim().charAt(0).toUpperCase()}</span>
                <ChevronDown size={14} className="hidden lg:block" aria-hidden />
                {open ? <X size={17} className="lg:hidden" aria-hidden /> : <Menu size={17} className="lg:hidden" aria-hidden />}
              </button>
            </div>
            {open && (
              <div ref={menuRef} id="account-menu" className="account-menu">
                <div className="account-name">{user.full_name}</div>
                <div className="mobile-links">{navLinks()}</div>
                <Link href="/profile" className="nav-link" onClick={() => setOpenOn(null)}><UserRound size={16} />Profile</Link>
                <button type="button" className="nav-link" onClick={() => { setOpenOn(null); signOut(); }}><LogOut size={16} />Sign out</button>
              </div>
            )}
          </>
        ) : (
          <div className="nav-actions">
            <Link href="/#how-it-works" className="nav-info">How it works</Link>
            <Link href="/login" className="guest-signin">Sign in</Link>
            <Link href="/register" className="nav-cta">Join hostel</Link>
          </div>
        )}
      </nav>
    </header>
  );
}
