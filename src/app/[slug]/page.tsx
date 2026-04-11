import { notFound } from "next/navigation";
import Link from "next/link";
import { getPublicProfile, NotFoundError } from "@/server/services/booking.service";
import { BookingFlow } from "@/components/booking/BookingFlow";
import { CalendarCheck, MapPin } from "lucide-react";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  try {
    const profile = await getPublicProfile(slug);
    return {
      title: `Réserver avec ${profile.name} — BookMe`,
      description: profile.bio ?? `Réservez en ligne avec ${profile.name}.`,
    };
  } catch {
    return { title: "BookMe" };
  }
}

export default async function PublicBookingPage({ params }: Props) {
  const { slug } = await params;

  let profile;
  try {
    profile = await getPublicProfile(slug);
  } catch (err) {
    if (err instanceof NotFoundError) notFound();
    throw err;
  }

  const initials = profile.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Navbar minimal */}
      <div className="bg-white border-b border-gray-100 px-4 h-12 flex items-center justify-center">
        <Link href="/" className="flex items-center gap-1.5">
          <div className="size-5 rounded-md bg-indigo-600 flex items-center justify-center">
            <CalendarCheck className="size-3 text-white" />
          </div>
          <span className="text-sm font-bold text-gray-900">BookMe</span>
        </Link>
      </div>

      {/* Profile header */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center gap-4">
            <div className="size-16 rounded-2xl bg-indigo-100 flex items-center justify-center shrink-0 text-indigo-700 font-bold text-xl overflow-hidden">
              {profile.photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.photoUrl}
                  alt={profile.name}
                  className="size-full object-cover"
                />
              ) : (
                initials
              )}
            </div>

            <div>
              <h1 className="text-xl font-bold text-gray-900 leading-tight">{profile.name}</h1>
              {profile.category && (
                <p className="flex items-center gap-1 text-sm text-gray-400 mt-0.5">
                  <MapPin className="size-3.5" />
                  {profile.category}
                </p>
              )}
              {profile.bio && (
                <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                  {profile.bio}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Booking flow */}
      <div className="max-w-4xl mx-auto px-4 pt-6">
        <BookingFlow profile={profile} />
      </div>

      {/* Footer */}
      <div className="text-center py-8 text-xs text-gray-400">
        Propulsé par{" "}
        <Link href="/" className="font-semibold text-gray-600 hover:text-indigo-600 transition-colors">
          BookMe
        </Link>
      </div>
    </main>
  );
}
