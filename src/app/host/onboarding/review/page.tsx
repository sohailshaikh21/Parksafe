"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Screen17Icon, Screen17Shell } from "../Screen17UI";
import styles from "./Review.module.css";

type KycRecord = {
  document_path: string | null;
  ownership_proof_path: string | null;
  payout_upi_id: string | null;
};
type ListingRecord = {
  id: string;
  title: string | null;
  city: string | null;
  category: string | null;
  vehicle_types: string[] | null;
  amenities: unknown;
};
type ReviewPhoto = { path: string; url: string };
type ReviewData = {
  name: string;
  phone: string;
  city: string;
  kyc: KycRecord | null;
  kycAvailable: boolean;
  listing: ListingRecord | null;
  photos: ReviewPhoto[];
};

const FALLBACK_PHOTOS = [
  "/images/parking-photo-1.png",
  "/images/parking-photo-2.png",
  "/images/parking-photo-3.png",
];
const VEHICLE_LABELS: Record<string, string> = {
  bike: "Bike",
  small_car: "Small car",
  suv: "SUV",
};
const CATEGORY_LABELS: Record<string, string> = {
  mall: "Mall",
  office: "Office",
  society: "Society",
  home: "Home",
  shop: "Shop",
};
const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function maskUpi(value: string | null) {
  if (!value) return "—";
  const separator = value.lastIndexOf("@");
  if (separator < 2 || separator === value.length - 1) return "—";
  return `${value.slice(0, 2)}***${value.slice(separator)}`;
}

