import { useEffect, useState } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

interface AdRow {
  ad_id: string;
  ad_name: string;
  campaign_name: string;
  spend: number;
  revenue: number;
  roas: number;
  cpa: number;
  ctr: number;
  decision: string;
  tier: "winner" | "neutral" | "dead";
}

interface CreativeData {
  lander_headline: string;
  lander_subheadline: string;
  bullet_benefits: string[];
  ad_variations: {
    angle_name: string;
    hook: string;
    primary_text: string;
    headline: string;
    cta: string;
    image_prompt: string;
  }[];
}

export default function App() {
  const [ads, setAds] = useState<AdRow[]>([]);
  const [scaledIds, setScaledIds] = useState<Record<string, boolean>>({});
  const [productName, setProductName] = useState("HydraCore Electrolytes");
  const [productPitch, setProductPitch] = useState("Zero-sugar hydration sticks with 1000mg sodium + magnesium. 30% off starter bundle.");
  const [audience, setAudience] = useState("Runners, gym-goers, and busy professionals");
  const [creative, setCreative] = useState<CreativeData | null>(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [publishedUrl, setPublishedUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${API_BASE}/api/meta/ads/`)
      .then((r) => r.json())
      .then((d) => setAds(d.ads || []))
      .catch(() => setError("Could not reach backend API."));
  }, []);

  async function handleGenerate() {
    setLoadingAI(true);
    setError(null);
    setPublishedUrl(null);
    try {
      const res = await fetch(`${API_BASE}/api/ai/creatives/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product_name: productName, product_pitch: productPitch, target_audience: audience }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate creatives");
      setCreative(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoadingAI(false);
    }
  }

  async function handlePublishShopify() {
    if (!creative) return;
    setPublishing(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/api/shopify/lander/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `${productName} - Offer Lander`,
          headline: creative.lander_headline,
          subheadline: creative.lander_subheadline,
          bullets: creative.bullet_benefits,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Shopify publish failed");
      setPublishedUrl(data.live_url);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setPublishing(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-6 md:p-10">
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">AdPulse DTC — Internal Growth OS</h1>
            <p className="text-sm text-slate-500">Meta Marketing API v27.0 • Gemini 2.5 Creative Pipeline • Shopify GraphQL Lander Publisher</p>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
            Live API Connected
          </span>
        </header>

        {error && (
          <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-lg font-semibold mb-1">1. Meta Ad Performance & Winner Scaling</h2>
          <p className="text-xs text-slate-500 mb-4">Automated media-buying rules (Target ROAS ≥ 2.8x, Max CPA ≤ $28)</p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-slate-500 text-xs uppercase">
                <tr>
                  <th className="py-2">Ad Creative</th>
                  <th className="py-2">Spend</th>
                  <th className="py-2">ROAS</th>
                  <th className="py-2">CPA</th>
                  <th className="py-2">CTR</th>
                  <th className="py-2">Rule Signal</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ads.map((ad) => (
                  <tr key={ad.ad_id}>
                    <td className="py-3 font-medium">
                      {ad.ad_name}
                      <div className="text-xs text-slate-400">{ad.campaign_name}</div>
                    </td>
                    <td className="py-3">${ad.spend.toLocaleString()}</td>
                    <td className="py-3 font-semibold">{ad.roas}x</td>
                    <td className="py-3">${ad.cpa}</td>
                    <td className="py-3">{ad.ctr}%</td>
                    <td className="py-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          ad.tier === "winner"
                            ? "bg-emerald-100 text-emerald-800"
                            : ad.tier === "dead"
                            ? "bg-rose-100 text-rose-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {ad.decision}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => setScaledIds((p) => ({ ...p, [ad.ad_id]: !p[ad.ad_id] }))}
                        className="px-3 py-1 rounded-md text-xs font-medium bg-slate-900 text-white hover:bg-slate-700"
                      >
                        {scaledIds[ad.ad_id] ? "Executed ✓" : ad.tier === "dead" ? "Pause Ad" : "Scale +20%"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="grid md:grid-cols-12 gap-6">
          <div className="md:col-span-5 bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
            <h2 className="text-lg font-semibold">2. AI Creative & Lander Generator</h2>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Product Name</label>
              <input
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Offer & Angle Details</label>
              <textarea
                rows={3}
                value={productPitch}
                onChange={(e) => setProductPitch(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Target Audience</label>
              <input
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <button
              onClick={handleGenerate}
              disabled={loadingAI}
              className="w-full py-2.5 rounded-lg bg-blue-600 text-white font-medium text-sm hover:bg-blue-700 disabled:opacity-50"
            >
              {loadingAI ? "Generating Ad Angles & Lander..." : "Generate Creatives + Lander"}
            </button>
          </div>

          <div className="md:col-span-7 bg-white rounded-xl border border-slate-200 shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">3. Generated Assets & Shopify Push</h2>
              {creative && (
                <button
                  onClick={handlePublishShopify}
                  disabled={publishing}
                  className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 disabled:opacity-50"
                >
                  {publishing ? "Publishing..." : "Push Lander to Shopify →"}
                </button>
              )}
            </div>

            {publishedUrl && (
              <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                Published live to Shopify:{" "}
                <a href={publishedUrl} target="_blank" rel="noreferrer" className="underline font-semibold">
                  {publishedUrl}
                </a>
              </div>
            )}

            {!creative ? (
              <p className="text-sm text-slate-400 py-12 text-center">
                Click "Generate Creatives + Lander" to build Meta ad hooks and a Shopify landing page.
              </p>
            ) : (
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-xs font-semibold uppercase text-blue-600 mb-1">Shopify Lander Draft</div>
                  <h3 className="font-bold text-base">{creative.lander_headline}</h3>
                  <p className="text-xs text-slate-600 mt-1">{creative.lander_subheadline}</p>
                  <ul className="mt-2 space-y-1 text-xs text-slate-700">
                    {creative.bullet_benefits.map((b, i) => (
                      <li key={i}>• {b}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  {creative.ad_variations.map((v, idx) => (
                    <div key={idx} className="p-3 rounded-lg border border-slate-200 text-xs space-y-1">
                      <div className="font-semibold text-slate-800">{v.angle_name} — CTA: {v.cta}</div>
                      <div className="text-blue-700 font-medium">Hook: "{v.hook}"</div>
                      <p className="text-slate-600">{v.primary_text}</p>
                      <div className="text-slate-400 italic">Visual Prompt: {v.image_prompt}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}