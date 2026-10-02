"use client";

import { useState } from "react";
import { Check, Shield } from "lucide-react";

type Props = {
  onConsent: (isPublic: boolean) => void;
  onDecline: () => void;
};

export default function PrivacyConsentModal({ onConsent, onDecline }: Props) {
  const [allowPublic, setAllowPublic] = useState(false);
  const [agreed, setAgreed] = useState(false);

  return (
    <div className="p-6">
      <div className="flex justify-center mb-6">
        <div className="bg-primary-100 p-3 rounded-full">
          <Shield className="h-8 w-8 text-primary-600" />
        </div>
      </div>

      <h2 className="text-xl text-center mb-4">Allow access to be publicly viewed?</h2>
      <p className="text-gray-600 text-center mb-6 leading-relaxed">
        Other than your recording, no personal information will be shared unless specified otherwise. Your laugh is
        displayed anonymously. Once a laugh is public, only the site owner can remove it.
      </p>

      <Checkbox checked={allowPublic} onChange={setAllowPublic} color="primary" className="mb-6 p-3">
        <span className="text-gray-700 font-medium">Yes, allow my laugh to be publicly viewed</span>
      </Checkbox>

      <div className="mb-6 p-4 bg-gray-50 rounded-lg border">
        <Checkbox checked={agreed} onChange={setAgreed} color="green">
          <span className="text-gray-700 text-sm leading-relaxed">
            I agree that I have recorded laughter and not something else, such as offensive language or hate.
          </span>
        </Checkbox>
      </div>

      <div className="flex gap-3">
        <button onClick={onDecline} className="flex-1 btn btn-outline">
          No thanks!
        </button>
        <button onClick={() => onConsent(allowPublic)} disabled={!agreed} className="flex-1 btn btn-primary">
          Continue
        </button>
      </div>
      <p className="text-xs text-gray-500 text-center mt-4">
        &quot;No thanks!&quot; keeps your laugh private, only in &quot;Your Laughs!&quot;.
      </p>
    </div>
  );
}

export function Checkbox({
  checked,
  onChange,
  color,
  className = "",
  disabled,
  children,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  color: "primary" | "green" | "blue";
  className?: string;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  const on = { primary: "bg-primary-500 border-primary-500", green: "bg-green-500 border-green-500", blue: "bg-blue-500 border-blue-500" }[color];
  return (
    <label className={`flex items-start gap-3 cursor-pointer rounded-lg hover:bg-gray-50 transition-colors ${disabled ? "opacity-50 pointer-events-none" : ""} ${className}`}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" disabled={disabled} />
      <span
        className={`mt-0.5 w-5 h-5 shrink-0 border-2 rounded flex items-center justify-center transition-all duration-200 peer-focus-visible:ring-2 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-primary-400 ${
          checked ? on : "border-gray-300 bg-white"
        }`}
      >
        {checked && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
      </span>
      {children}
    </label>
  );
}
