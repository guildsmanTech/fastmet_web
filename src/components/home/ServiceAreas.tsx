import CTAButton from "@/components/CTAButton";
import PageContainer from "@/components/PageContainer";
import {useServiceAreas} from "@/hooks/useServiceAreas";
import {ArrowUpRight} from "lucide-react";

export default function ServiceAreas() {
  const {areas, isPending, isError} = useServiceAreas();

  return (
    <section
      id="service-areas"
      className="w-full px-3 py-10 scroll-mt-24 md:px-0"
    >
      <PageContainer className="flex flex-col gap-8">
        <div className="mt-10">
          <div className="flex flex-col justify-between gap-4 mb-10 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="text-sm font-bold uppercase tracking-[0.16em] text-primary">
                  Where we pick up
                </span>
              </div>

              <h3 className="text-4xl sm:text-5xl font-bold leading-[1.15] tracking-tight text-slate-950">
                Greater Manila
                <br />
                <span className="text-primary">service areas</span>
              </h3>

              <p className="max-w-xl mt-3 text-sm leading-relaxed text-slate-500 sm:text-base">
                We currently accept pickups across Metro Manila and selected
                nearby cities and municipalities.
              </p>
            </div>
          </div>

          {isPending && (
            <div className="h-48 animate-pulse rounded-xl bg-slate-100" />
          )}
          {isError && (
            <p className="p-6 text-sm border rounded-xl border-slate-200 text-slate-500">
              We couldn&apos;t load our service areas right now. Use the fare
              check below to see if your pickup is covered.
            </p>
          )}
          {areas.length > 0 && (
            <div className="grid gap-px overflow-hidden border rounded-xl border-slate-200 bg-slate-200 sm:grid-cols-2 lg:grid-cols-6">
              {areas.map((area) => {
                // 4. Treat any long list as "wide": it spans 2 grid columns on sm and lg.
                //    Full class strings are written out so Tailwind can detect them.
                const isWide = area.locations.length > 10;

                return (
                  <div
                    key={area.id}
                    className={`bg-white p-6 ${isWide ? "sm:col-span-2 lg:col-span-2" : "lg:col-span-1"}`}
                  >
                    {/* 5. Name + count as plain text, no pill */}
                    <div className="flex items-baseline justify-between gap-3 mb-4">
                      <h4 className="text-sm font-semibold text-slate-900">
                        {area.name}
                      </h4>
                    </div>

                    {/* 6. Plain list. Wide cells split into 2 columns with CSS columns,
                     which fills top-to-bottom so alphabetical order stays readable.
                     break-inside-avoid stops an item from splitting across columns. */}
                    <ul
                      className={`text-sm text-slate-600 ${isWide ? "columns-2 gap-6" : ""}`}
                    >
                      {area.locations.map((location) => (
                        <li
                          key={location}
                          className="py-1 leading-6 break-inside-avoid"
                        >
                          {location}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* CTA */}
        <div className="flex flex-col items-start justify-between gap-6 mt-16 rounded-2xl bg-secondary p-7 sm:flex-row sm:items-center sm:p-10">
          <div>
            <h3 className="text-xl font-bold text-white sm:text-2xl">
              Planning a delivery?
            </h3>
            <p className="max-w-lg mt-2 text-sm leading-relaxed text-slate-400">
              Check your delivery fare and see if your route is covered by
              FastMet.
            </p>
          </div>
          <CTAButton
            variant="primary"
            className="px-6 py-3.5 text-sm font-semibold transition-colors hover:bg-primary/90"
            to="/get-a-quote"
          >
            Check your delivery fare
            <ArrowUpRight className="w-4 h-4" />
          </CTAButton>
        </div>

        {/* Supporting Note */}
        <p className="max-w-3xl mx-auto mt-6 text-xs leading-relaxed text-center text-slate-400">
          Delivery availability depends on pickup location, destination, vehicle
          type, cargo requirements, route accessibility, and partner-driver
          availability.
        </p>
      </PageContainer>
    </section>
  );
}
