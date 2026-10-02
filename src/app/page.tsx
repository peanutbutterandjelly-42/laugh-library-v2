import LaughGallery from "@/components/LaughGallery";

export default function Home() {
  return (
    <>
      <section className="bg-gradient-to-b from-primary-400 to-primary-600 text-white py-16 px-4 text-center">
        <h1 className="text-4xl md:text-5xl mb-4">The Laugh Library</h1>
        <p className="text-xl max-w-3xl mx-auto">
          The universal echo for happiness. Laughter can bridge gaps in times of conflict and bring even the most
          different of people closer together.
        </p>
      </section>

      <section className="pt-8">
        <div className="container mx-auto px-4 mb-6 text-center">
          <h2 className="text-3xl md:text-4xl text-gray-800">Gallery of Laughs</h2>
          <p className="text-gray-600 mt-2">Discover laughs from around the world</p>
        </div>
        <LaughGallery />
      </section>
    </>
  );
}
