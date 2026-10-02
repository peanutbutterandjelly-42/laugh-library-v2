import { Mail } from "lucide-react";

const CONTACT_EMAIL = "janethefrayne@gmail.com";

// Opens Gmail's compose window with the recipient and subject filled in
export const GMAIL_COMPOSE_URL = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
  CONTACT_EMAIL
)}&su=${encodeURIComponent("About The Laugh Library :D")}`;

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white py-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4">The Laugh Library</h3>
            <p className="text-gray-300">
              Collecting the sounds of joy from around the world, one laugh at a time.
            </p>
          </div>

          <div>
            <h3 className="text-xl font-bold mb-4">Connect</h3>
            <a
              href={GMAIL_COMPOSE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex text-gray-300 hover:text-white transition-colors p-2 -ml-2 rounded-lg hover:bg-gray-800"
              aria-label={`Email ${CONTACT_EMAIL} (opens Gmail)`}
            >
              <Mail className="h-6 w-6" />
            </a>
          </div>

          <div>
            <h3 className="text-xl font-bold mb-4">About</h3>
            <p className="text-gray-300">Created for the World&apos;s Largest Hackathon 2025</p>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
          <p>&copy; {new Date().getFullYear()} The Laugh Library. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
