"use client";

import { Banknote, HandCoins, MapPin, PackageCheck, ShoppingBasket, Store } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { useAuth } from "@/components/AuthProvider";
import { LinkButton } from "@/components/ui";

const steps = [
  { title: "List your stash", text: "Got spare Maggi or a few cold drinks? Add a photo, set your price and choose your pickup hours.", icon: Store },
  { title: "Find your snack", text: "Browse what’s available in your hostel and send the seller a request when something hits the spot.", icon: ShoppingBasket },
  { title: "Meet at the door", text: "Agree on pickup, pay by UPI or cash and confirm the handover together.", icon: PackageCheck },
];

export default function Home() {
  const { user, ready } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (ready && user) router.replace("/listings");
  }, [ready, user, router]);

  return (
    <div>
      <section className="market-poster landing-poster">
        <div className="poster-copy">
          <p className="poster-kicker"><span className="kicker-rule" />The hostel snack market</p>
          <h1>Late-night bites.<br /><em>Down the hall.</em></h1>
          <p className="poster-description">Buy and sell snacks with people in your hostel. Your next packet of Maggi could be just a few doors away.</p>
          <div className="poster-actions">
            <LinkButton href="/register" className="poster-button">Join your hostel</LinkButton>
            <a href="#how-it-works" className="poster-text-link">How it works</a>
          </div>
        </div>
        <div className="poster-photo">
          <Image src="/midnight-snacks.webp" alt="Masala noodles in a green enamel bowl with cold soda and crunchy snacks" fill priority sizes="(max-width: 700px) 94vw, 560px" />
        </div>
      </section>
      <div className="market-strip">
        <span><MapPin />Inside your hostel</span><span><Banknote />UPI or cash</span><span><HandCoins />Pay at handover</span>
      </div>
      <section id="how-it-works" className="how-section">
        <h2>How it works</h2>
        <div className="how-grid">
          {steps.map(({ title, text, icon: Icon }) => (
            <article key={title}>
              <span className="step-icon"><Icon size={23} strokeWidth={1.7} aria-hidden /></span>
              <h3>{title}</h3><p>{text}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
