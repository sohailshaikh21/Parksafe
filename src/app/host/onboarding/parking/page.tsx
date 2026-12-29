"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Screen17Icon, Screen17Shell } from "../Screen17UI";
import styles from "./Parking.module.css";

const CATEGORIES = [
  ["mall", "Mall"],
  ["office", "Office"],
  ["society", "Society"],
  ["home", "Home"],
  ["shop", "Shop"],
] as const;
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
const MUMBAI_COORDINATES = { latitude: 19.076, longitude: 72.8777 };

type Category = (typeof CATEGORIES)[number][0];
type ParkingForm = {
  name: string;
  category: Category;
  address: string;
  city: string;
  slots: number;
  phone: string;
  instructions: string;
  openDays: string[];
  open24Hours: boolean;
  hour: string;
  day: string;
  latitude: number;
  longitude: number;
};
type ListingRecord = {
  id: string;
  title: string | null;
  address: string | null;
  city: string | null;
  parking_type: string | null;
  category: string | null;
  total_slots: number | null;
  price_per_hour_paise: number | null;
  price_per_day_paise: number | null;
  amenities: unknown;
  latitude: number | null;
  longitude: number | null;
};
type ExistingPhoto = { path: string; url: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function categoryValue(value: string | null): Category {
  const normalized = value?.toLowerCase();
  return CATEGORIES.find(([category]) => category === normalized)?.[0] ?? "mall";
}

function formatIndianPhone(value: string | null | undefined) {
  const phone = value?.trim() || "";
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `+91 ${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) {
    return `+91 ${digits.slice(2)}`;
  }
  return phone;
}

function categoryParkingType(category: Category): "commercial" | "rental" {
  return category === "mall" || category === "office" ? "commercial" : "rental";
}

function parkingTypeFromMetadata(value: unknown, category: Category) {
  if (value === "Commercial" || value === "commercial") return "commercial";
  if (value === "Rental" || value === "rental") return "rental";
  return categoryParkingType(category);
}

function formatPhotoUrl(
  supabase: ReturnType<typeof createClient>,
  path: string
) {
  return supabase.storage.from("listing-photos").getPublicUrl(path).data.publicUrl;
}

function validatePhoto(file: File) {
  if (!["image/jpeg", "image/png"].includes(file.type)) {
    return `${file.name}: choose a JPG or PNG image.`;
  }
  if (file.size > 5 * 1024 * 1024) {
    return `${file.name}: file must be 5 MB or smaller.`;
  }
  return null;
}

export default function HostOnboardingParkingPage() {
  const router = useRouter();
  const [listingId, setListingId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [photosError, setPhotosError] = useState("");
  const [form, setForm] = useState<ParkingForm>({
    name: "",
    category: "mall",
    address: "Phoenix Mall, Mumbai, MH",
    city: "Mumbai",
    slots: 20,
    phone: "",
    instructions: "",
    openDays: [...DAYS],
    open24Hours: true,
    hour: "20",
    day: "150",
    ...MUMBAI_COORDINATES,
  });
  const [existingPhotos, setExistingPhotos] = useState<ExistingPhoto[]>([]);
  const [selectedPhotos, setSelectedPhotos] = useState<File[]>([]);

  useEffect(() => {
    let active = true;

    async function loadListing() {
      const supabase = createClient();
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();
      if (!active) return;
      if (authError) {
        setFormError(authError.message);
        setReady(true);
        return;
      }
      if (!user) {
        router.replace("/login?next=/host/onboarding/parking");
        return;
      }

      const [profileResult, listingResult] = await Promise.all([
        supabase
          .from("profiles")
          .select("full_name, phone")
          .eq("id", user.id)
          .maybeSingle(),
        supabase
          .from("listings")
          .select(
            "id, title, address, city, parking_type, category, total_slots, price_per_hour_paise, price_per_day_paise, amenities, latitude, longitude"
          )
          .eq("host_id", user.id)
          .in("status", ["draft", "pending_review"])
          .order("updated_at", { ascending: false })
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
      ]);
      if (!active) return;

      if (profileResult.error || listingResult.error) {
        setFormError(
          [profileResult.error?.message, listingResult.error?.message]
            .filter(Boolean)
            .join(" ")
        );
        setReady(true);
        return;
      }

      const listing: ListingRecord | null = listingResult.data;
      const amenities = isRecord(listing?.amenities) ? listing.amenities : {};
      const metadataCity =
        [user.user_metadata?.host_city, user.user_metadata?.city].find(
          (value): value is string =>
            typeof value === "string" && value.trim().length > 0
        ) ?? "";
      const metadataPhone =
        typeof user.user_metadata?.phone === "string"
          ? user.user_metadata.phone
          : "";
      const savedContactPhone = isRecord(amenities)
        ? amenities.contact_phone
        : null;
      const phone = formatIndianPhone(
        profileResult.data?.phone?.trim() ||
          (typeof savedContactPhone === "string" ? savedContactPhone : "") ||
          metadataPhone
      );
      const category = categoryValue(listing?.category ?? null);
      const storedDays = amenities.open_days;
      const openDays = Array.isArray(storedDays)
        ? storedDays.filter((day): day is string => typeof day === "string")
        : typeof storedDays === "string" && storedDays !== "All days"
          ? storedDays.split(",").map((day) => day.trim()).filter(Boolean)
          : [...DAYS];

      if (listing) setListingId(listing.id);
      setForm({
        name: listing?.title || "",
        category,
        address:
          listing?.address?.trim() ||
          (typeof user.user_metadata?.host_address === "string"
            ? user.user_metadata.host_address.trim()
            : "Phoenix Mall, Mumbai, MH"),
        city:
          listing?.city?.trim() || metadataCity.trim() || "Mumbai",
        slots: listing?.total_slots || 20,
        phone,
        instructions:
          typeof amenities.entry_instructions === "string"
            ? amenities.entry_instructions
            : "",
        openDays,
        open24Hours:
          typeof amenities.open_24_hours === "boolean"
            ? amenities.open_24_hours
            : true,
        hour: listing?.price_per_hour_paise
          ? String(Math.round(listing.price_per_hour_paise / 100))
          : "20",
        day: listing?.price_per_day_paise
          ? String(Math.round(listing.price_per_day_paise / 100))
          : "150",
        latitude: listing?.latitude ?? MUMBAI_COORDINATES.latitude,
        longitude: listing?.longitude ?? MUMBAI_COORDINATES.longitude,
      });

      if (listing) {
        const { data: photoRows, error: photoError } = await supabase
          .from("listing_photos")
          .select("photo_path")
          .eq("listing_id", listing.id)
          .order("sort_order", { ascending: true });
        if (!active) return;
        if (photoError) {
          setFormError(photoError.message);
          setReady(true);
          return;
        }
        setExistingPhotos(
          (photoRows ?? []).map(({ photo_path }) => ({
            path: photo_path,
            url: formatPhotoUrl(supabase, photo_path),
          }))
        );
      }
      setReady(true);
    }

    void loadListing();
    return () => {
      active = false;
    };
  }, [router]);

  function update<K extends keyof ParkingForm>(key: K, value: ParkingForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setFormError("");
  }

  function changePhotos(event: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? []);
    const error = selected.map(validatePhoto).find(Boolean);
    if (error) {
      setSelectedPhotos([]);
      setPhotosError(error);
      setFormError(error);
      event.target.value = "";
      return;
    }
    setSelectedPhotos(selected);
    setPhotosError("");
    setFormError("");
  }

  function useCurrentLocation() {
    if (!navigator.geolocation) {
      setForm((current) => ({
        ...current,
        address: "Phoenix Mall, Mumbai, MH",
        city: "Mumbai",
        ...MUMBAI_COORDINATES,
      }));
      setFormError("Location is unavailable. Using the Mumbai fallback location.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setForm((current) => ({
          ...current,
          address: `Current location (${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)})`,
          latitude: coords.latitude,
          longitude: coords.longitude,
        }));
        setFormError("");
      },
      () => {
        setForm((current) => ({
          ...current,
          address: "Phoenix Mall, Mumbai, MH",
          city: "Mumbai",
          ...MUMBAI_COORDINATES,
        }));
        setFormError("Location permission was unavailable. Using Mumbai instead.");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  function validate(requirePhotos: boolean) {
    if (!form.name.trim() && !form.address.trim()) {
      return "Enter a parking name or address.";
    }
    if (!form.address.trim()) return "Enter the parking address.";
    if (!form.phone.trim()) return "Enter a contact phone number.";
    if (!Number.isInteger(form.slots) || form.slots < 1) {
      return "Enter at least one parking slot.";
    }
    if (!form.hour || Number.parseInt(form.hour, 10) < 1) {
      return "Enter a valid hourly price.";
    }
    if (!form.day || Number.parseInt(form.day, 10) < 1) {
      return "Enter a valid daily price.";
    }
    if (form.openDays.length === 0) return "Choose at least one open day.";
    if (photosError) return photosError;
    if (requirePhotos && (selectedPhotos.length || existingPhotos.length) < 3) {
      return "Upload at least 3 parking photos to continue.";
    }
    return null;
  }

  async function persistListing(status: "draft" | "pending_review") {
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
      router.replace("/login?next=/host/onboarding/parking");
      return false;
    }

    const address = form.address.trim();
    const payload = {
      updated_at: new Date().toISOString(),
      address,
      city: form.city.trim() || "Mumbai",
      parking_type: parkingTypeFromMetadata(
        user.user_metadata?.host_kind,
        form.category
      ),
      category: form.category,
      title:
        form.name.trim() ||
        (address ? `${address.split(",")[0]} Parking` : "My Parking"),
      total_slots: form.slots > 0 ? form.slots : 20,
      price_per_hour_paise: (Number.parseInt(form.hour, 10) || 0) * 100,
      price_per_day_paise: (Number.parseInt(form.day, 10) || 0) * 100,
      vehicle_types: ["bike", "small_car", "suv"],
      amenities: {
        contact_phone: form.phone.trim(),
        entry_instructions: form.instructions.trim(),
        open_days: form.openDays,
        open_24_hours: form.open24Hours,
        latitude: form.latitude,
        longitude: form.longitude,
      },
      latitude: form.latitude,
      longitude: form.longitude,
      status,
    };

    let savedListingId = listingId;
    if (savedListingId) {
      const { data, error } = await supabase
        .from("listings")
        .update(payload)
        .eq("id", savedListingId)
        .eq("host_id", user.id)
        .select("id")
        .maybeSingle();
      if (error || !data) {
        setFormError(error?.message || "The parking listing could not be found.");
        setSaving(false);
        return false;
      }
      savedListingId = data.id;
    } else {
      const { data, error } = await supabase
        .from("listings")
        .insert({ ...payload, host_id: user.id })
        .select("id")
        .single();
      if (error || !data) {
        setFormError(error?.message || "The parking listing could not be saved.");
        setSaving(false);
        return false;
      }
      savedListingId = data.id;
      setListingId(savedListingId);
    }

    if (selectedPhotos.length > 0) {
      const uploadedPaths: string[] = [];
      const timestamp = Date.now();
      for (const [index, file] of selectedPhotos.entries()) {
        const safeName = file.name.replace(/[^\w.-]/g, "_") || "parking-photo";
        const path = `${user.id}/${timestamp + index}_${safeName}`;
        const { error } = await supabase.storage
          .from("listing-photos")
          .upload(path, file, {
            contentType: file.type,
            upsert: false,
          });
        if (error) {
          const { error: cleanupError } = uploadedPaths.length
            ? await supabase.storage.from("listing-photos").remove(uploadedPaths)
            : { error: null };
          setFormError(
            cleanupError
              ? `${error.message} Some uploaded photos could not be removed: ${cleanupError.message}`
              : error.message
          );
          setSaving(false);
          return false;
        }
        uploadedPaths.push(path);
      }

      const persistedListingId = savedListingId;
      if (!persistedListingId) {
        setFormError("The parking listing could not be found.");
        setSaving(false);
        return false;
      }
      const newRows = uploadedPaths.map((photo_path, sort_order) => ({
        listing_id: persistedListingId,
        photo_path,
        sort_order,
      }));
      const { error: insertError } = await supabase
        .from("listing_photos")
        .insert(newRows);
      if (insertError) {
        const { error: cleanupError } = await supabase.storage
          .from("listing-photos")
          .remove(uploadedPaths);
        setFormError(
          cleanupError
            ? `${insertError.message} Uploaded photos could not be removed: ${cleanupError.message}`
            : insertError.message
        );
        setSaving(false);
        return false;
      }

      const oldPaths = existingPhotos.map(({ path }) => path);
      if (oldPaths.length > 0) {
        const { error: deleteRowsError } = await supabase
          .from("listing_photos")
          .delete()
          .eq("listing_id", persistedListingId)
          .in("photo_path", oldPaths);
        if (deleteRowsError) {
          const { error: rowCleanupError } = await supabase
            .from("listing_photos")
            .delete()
            .eq("listing_id", persistedListingId)
            .in("photo_path", uploadedPaths);
          const { error: storageCleanupError } = await supabase.storage
            .from("listing-photos")
            .remove(uploadedPaths);
          const cleanupError = rowCleanupError || storageCleanupError;
          setFormError(
            cleanupError
              ? `${deleteRowsError.message} New photos could not be cleaned up: ${cleanupError.message}`
              : deleteRowsError.message
          );
          setSaving(false);
          return false;
        }

        const { error: removeStorageError } = await supabase.storage
          .from("listing-photos")
          .remove(oldPaths);
        if (removeStorageError) {
          setFormError(removeStorageError.message);
          setSaving(false);
          return false;
        }
      }
    }

    setSaving(false);
    return true;
  }

  async function saveForLater() {
    if (!ready || saving) return;
    if (photosError) {
      setFormError(photosError);
      return;
    }
    const saved = await persistListing("draft");
    if (saved) router.push("/host/status");
  }

  async function submitParking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = validate(true);
    if (validationError) {
      setFormError(validationError);
      return;
    }
    if (!ready || saving) return;
    const saved = await persistListing("draft");
    if (saved) router.push("/host/onboarding/review");
  }

  const displayedPhotoCount = selectedPhotos.length || existingPhotos.length;
  const hourlyEarnings = new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 2,
  }).format((Number.parseInt(form.hour, 10) || 0) * 0.9);
  const formDisabled = !ready || saving;

  return (
    <Screen17Shell
      activeStep={3}
      title="Parking details"
      subtitle="Tell us about your parking space"
      onBack={() => router.push("/host/onboarding/kyc")}
    >
      <form className={styles.parkingForm} noValidate onSubmit={(event) => void submitParking(event)}>
        <div className={styles.formField}>
          <label className={styles.fieldLabel} htmlFor="parking-name">Parking name</label>
          <input
            id="parking-name"
            className={styles.textInput}
            value={form.name}
            placeholder="e.g. Sharma Society Parking"
            onChange={(event) => update("name", event.target.value)}
            disabled={formDisabled}
          />
        </div>

        <fieldset className={styles.categoryField}>
          <legend className={styles.fieldLabel}>Place category</legend>
          <div className={styles.categoryChips}>
            {CATEGORIES.map(([value, label]) => (
              <button
                type="button"
                key={value}
                className={`${styles.categoryChip} ${form.category === value ? styles.categoryActive : ""}`}
                aria-pressed={form.category === value}
                onClick={() => update("category", value)}
                disabled={formDisabled}
              >
                {label}
              </button>
            ))}
          </div>
        </fieldset>

        <div className={styles.addressBlock}>
          <div className={styles.addressHeading}>
            <label className={styles.fieldLabel} htmlFor="parking-address">
              <Screen17Icon name="pin" size={18} />
              Address <span className={styles.required}>*</span>
            </label>
            <button className={styles.locationButton} type="button" onClick={useCurrentLocation} disabled={formDisabled}>
              ⌖ Use my current location
            </button>
          </div>
          <input
            id="parking-address"
            className={styles.textInput}
            value={form.address}
            onChange={(event) => update("address", event.target.value)}
            disabled={formDisabled}
            required
          />
          <Image
            className={styles.mapPreview}
            src="/images/map-strip.png"
            alt="Map preview showing the parking location"
            width={888}
            height={120}
          />
        </div>

        <div className={styles.twoColumns}>
          <div className={styles.formField}>
            <label className={styles.fieldLabel} htmlFor="parking-slots">
              <Screen17Icon name="car" size={18} />
              Total slots <span className={styles.required}>*</span>
            </label>
            <div className={styles.slotControl}>
              <button type="button" aria-label="Decrease total slots" onClick={() => update("slots", Math.max(1, form.slots - 1))} disabled={formDisabled}>−</button>
              <input
                id="parking-slots"
                inputMode="numeric"
                value={form.slots}
                onChange={(event) => update("slots", Number.parseInt(event.target.value, 10) || 0)}
                disabled={formDisabled}
              />
              <button type="button" aria-label="Increase total slots" onClick={() => update("slots", form.slots + 1)} disabled={formDisabled}>+</button>
            </div>
          </div>
          <div className={styles.formField}>
            <label className={styles.fieldLabel} htmlFor="contact-phone">
              <Screen17Icon name="phone" size={18} />
              Contact phone <span className={styles.required}>*</span>
            </label>
            <input
              id="contact-phone"
              className={styles.textInput}
              value={form.phone}
              placeholder="+91"
              onChange={(event) => update("phone", event.target.value)}
              disabled={formDisabled}
              required
            />
          </div>
        </div>

        <div className={styles.formField}>
          <label className={styles.fieldLabel} htmlFor="entry-instructions">
            <Screen17Icon name="pin" size={18} /> Entry instructions
          </label>
          <input
            id="entry-instructions"
            className={styles.textInput}
            value={form.instructions}
            placeholder="e.g. Gate 2, basement level 1"
            onChange={(event) => update("instructions", event.target.value)}
            disabled={formDisabled}
          />
        </div>

        <div className={styles.openDaysBlock}>
          <div className={styles.daysHeading}>
            <span className={styles.fieldLabel}>
              <Screen17Icon name="calendar" size={18} />
              Open days <span className={styles.required}>*</span>
            </span>
            <label className={styles.openAll}>
              <input
                type="checkbox"
                checked={form.open24Hours}
                onChange={(event) => update("open24Hours", event.target.checked)}
                disabled={formDisabled}
              />
              <span className={styles.switchTrack} />
              Open 24 hours
            </label>
          </div>
          <div className={styles.dayChips}>
            {DAYS.map((day) => {
              const selected = form.openDays.includes(day);
              return (
                <button
                  type="button"
                  key={day}
                  className={`${styles.dayChip} ${selected ? styles.daySelected : ""}`}
                  aria-pressed={selected}
                  onClick={() =>
                    update("openDays", selected
                      ? form.openDays.filter((value) => value !== day)
                      : DAYS.filter((value) => form.openDays.includes(value) || value === day))
                  }
                  disabled={formDisabled}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>

        <div className={styles.twoColumns}>
          <div className={styles.formField}>
            <label className={styles.fieldLabel} htmlFor="price-hour">
              <Screen17Icon name="rupee" size={18} />
              Price per hour <span className={styles.required}>*</span>
            </label>
            <div className={styles.priceInput}><span>₹</span><input id="price-hour" inputMode="numeric" value={form.hour} onChange={(event) => update("hour", event.target.value.replace(/\D/g, ""))} disabled={formDisabled} /></div>
          </div>
          <div className={styles.formField}>
            <label className={styles.fieldLabel} htmlFor="price-day">
              <Screen17Icon name="rupee" size={18} />
              Price per day <span className={styles.required}>*</span>
            </label>
            <div className={styles.priceInput}><span>₹</span><input id="price-day" inputMode="numeric" value={form.day} onChange={(event) => update("day", event.target.value.replace(/\D/g, ""))} disabled={formDisabled} /></div>
          </div>
        </div>

        <p className={styles.feeHint}>
          <span aria-hidden="true">ⓘ</span>
          You earn ₹ {hourlyEarnings} per hour after the 10% ParkEasy fee
        </p>

        <div className={styles.photosBlock}>
          <label className={styles.fieldLabel} htmlFor="parking-photos">
            <Screen17Icon name="camera" size={21} /> Parking Photos (3 or more) <span className={styles.required}>*</span>
          </label>
          <div className={styles.photosRow}>
            <label className={styles.uploadBox} htmlFor="parking-photos">
              <Screen17Icon name="camera" size={23} />
              <span>Upload photos<small>JPG or PNG, max 5 MB</small></span>
              <input
                id="parking-photos"
                type="file"
                accept="image/png,image/jpeg"
                multiple
                onChange={changePhotos}
                disabled={formDisabled}
              />
            </label>
            <span className={styles.photoCount}>{displayedPhotoCount} of 3 minimum</span>
          </div>
          {existingPhotos.length > 0 && selectedPhotos.length === 0 && (
            <div className={styles.photoPreviews}>
              {existingPhotos.map(({ path, url }) => (
                <Image key={path} src={url} alt="Uploaded parking photo" width={72} height={48} unoptimized />
              ))}
            </div>
          )}
          {selectedPhotos.length > 0 && <p className={styles.selectedPhotos}>{selectedPhotos.map(({ name }) => name).join(", ")}</p>}
        </div>

        {formError && <p className={styles.formError} role="alert">{formError}</p>}
        <button className={styles.primary} type="submit" disabled={formDisabled}>
          {saving ? "Saving..." : "Next"} <span aria-hidden="true">→</span>
        </button>
        <button className={styles.saveLink} type="button" onClick={() => void saveForLater()} disabled={formDisabled}>
          Save and continue later
        </button>
      </form>
    </Screen17Shell>
  );
}
