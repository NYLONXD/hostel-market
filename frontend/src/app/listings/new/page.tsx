"use client";

import Link from "next/link";
import { MapPin, Store, Wallet } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { ListingForm, type ListingBody } from "@/components/ListingForm";
import { RequireAuth } from "@/components/RequireAuth";
import { Card, Notice, PageTitle } from "@/components/ui";
import { useMeta } from "@/components/useMeta";
import { api, errorText } from "@/lib/api";
import { local } from "@/lib/local";
import type { ListingDetail, User } from "@/lib/types";

export default function NewListingPage() {
  return <RequireAuth>{(user) => <NewListing user={user} />}</RequireAuth>;
}

function NewListing({ user }: { user: User }) {
  const router = useRouter();
  const { hostels, categories } = useMeta();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function create(body: ListingBody) {
    setBusy(true);
    setError(null);
    try {
      const l = await api.post<ListingDetail>("/listings", { ...body });
      local.setDraft(null);
      router.push(`/listings/${l.listing_id}/edit?new=1`);
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  }

  return (
    <div className="sell-layout">
      <aside className="seller-summary">
        <Store size={34} strokeWidth={1.5} aria-hidden />
        <h2>Your storefront</h2>
        <dl>
          <dt><MapPin size={16} />Selling in</dt><dd>{user.hostel_name}</dd>
          <dt><Wallet size={16} />Payment UPI ID</dt><dd>{user.upi_id ?? "Add one to start selling"}</dd>
        </dl>
        <Link href="/profile">Edit profile</Link>
      </aside>
      <section className="min-w-0">
        <PageTitle>Create a listing</PageTitle>
        {!user.upi_id ? (
          <Notice tone="warn">
            <Link href="/profile" className="font-semibold underline">
              Add a UPI ID to your profile
            </Link>{" "}
            so buyers know where to pay you.
          </Notice>
        ) : (
          <Card>
            <ListingForm
              categories={categories}
              hostel={hostels.find((h) => h.hostel_id === user.hostel_id)}
              submitLabel="Publish and add photos"
              saveDraft
              error={error}
              busy={busy}
              onSubmit={create}
            />
          </Card>
        )}
      </section>
    </div>
  );
}
