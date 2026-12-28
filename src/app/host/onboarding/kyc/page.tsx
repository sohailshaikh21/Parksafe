"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Icon, OnboardingShell, UploadBox, validateDocument } from "../OnboardingUI";
import styles from "../Onboarding.module.css";

type DocumentField = { file: File | null; error: string };

const ID_PROOF_TYPES = ["PAN", "Driving licence", "Passport", "Voter ID"] as const;

export default function HostOnboardingKycPage() {
  const router = useRouter();
  const [idProofType, setIdProofType] = useState("");
  const [idDocument, setIdDocument] = useState<DocumentField>({ file: null, error: "" });
  const [ownershipDocument, setOwnershipDocument] = useState<DocumentField>({ file: null, error: "" });
  const [upi, setUpi] = useState("");
  const [attempted, setAttempted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const validUpi = /^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(upi.trim());

  async function submitKyc(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAttempted(true);
    setFormError("");

    if (!idProofType || !idDocument.file || !validUpi) return;

    const idErr = validateDocument(idDocument.file);
    if (idErr) {
      setIdDocument({ file: null, error: idErr });
      return;
    }

    if (ownershipDocument.file) {
      const ownErr = validateDocument(ownershipDocument.file);
      if (ownErr) {
        setOwnershipDocument({ file: null, error: ownErr });
        return;
      }
    }

    setSaving(true);
    const supabase = createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      setFormError(authError?.message || "Sign in to continue with host onboarding.");
      setSaving(false);
      router.replace("/login?next=/host/onboarding/kyc");
      return;
    }

    const stamp = Date.now();
    const idName = idDocument.file.name.replace(/[^\w.-]/g, "_");
    const idPath = `${user.id}/id_${stamp}_${idName}`;

    const { error: idUploadError } = await supabase.storage
      .from("kyc")
      .upload(idPath, idDocument.file, {
        contentType: idDocument.file.type,
        upsert: false,
      });

    if (idUploadError) {
      setFormError(idUploadError.message);
      setSaving(false);
      return;
    }

    let ownershipPath: string | null = null;
    if (ownershipDocument.file) {
      const ownName = ownershipDocument.file.name.replace(/[^\w.-]/g, "_");
      const ownPath = `${user.id}/ownership_${stamp}_${ownName}`;
      const { error: ownUploadError } = await supabase.storage
        .from("kyc")
        .upload(ownPath, ownershipDocument.file, {
          contentType: ownershipDocument.file.type,
          upsert: false,
        });

      if (ownUploadError) {
        await supabase.storage.from("kyc").remove([idPath]);
        setFormError(ownUploadError.message);
        setSaving(false);
        return;
      }
      ownershipPath = ownPath;
    }

    const { error: insertError } = await supabase.from("kyc_requests").insert({
      user_id: user.id,
      id_proof_type: idProofType,
      document_path: idPath,
      ownership_proof_path: ownershipPath,
      payout_upi_id: upi.trim(),
      status: "pending",
    });

    if (insertError) {
      const toRemove = ownershipPath ? [idPath, ownershipPath] : [idPath];
      await supabase.storage.from("kyc").remove(toRemove);
      setFormError(insertError.message);
      setSaving(false);
      return;
    }

    router.push("/host/onboarding/parking");
  }

  function saveForLater() {
    router.push("/host/status");
  }

  return (
    <OnboardingShell
      activeStep={2}
      title="KYC"
      subtitle="Upload your documents for verification"
      onBack={() => router.push("/host/onboarding/details")}
    >
      <form className={styles.kycForm} noValidate onSubmit={(e) => void submitKyc(e)}>
        <label className={styles.upiLabel} htmlFor="idProofType">
          ID proof type <em>*</em>
        </label>
        <select
          id="idProofType"
          className={styles.citySelect}
          value={idProofType}
          onChange={(e) => setIdProofType(e.target.value)}
          disabled={saving}
          aria-label="Select ID proof type"
        >
          <option value="">Select ID proof type</option>
          {ID_PROOF_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        {attempted && !idProofType && (
          <small className={styles.error} role="alert">
            Select an ID proof type.
          </small>
        )}

        <UploadBox
          id="idproof"
          title="ID Proof"
          description={
            <>
              Upload a government ID
              <br />
              (PAN, Driving licence,
              <br />
              Passport or Voter ID)
            </>
          }
          fileName={idDocument.file?.name || ""}
          error={idDocument.error}
          onChange={(file, error) => setIdDocument({ file, error })}
        />
        {attempted && !idDocument.file && !idDocument.error && (
          <small className={styles.error} role="alert">
            Upload your ID proof document.
          </small>
        )}

        <UploadBox
          id="ownership"
          title="Ownership proof or NOC"
          description={
            <>
              Upload ownership proof or NOC
              <br />
              (Electricity bill, property tax receipt,
              <br />
              rent agreement or society NOC)
            </>
          }
          fileName={ownershipDocument.file?.name || ""}
          error={ownershipDocument.error}
          onChange={(file, error) => setOwnershipDocument({ file, error })}
        />

        <label className={styles.upiLabel} htmlFor="upi">
          Payout UPI ID <em>*</em>
        </label>
        <div className={styles.upiInput}>
          <b>UPI›</b>
          <input
            id="upi"
            value={upi}
            onChange={(e) => setUpi(e.target.value)}
            placeholder="e.g. rohan@okaxis"
            disabled={saving}
          />
        </div>
        {attempted && !validUpi && (
          <small className={styles.error} role="alert">
            Enter a valid UPI ID.
          </small>
        )}

        <div className={styles.privacy}>
          <Icon name="info" className={styles.privacyIcon} />
          <span>
            Your documents are private and
            <br />
            used only for verification.
          </span>
        </div>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.outline}
            onClick={() => router.push("/host/onboarding/details")}
            disabled={saving}
          >
            <Icon name="previous" />
            Back
          </button>
          <button className={styles.primary} type="submit" disabled={saving}>
            {saving ? "Uploading..." : "Next"}{" "}
            <span>
              <Icon name="forward" />
            </span>
          </button>
        </div>

        {formError && (
          <p className={styles.formError} role="alert">
            {formError}
          </p>
        )}

        <button
          className={styles.saveLink}
          type="button"
          onClick={saveForLater}
          disabled={saving}
        >
          Save and continue later
        </button>
      </form>
    </OnboardingShell>
  );
}