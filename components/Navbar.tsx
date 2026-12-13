'use client';

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  const toggleMenu = () => setOpen(!open);

  return (
    <nav className="w-full border-b border-slate-200 bg-white text-[#0A1628] shadow-2xs fixed top-0 left-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[#0A1628] shrink-0"
        >
          <img
            src="/CTIS-LOGO-NanoGloss.jpg"
            alt="CTIS Technologies Logo"
            className="h-9 sm:h-10 w-auto object-contain rounded-md"
          />
          <span className="flex flex-col leading-tight">
            <span className="text-xl font-extrabold tracking-tight">
              Central<span className="text-[#2563EB]">Core</span>
            </span>
            <span className="text-[10px] font-semibold tracking-wide text-slate-500">
              Central Tech Information System
            </span>
          </span>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-7 text-sm font-semibold text-slate-700">
          <Link href="/" className="hover:text-[#0A1628] transition">
            Home
          </Link>
          <Link href="/products" className="hover:text-[#0A1628] transition">
            Products
          </Link>
          <Link href="/features" className="hover:text-[#0A1628] transition">
            Features
          </Link>
          <Link href="/services" className="hover:text-[#0A1628] transition">
            Services
          </Link>
          <Link href="/resources" className="hover:text-[#0A1628] transition">
            Resources
          </Link>
          <Link href="/pricing" className="hover:text-[#0A1628] transition">
            Pricing
          </Link>
          <Link
            href="/buy"
            className="text-[#2563EB] font-bold hover:text-blue-700 transition"
          >
            Buy
          </Link>

          {/* AUTH ROUTES */}
          <Link
            href="/auth/client/login"
            className="text-[#0A1628] hover:text-[#2563EB] transition"
          >
            Login
          </Link>

          <Link
            href="/auth/client/signup"
            className="px-4 py-2 bg-[#2563EB] hover:bg-blue-700 text-white rounded-full font-bold shadow-2xs transition"
          >
            Sign Up
          </Link>
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          className="md:hidden text-[#0A1628] p-1.5 rounded-lg hover:bg-slate-100 transition"
          onClick={toggleMenu}
          aria-label="Toggle Menu"
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      <div
        className={`md:hidden bg-white border-t border-slate-200 px-6 py-4 flex flex-col gap-3.5 text-sm font-semibold text-slate-700 transition-all duration-300 ${
          open
            ? "max-h-[520px] opacity-100"
            : "max-h-0 opacity-0 overflow-hidden py-0 border-t-0"
        }`}
      >
        <Link href="/" onClick={toggleMenu} className="hover:text-[#0A1628]">
          Home
        </Link>
        <Link href="/products" onClick={toggleMenu} className="hover:text-[#0A1628]">
          Products
        </Link>
        <Link href="/features" onClick={toggleMenu} className="hover:text-[#0A1628]">
          Features
        </Link>
        <Link href="/services" onClick={toggleMenu} className="hover:text-[#0A1628]">
          Services
        </Link>
        <Link href="/resources" onClick={toggleMenu} className="hover:text-[#0A1628]">
          Resources
        </Link>
        <Link href="/pricing" onClick={toggleMenu} className="hover:text-[#0A1628]">
          Pricing
        </Link>

        <Link
          href="/buy"
          onClick={toggleMenu}
          className="text-[#2563EB] font-bold hover:text-blue-700"
        >
          Buy
        </Link>

        {/* AUTH ROUTES */}
        <Link
          href="/auth/client/login"
          onClick={toggleMenu}
          className="text-[#0A1628] hover:text-[#2563EB]"
        >
          Login
        </Link>

        <Link
          href="/auth/client/signup"
          onClick={toggleMenu}
          className="px-4 py-2.5 bg-[#2563EB] hover:bg-blue-700 text-white rounded-full font-bold text-center shadow-2xs transition"
        >
          Sign Up
        </Link>
      </div>
    </nav>
  );
}