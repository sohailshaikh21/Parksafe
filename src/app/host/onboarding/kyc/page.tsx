"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Icon, OnboardingShell, UploadBox, validateDocument } from "../OnboardingUI";
import styles from "../Onboarding.module.css";

type DocumentField = { file: File | null; error: string };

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
    const fileError = validateDocument(idDocument.file);
    if (fileError) {
      setIdDocument({ file: null, error: fileError });
      return;
    }

    setSaving(true);
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      setFormError(authError?.message || "Sign in to continue with host onboarding.");
      setSaving(false);
      return;
    }

    const safeFilename = idDocument.file.name.replace(/[^\w.-]/g, "_");
    const documentPath = `${user.id}/${safeFilename}`;
    const { error: uploadError } = await supabase.storage
      .from("kyc")
      .upload(documentPath, idDocument.file, { contentType: idDocument.file.type, upsert: false });

    if (uploadError) {
      setFormError(uploadError.message);
      setSaving(false);
      return;
    }

    const { error: insertError } = await supabase.from("kyc_requests").insert({
      user_id: user.id,
      id_proof_type: idProofType,
      document_path: documentPath,
      status: "pending",
    });

    if (insertError) {
      const { error: cleanupError } = await supabase.storage.from("kyc").remove([documentPath]);
      setFormError(cleanupError
        ? `${insertError.message} The uploaded file could not be removed: ${cleanupError.message}`
        : insertError.message);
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
      <form className={styles.kycForm} noValidate onSubmit={(event) => void submitKyc(event)}>
        <label className={styles.idTypeLabel} htmlFor="id-proof-type">ID proof type *</label>
        <select
          id="id-proof-type"
          className={styles.idType}
          value={idProofType}
          onChange={(event) => setIdProofType(event.target.value)}
          disabled={saving}
        >
          <option value="">Select ID proof type</option>
          <option value="PAN">PAN</option>
          <option value="Driving licence">Driving licence</option>
          <option value="Passport">Passport</option>
          <option value="Voter ID">Voter ID</option>
        </select>
        {attempted && !idProofType && <small className={styles.error} role="alert">Choose an ID proof type.</small>}
        <UploadBox
          id="idproof"
          title="ID Proof"
          description={<>Upload a government ID<br />(PAN, Driving licence,<br />Passport or Voter ID)</>}
          fileName={idDocument.file?.name || ""}
          error={idDocument.error}
          onChange={(file, error) => setIdDocument({ file, error })}
        />
        {attempted && !idDocument.file && !idDocument.error && <small className={styles.error} role="alert">Upload your ID proof document.</small>}
        <UploadBox
          id="ownership"
          title="Ownership proof or NOC"
          description={<>Upload ownership proof or NOC<br />(Electricity bill, property tax receipt,<br />rent agreement or society NOC)</>}
          fileName={ownershipDocument.file?.name || ""}
          error={ownershipDocument.error}
          onChange={(file, error) => setOwnershipDocument({ file, error })}
        />
        <label className={styles.upiLabel} htmlFor="upi">Payout UPI ID <em>*</em></label>
        <div className={styles.upiInput}>
          <b>UPI›</b>
          <input id="upi" value={upi} onChange={(event) => setUpi(event.target.value)} placeholder="e.g. rohan@okaxis" disabled={saving} />
        </div>
        {attempted && !validUpi && <small className={styles.error} role="alert">Enter a valid UPI ID.</small>}
        <div className={styles.privacy}>
          <Icon name="info" className={styles.privacyIcon} />
          <span>Your documents are private and<br />used only for verification.</span>
        </div>
        <div className={styles.actions}>
          <button type="button" className={styles.outline} onClick={() => router.push("/host/onboarding/details")} disabled={saving}>← &nbsp;Back</button>
          <button className={styles.primary} type="submit" disabled={saving}>
            {saving ? "Uploading..." : "Next"} <span>⟶</span>
          </button>
        </div>
        {formError && <p className={styles.formError} role="alert">{formError}</p>}
        <button className={styles.saveLink} type="button" onClick={saveForLater} disabled={saving}>Save and continue later</button>
      </form>
    </OnboardingShell>
  );
}
