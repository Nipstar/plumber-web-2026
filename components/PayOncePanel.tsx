import Link from 'next/link';
import { ONE_OFF_BUILDS } from '@/lib/pricing';

/** One-off build offer shown under the monthly pricing cards on the homepage. */
export default function PayOncePanel() {
  return (
    <div id="pay-once" className="mt-12 max-w-6xl mx-auto scroll-mt-28 rounded-2xl border-2 border-amber bg-amber/10 p-6 sm:p-8 lg:p-10 shadow-xl">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-2 text-center lg:text-left">
          <div className="inline-block bg-navy-dark text-amber text-xs font-bold uppercase tracking-wider py-1.5 px-4 rounded-full mb-4">
            No monthly fee to us
          </div>
          <h3 className="text-3xl font-display font-bold text-navy-dark mb-3">Prefer to pay once?</h3>
          <p className="text-slate-blue leading-relaxed mb-4">
            Get a professional website at one fixed price. Half to start, half on launch, and it&rsquo;s yours once the final payment clears. You pay for your own hosting and domain.
          </p>
          <Link href="/plumber-website-design-packages/#one-off-builds" className="font-bold text-navy-dark underline underline-offset-4 decoration-amber decoration-2 hover:text-slate-blue transition-colors">
            Compare monthly and one-off →
          </Link>
        </div>

        <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-6">
          {ONE_OFF_BUILDS.map(build => (
            <div key={build.slug} className="flex flex-col bg-white rounded-2xl border border-slate-blue/10 shadow-md p-6 text-left">
              <h4 className="text-xl font-display font-bold text-navy-dark mb-1">{build.name}</h4>
              <p className="flex items-baseline gap-2 mb-3">
                <span className="text-4xl font-display font-bold text-navy-dark">{build.price}</span>
                <span className="text-sm text-slate-blue">one-off</span>
              </p>
              <p className="text-sm font-bold text-navy-dark mb-1">{build.features[0]}</p>
              <p className="text-sm text-slate-blue leading-relaxed mb-6 flex-1">{build.summary}</p>
              <Link href={`/contact/?package=${build.slug}`} className="py-3 px-4 rounded-xl bg-navy-dark text-white font-bold text-center shadow-md hover:bg-navy-card hover:-translate-y-0.5 transition-all">
                Choose {build.name}
              </Link>
            </div>
          ))}
          <div className="sm:col-span-2 flex flex-col sm:flex-row items-center justify-between gap-4 bg-navy-dark rounded-2xl shadow-md p-6 text-center sm:text-left">
            <div>
              <h4 className="text-xl font-display font-bold text-white mb-1">Need more?</h4>
              <p className="text-sm text-white/70">More pages or something different? Tell us what you need and we&rsquo;ll price it up.</p>
            </div>
            <Link href="/contact/" className="w-full sm:w-auto flex-shrink-0 py-3 px-6 rounded-xl bg-amber text-navy-dark font-bold text-center shadow-md hover:bg-white transition-all">
              Contact us for a quote
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
