"use client";

import { useState } from "react";
import { AlertTriangle, Globe, Loader, MapPin, Shield } from "lucide-react";
import { Checkbox } from "./PrivacyConsentModal";

export type LocationData = {
  latitude: number;
  longitude: number;
  country: string | null;
};

type Props = {
  onConsent: (location: LocationData) => void;
  onSkip: () => void;
};

function locationErrorMessage(err: unknown): string {
  const code = (err as GeolocationPositionError | undefined)?.code;
  if (code === 1) {
    return "Location access was denied. Click the location icon in your browser's address bar to allow it (on a Mac, also check System Settings → Privacy & Security → Location Services), then try again.";
  }
  if (code === 2) return "Your location isn't available right now. Please check your device's location settings.";
  if (code === 3) return "Finding your location took too long. Please try again.";
  return "Could not get your location. You can try again or skip this step.";
}

export default function LocationConsentModal({ onConsent, onSkip }: Props) {
  const [allow, setAllow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  async function handleContinue() {
    setBusy(true);
    setError(null);
    setPreview(null);
    try {
      if (!navigator.geolocation) throw new Error("unsupported");
      const position = await new Promise<GeolocationPosition>((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 15000, maximumAge: 600000 })
      );

      // Round to whole degrees (~100 km) so no one's exact location is ever saved
      const latitude = Math.round(position.coords.latitude);
      const longitude = Math.round(position.coords.longitude);

      let country: string | null = null;
      try {
        const res = await fetch(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${position.coords.latitude}&longitude=${position.coords.longitude}&localityLanguage=en`
        );
        if (res.ok) {
          const data = await res.json();
          country = data.countryName || null;
        }
      } catch {
        // Country name is a nice-to-have; the pin still works without it
      }

      setPreview(country ?? "Location detected");
      await new Promise((r) => setTimeout(r, 800));
      onConsent({ latitude, longitude, country });
    } catch (err) {
      setError(locationErrorMessage(err));
      setBusy(false);
    }
  }

  return (
    <div className="p-6">
      <div className="flex justify-center mb-6">
        <div className="bg-blue-100 p-3 rounded-full">
          {busy ? <Loader className="h-8 w-8 text-blue-600 animate-spin" /> : <MapPin className="h-8 w-8 text-blue-600" />}
        </div>
      </div>

      <h2 className="text-xl text-center mb-4">Add your laugh to the world map!</h2>
      <p className="text-gray-600 text-center mb-6 leading-relaxed">
        Enable location access to show your laugh on our global map.
      </p>

      <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
        <Shield className="h-5 w-5 text-green-600 mt-0.5 shrink-0" />
        <div className="text-sm">
          <p className="text-green-800 font-medium mb-1">We respect your privacy.</p>
          <p className="text-green-700">
            Only your country is shown, and your location is rounded to a wide area before it&apos;s saved. Your audio
            is <strong>not</strong> shared in the &quot;Map&quot; section!
          </p>
        </div>
      </div>

      {preview && (
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-center gap-3">
          <Globe className="h-5 w-5 text-blue-600" />
          <div className="text-sm">
            <p className="text-blue-800 font-medium">Location detected:</p>
            <p className="text-blue-700">{preview}</p>
          </div>
        </div>
      )}

      <Checkbox checked={allow} onChange={setAllow} color="blue" disabled={busy} className="mb-6 p-3">
        <span className="text-gray-700 font-medium">Yes, show my laugh on the world map</span>
      </Checkbox>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 text-red-600 mt-0.5 shrink-0" />
          <div className="text-sm">
            <p className="text-red-700 font-medium mb-1">Location Error</p>
            <p className="text-red-600">{error}</p>
          </div>
        </div>
      )}

      <div className="flex gap-3">
        <button onClick={onSkip} disabled={busy} className="flex-1 btn btn-outline">
          Skip Location
        </button>
        <button onClick={handleContinue} disabled={busy || !allow} className="flex-1 btn btn-primary">
          {busy ? (
            <span className="flex items-center justify-center gap-2">
              <Loader className="h-4 w-4 animate-spin" />
              Getting Location...
            </span>
          ) : (
            "Continue"
          )}
        </button>
      </div>

      <p className="text-xs text-gray-500 text-center mt-4">
        This step is completely optional. You can always upload laughs without sharing location.
      </p>
      {allow && !busy && (
        <p className="text-xs text-blue-600 text-center mt-1">
          💡 Your browser will ask for location permission when you click Continue
        </p>
      )}
    </div>
  );
}
