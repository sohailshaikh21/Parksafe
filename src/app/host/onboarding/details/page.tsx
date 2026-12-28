"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Icon, OnboardingShell } from "../OnboardingUI";
import styles from "../Onboarding.module.css";

function digitsOnly(value: string) {
  return value.replace(/\D/g, "").slice(0, 10);
}

function formatPhone(value: string) {
  return value.length > 5 ? `${value.slice(0, 5)} ${value.slice(5)}` : value;
}

export default function HostOnboardingDetailsPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [kind, setKind] = useState("Rental");
  const [city, setCity] = useState("Mumbai");
  const [profileLoading, setProfileLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      const supabase = createClient();
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (!active) return;

      if (authError || !user) {
        router.replace("/login?next=/host/onboarding/details");
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("full_name, phone")
        .eq("id", user.id)
        .maybeSingle();

      if (!active) return;

      if (error) {
        setFormError(error.message);
      } else {
        const metadataName = user.user_metadata?.full_name;
        const metadataPhone = user.user_metadata?.phone;
        const metaKind = user.user_metadata?.host_kind;
        const metaCity = user.user_metadata?.host_city;

        setName(
          data?.full_name?.trim() ||
            (typeof metadataName === "string" ? metadataName.trim() : "")
        );

        const savedPhone =
          data?.phone || (typeof metadataPhone === "string" ? metadataPhone : "");
        const normalizedPhone = digitsOnly(savedPhone);
        setPhone(
          normalizedPhone.length === 12 && normalizedPhone.startsWith("91")
            ? normalizedPhone.slice(2)
            : normalizedPhone
        );

        if (metaKind === "Rental" || metaKind === "Commercial") setKind(metaKind);
        if (typeof metaCity === "string" && metaCity.trim()) setCity(metaCity);
      }

      setProfileLoading(false);
    }

    void loadProfile();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function saveDetails(continueLater = false) {
    setAttempted(true);
    setFormError("");
    if (name.trim().length < 2 || !/^\d{10}$/.test(phone)) return;

    setSaving(true);
    const supabase = createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      setFormError(authError?.message || "Sign in to continue with host onboarding.");
      setSaving(false);
      router.replace("/login?next=/host/onboarding/details");
      return;
    }

    const { data, error } = await supabase
      .from("profiles")
      .update({ full_name: name.trim(), phone: `+91${phone}` })
      .eq("id", user.id)
      .select("id")
      .maybeSingle();

    if (error) {
      setFormError(error.message);
      setSaving(false);
      return;
    }

    if (!data) {
      setFormError("Your profile could not be found. Please try signing in again.");
      setSaving(false);
      return;
    }

    // Save Step 1 choices (kind + city) in auth metadata for Step 3 prefilling
    await supabase.auth.updateUser({
      data: {
        full_name: name.trim(),
        phone: `+91${phone}`,
        host_kind: kind,
        host_city: city,
      },
    });

    setSaving(false);
    router.push(continueLater ? "/host/status" : "/host/onboarding/kyc");
  }

  function submitDetails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void saveDetails();
  }

  return (
    <OnboardingShell
      activeStep={1}
      title="Your details"
      subtitle="Let us know about yourself"
      onBack={() => router.back()}
    >
      <form noValidate onSubmit={submitDetails}>
        {profileLoading && (
          <p className={styles.statusMessage}>Loading your details...</p>
        )}

        <div className={styles.detailsPanel}>
          <div className={styles.fieldRow}>
            <Icon name="user" />
            <label className={styles.field}>
              <b>
                Full name <em>*</em>
              </b>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Full name"
                autoComplete="name"
                disabled={profileLoading || saving}
              />
              {attempted && name.trim().length < 2 && (
                <small className={styles.error} role="alert">
                  Enter your full name.
                </small>
              )}
            </label>
          </div>

          <div className={styles.fieldRow}>
            <Icon name="phone" />
            <label className={styles.field}>
              <b>
                Phone number <em>*</em>
              </b>
              <div className={styles.phoneInput}>
                <strong>+91</strong>
                <input
                  value={formatPhone(phone)}
                  inputMode="numeric"
                  autoComplete="tel-national"
                  maxLength={11}
                  aria-label="10-digit phone number"
                  onChange={(event) => setPhone(digitsOnly(event.target.value))}
                  disabled={profileLoading || saving}
                />
              </div>
              {attempted && !/^\d{10}$/.test(phone) && (
                <small className={styles.error} role="alert">
                  Enter a valid 10-digit number.
                </small>
              )}
            </label>
          </div>

          <div className={styles.fieldRow}>
            <Icon name="car" />
            <div className={styles.field}>
              <b>
                Parking type <em>*</em>
              </b>
              <div className={styles.radioLine}>
                <label>
                  <input
                    type="radio"
                    name="parking-type"
                    checked={kind === "Rental"}
                    onChange={() => setKind("Rental")}
                    disabled={profileLoading || saving}
                  />
                  <span />
                  Rental
                </label>
                <label>
                  <input
                    type="radio"
                    name="parking-type"
                    checked={kind === "Commercial"}
                    onChange={() => setKind("Commercial")}
                    disabled={profileLoading || saving}
                  />
                  <span />
                  Commercial
                </label>
              </div>
            </div>
          </div>

          <div className={styles.parkingHint}>
            <Icon name="info" className={styles.infoIcon} />
            <span>
              Rental: small private space.
              <br />
              Commercial: mall, office or large lot.
            </span>
          </div>

          <div className={styles.fieldRow}>
            <Icon name="pin" />
            <label className={styles.field}>
              <b>
                City <em>*</em>
              </b>
              <select
                className={styles.citySelect}
                value={city}
                onChange={(event) => setCity(event.target.value)}
                disabled={profileLoading || saving}
              >
                <option>Mumbai</option>
                <option>Navi Mumbai</option>
                <option>Thane</option>
                <option>Pune</option>
              </select>
            </label>
          </div>
        </div>

        <button
          className={`${styles.primary} ${styles.next}`}
          type="submit"
          disabled={profileLoading || saving}
        >
          {saving ? "Saving..." : "Next"}{" "}
          <span>
            <Icon name="forward" />
          </span>
        </button>

        {formError && (
          <p className={styles.formError} role="alert">
            {formError}
          </p>
        )}

        <button
          className={styles.saveLink}
          type="button"
          disabled={profileLoading || saving}
          onClick={() => void saveDetails(true)}
        >
          Save and continue later
        </button>
      </form>
    </OnboardingShell>
  );
}