function formatIndianPhone(value: string | null | undefined) {
  const phone = value?.trim() || "";
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `+91 ${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) {
    return `+91 ${digits.slice(2)}`;
  }
  return phone || "—";
}

function formatOpenDays(value: unknown) {
  const days = Array.isArray(value)
    ? value.filter((day): day is string => typeof day === "string")
    : typeof value === "string"
      ? value.split(",").map((day) => day.trim()).filter(Boolean)
      : [];
  if (
    days.length === 0 ||
    days.length === WEEK_DAYS.length ||
    (days.length === 1 && days[0] === "All days")
  ) {
    return days.length === 0 ? "—" : "Mon – Sun";
  }
  return days.join(", ");
}

export default function HostOnboardingReviewPage() {
  const router = useRouter();
  const [review, setReview] = useState<ReviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadReview() {
      const supabase = createClient();
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();
      if (!active) return;
      if (authError) {
        setFormError(authError.message);
        setLoading(false);
        return;
      }
      if (!user) {
        router.replace("/login?next=/host/onboarding/review");
        return;
      }

      const [profileResult, kycResult, listingResult] = await Promise.all([
        supabase
          .from("profiles")
          .select("full_name, phone")
          .eq("id", user.id)
          .maybeSingle(),
        supabase
          .from("kyc_requests")
          .select("document_path, ownership_proof_path, payout_upi_id")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase
          .from("listings")
          .select("id, title, city, category, vehicle_types, amenities")
          .eq("host_id", user.id)
          .order("updated_at", { ascending: false })
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
      ]);
      if (!active) return;

      const listing: ListingRecord | null = listingResult.data;
      let photos: ReviewPhoto[] = [];
      let photosError: string | null = null;
      if (listing) {
        const { data, error } = await supabase
          .from("listing_photos")
          .select("photo_path")
          .eq("listing_id", listing.id)
          .order("sort_order", { ascending: true })
          .limit(3);
        if (!active) return;
        photosError = error?.message ?? null;
        photos = (data ?? []).map(({ photo_path }) => ({
          path: photo_path,
          url: supabase.storage.from("listing-photos").getPublicUrl(photo_path).data.publicUrl,
        }));
      }

      const metadataCity = [
        user.user_metadata?.host_city,
        user.user_metadata?.city,
      ].find(
        (value): value is string =>
          typeof value === "string" && value.trim().length > 0
      );
      const metadataName = user.user_metadata?.full_name;
      const metadataPhone = user.user_metadata?.phone;
      const loadErrors = [
        profileResult.error?.message,
        kycResult.error?.message,
        listingResult.error?.message,
        photosError,
      ].filter(Boolean);
      setReview({
        name:
          profileResult.data?.full_name?.trim() ||
          (typeof metadataName === "string" ? metadataName.trim() : "") ||
          "—",
        phone: formatIndianPhone(
          profileResult.data?.phone?.trim() ||
            (typeof metadataPhone === "string" ? metadataPhone : "")
        ),
        city:
          metadataCity?.trim() ||
          listing?.city?.trim() ||
          "Mumbai",
        kyc: kycResult.data,
        kycAvailable: !kycResult.error,
        listing,
        photos,
      });
      if (loadErrors.length > 0) setFormError(loadErrors.join(" "));
      else if (!listing) setFormError("Complete your parking details before submitting.");
      setLoading(false);
    }

    void loadReview();
    return () => {
      active = false;
    };
  }, [router]);

  async function submitForReview() {
    if (!agreed || saving || !review?.listing || formError) return;
    setSaving(true);
    setFormError("");
    const supabase = createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user) {
      setFormError(authError?.message || "Sign in to continue with host onboarding.");
      setSaving(false);
      router.replace("/login?next=/host/onboarding/review");
      return;
    }

    const { data, error } = await supabase
      .from("listings")
      .update({
        status: "pending_review",
        updated_at: new Date().toISOString(),
      })
      .eq("id", review.listing.id)
      .eq("host_id", user.id)
      .select("id")
      .maybeSingle();
    if (error || !data) {
      setFormError(error?.message || "The parking listing could not be submitted.");
      setSaving(false);
      return;
    }
    router.push("/host/status");
  }

  const amenities = isRecord(review?.listing?.amenities)
    ? review.listing.amenities
    : {};
  const vehicleTypes = (review?.listing?.vehicle_types ?? [])
    .map((type) => VEHICLE_LABELS[type])
    .filter(Boolean);
  const category =
    CATEGORY_LABELS[review?.listing?.category?.toLowerCase() ?? ""] || "—";
  const idProofUploaded = Boolean(review?.kyc?.document_path);
  const ownershipProofUploaded = Boolean(review?.kyc?.ownership_proof_path);
  const kycStatus = (uploaded: boolean) =>
    loading
      ? "Loading..."
      : !review?.kycAvailable
        ? "Unavailable"
        : uploaded
          ? "Uploaded"
          : "Pending";
  const photos = review?.photos.length
    ? review.photos.map(({ path, url }) => ({ key: path, src: url }))
    : FALLBACK_PHOTOS.map((src) => ({ key: src, src }));

  return (
    <Screen17Shell
      activeStep={4}
      title="Review and submit"
      subtitle="Please review your information before submitting"
      onBack={() => router.push("/host/onboarding/parking")}
    >
      <div className={styles.reviewBody}>
        {loading && <p className={styles.statusMessage}>Loading your information...</p>}

        <section className={styles.reviewCard}>
          <div className={styles.reviewHead}>
            <div className={styles.mainIcon}><Screen17Icon name="user" size={42} /></div>
            <h2 className={styles.reviewTitle}>Details</h2>
            <Link className={styles.editLink} href="/host/onboarding/details">
              <Screen17Icon name="edit" size={20} /> Edit
            </Link>
          </div>
          <div className={styles.reviewLines}>
            <div><span>Name</span><span className={styles.reviewValue}>: {review?.name || "—"}</span></div>
            <div><span>Phone</span><span className={styles.reviewValue}>: {review?.phone || "—"}</span></div>
            <div><span>City</span><span className={styles.reviewValue}>: {review?.city || "Mumbai"}</span></div>
          </div>
        </section>

        <section className={styles.reviewCard}>
          <div className={styles.reviewHead}>
            <div className={styles.mainIcon}><Screen17Icon name="shield" size={42} /></div>
            <h2 className={styles.reviewTitle}>KYC documents</h2>
            <Link className={styles.editLink} href="/host/onboarding/kyc">
              <Screen17Icon name="edit" size={20} /> Edit
            </Link>
          </div>
          <div className={styles.statusLine}>
            <span className={`${styles.statusCheck} ${idProofUploaded ? "" : styles.statusPending}`}>
              {idProofUploaded && <Screen17Icon name="check" size={15} />}
            </span>
            ID Proof ({kycStatus(idProofUploaded)})
          </div>
          <div className={styles.statusLine}>
            <span className={`${styles.statusCheck} ${ownershipProofUploaded ? "" : styles.statusPending}`}>
              {ownershipProofUploaded && <Screen17Icon name="check" size={15} />}
            </span>
            Ownership proof ({kycStatus(ownershipProofUploaded)})
          </div>
          <p className={styles.upiLine}>Payout UPI: {maskUpi(review?.kyc?.payout_upi_id ?? null)}</p>
        </section>

        <section className={styles.reviewCard}>
          <div className={styles.reviewHead}>
            <div className={styles.mainIcon}><Screen17Icon name="car" size={43} /></div>
            <h2 className={styles.reviewTitle}>Parking</h2>
            <Link className={styles.editLink} href="/host/onboarding/parking">
              <Screen17Icon name="edit" size={20} /> Edit
            </Link>
          </div>
          <div className={styles.reviewLines}>
            <div><span>Name</span><span className={styles.reviewValue}>: {review?.listing?.title || "—"}</span></div>
            <div><span>Category</span><span className={styles.reviewValue}>: {category}</span></div>
            <div><span>Vehicle types</span><span className={styles.reviewValue}>: {vehicleTypes.length ? vehicleTypes.join(", ") : "—"}</span></div>
            <div><span>Open days</span><span className={styles.reviewValue}>: {formatOpenDays(amenities.open_days)}</span></div>
          </div>
          <div className={styles.photoThumbnails}>
            {photos.slice(0, 3).map(({ key, src }) => (
              <Image key={key} src={src} alt="Parking space" width={140} height={82} unoptimized />
            ))}
          </div>
        </section>

        <div className={styles.reviewFooter}>
          <label className={styles.agreement}>
            <input
              type="checkbox"
              checked={agreed}
              onChange={(event) => setAgreed(event.target.checked)}
              disabled={loading || saving}
            />
            <span className={styles.agreementText}>
              I agree to the <a href="#host-agreement">Host Agreement</a> and{" "}
              <a href="#terms">Terms</a>
            </span>
          </label>
          {formError && <p className={styles.formError} role="alert">{formError}</p>}
          <button
            className={styles.primary}
            type="button"
            onClick={() => void submitForReview()}
            disabled={!agreed || loading || saving || !review?.listing || Boolean(formError)}
          >
            {saving ? "Submitting..." : "Submit for review"}
          </button>
          <button
            className={styles.saveLink}
            type="button"
            onClick={() => router.push("/host/status")}
            disabled={loading || saving}
          >
            Save and continue later
          </button>
        </div>
      </div>
    </Screen17Shell>
  );
}