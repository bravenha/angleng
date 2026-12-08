import { getSiteConfig } from "@/lib/supabase/queries";
import { UnlockForm } from "@/components/story/UnlockForm";

export const dynamic = "force-dynamic";

export default async function UnlockPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const config = await getSiteConfig();

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#3D1F26] px-6 py-16 text-[#F8F5F0]">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 25% 25%, rgba(201,155,155,0.25), transparent 50%), radial-gradient(circle at 80% 75%, rgba(84,46,54,0.9), #241115 75%)",
        }}
      />

      <div className="relative z-10 w-full max-w-md rounded-3xl border border-[#F8F5F0]/15 bg-[#F8F5F0]/[0.06] p-8 text-center shadow-2xl backdrop-blur-md sm:p-10">
        <p className="text-[11px] font-medium tracking-[0.32em] text-[#C99B9B] uppercase">
          {config.general.site_title}
        </p>
        <h1 className="mt-4 font-serif text-4xl font-light text-[#F8F5F0]">
          {config.visitor_gate.title ||
            `For ${config.general.partner_one} & ${config.general.partner_two} Only`}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#E9E0D5]/80">
          {config.visitor_gate.subtitle ||
            "Enter our private passcode to open the story."}
        </p>

        <UnlockForm
          nextPath={params.next || "/"}
          hint={config.visitor_gate.hint}
        />
      </div>
    </main>
  );
}
