import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { BookOpen, CheckCircle, Zap, ArrowLeft, Star, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { apiFetch } from "@/lib/apiFetch";
import { useToast } from "@/hooks/use-toast";

type PlanKey = "free" | "single" | "pro" | "agency" | "pay-per-convert" | "unlimited-convert";

export default function Upgrade() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [loadingPlan, setLoadingPlan] = useState<PlanKey | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("checkout") === "success") {
      const plan = params.get("plan") || "paid";
      toast({
        title: "Payment successful!",
        description: `Your plan is now active. Thank you!`,
      });
      window.history.replaceState({}, "", "/upgrade");
    }
  }, []);

  const handleCheckout = async (plan: PlanKey) => {
    if (!user) { navigate("/auth"); return; }
    if (plan === "free") { navigate("/dashboard"); return; }
    if (plan === "agency") {
      window.location.href = "mailto:hello@bookformatter.pro?subject=Agency Plan Inquiry";
      return;
    }
    setLoadingPlan(plan);
    try {
      const res = await apiFetch("/api/checkout/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      if (!res.ok) {
        const err = await res.json();
        toast({ title: "Checkout unavailable", description: err.message, variant: "destructive" });
        return;
      }
      const { url } = await res.json();
      if (url) window.location.href = url;
    } catch {
      toast({ title: "Checkout error", description: "Could not start checkout. Please try again.", variant: "destructive" });
    } finally {
      setLoadingPlan(null);
    }
  };

  const currentPlan = (user?.user_metadata?.plan as string | undefined) ?? "free";

  const formattingPlans = [
    {
      name: "Free",
      price: "$0",
      period: "",
      desc: "Try it out",
      plan: "free" as PlanKey,
      highlighted: false,
      popular: false,
      cta: "Current Plan",
      features: [
        "1 project per month",
        "Up to 2,500 words",
        "DOCX export only",
        "Basic formatting",
        "Watermark on exports",
      ],
    },
    {
      name: "Single Book",
      price: "$7",
      period: "",
      desc: "One-time payment",
      plan: "single" as PlanKey,
      highlighted: false,
      popular: false,
      cta: "Buy Now — $7",
      features: [
        "1 manuscript",
        "Up to 50,000 words",
        "PDF, DOCX & EPUB export",
        "All 4 style templates",
        "No watermark",
        "AI proofreading",
      ],
    },
    {
      name: "Pro",
      price: "$19",
      period: "/mo",
      desc: "For prolific writers",
      plan: "pro" as PlanKey,
      highlighted: true,
      popular: true,
      cta: "Start Pro — $19/mo",
      features: [
        "5 projects per month",
        "Up to 150,000 words",
        "All export formats",
        "Save custom templates",
        "No watermark",
        "Priority AI processing",
        "All 4 style templates",
      ],
    },
    {
      name: "Agency",
      price: "$49",
      period: "/mo",
      desc: "For small presses & editors",
      plan: "agency" as PlanKey,
      highlighted: false,
      popular: false,
      cta: "Contact Us",
      features: [
        "20 projects per month",
        "Unlimited words",
        "All export formats",
        "Team access (5 seats)",
        "No watermark",
        "Priority processing",
        "Dedicated support",
      ],
    },
  ];

  const convertPlans = [
    {
      name: "Free Trial",
      price: "$0",
      period: "",
      desc: "One small conversion to try it out",
      plan: "free" as PlanKey,
      highlighted: false,
      popular: false,
      cta: "Try Free",
      features: [
        "1 conversion (up to 2,500 words)",
        "PDF, DOCX, or EPUB output",
        "No proofreading",
        "No advanced formatting",
        "Watermark on output",
      ],
    },
    {
      name: "Pay Per Convert",
      price: "$3",
      period: "",
      desc: "One-time, no subscription",
      plan: "pay-per-convert" as PlanKey,
      highlighted: false,
      popular: false,
      cta: "Buy — $3",
      features: [
        "1 manuscript conversion",
        "Up to 50,000 words",
        "PDF, DOCX, or EPUB output",
        "Clean formatting applied",
        "No watermark",
        "No proofreading or AI review",
      ],
    },
    {
      name: "Unlimited Convert",
      price: "$9",
      period: "/mo",
      desc: "Convert as many as you need",
      plan: "unlimited-convert" as PlanKey,
      highlighted: true,
      popular: true,
      cta: "Start — $9/mo",
      features: [
        "Unlimited conversions",
        "Up to 200,000 words each",
        "PDF, DOCX, or EPUB output",
        "Faster processing queue",
        "No watermark",
        "No proofreading or AI review",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans">
      {/* Header */}
      <header className="px-6 py-4 flex items-center justify-between border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <BookOpen className="h-6 w-6 text-primary" />
          <span className="text-xl font-serif font-bold text-primary">BookFormatter Pro</span>
        </div>
        <div className="flex items-center gap-3">
          {user ? (
            <Link href="/dashboard">
              <Button variant="ghost" size="sm" className="gap-2" data-testid="button-back-dashboard">
                <ArrowLeft className="h-4 w-4" />
                Back to Dashboard
              </Button>
            </Link>
          ) : (
            <Link href="/auth">
              <Button size="sm" className="rounded-full px-5" data-testid="button-sign-in">Sign In</Button>
            </Link>
          )}
        </div>
      </header>

      <main className="flex-1 pb-24">
        {/* Hero */}
        <section className="pt-16 pb-10 text-center px-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary mb-5 border border-primary/20 text-sm font-medium">
            <Star className="h-4 w-4" />
            Choose your plan
          </div>
          <h1 className="text-4xl md:text-5xl font-serif font-bold mb-4 text-foreground">
            Simple, honest pricing
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Start for free. Upgrade only when you're ready to publish.
          </p>
          {currentPlan !== "free" && (
            <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 border border-green-200 dark:border-green-800 text-sm font-medium capitalize">
              <CheckCircle className="h-4 w-4" />
              You're on the {currentPlan} plan
            </div>
          )}
        </section>

        {/* ── Full Formatting Plans ────────────────────────────── */}
        <section className="px-4 max-w-7xl mx-auto mb-20">
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <BookOpen className="h-5 w-5 text-primary" />
              <h2 className="text-2xl font-bold">Full AI Formatting Plans</h2>
            </div>
            <p className="text-muted-foreground text-sm ml-8">
              Upload, proofread with AI, review suggestions, structure your manuscript, and export to any format.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {formattingPlans.map((tier) => {
              const isCurrentPlan = currentPlan === tier.plan;
              const isLoading = loadingPlan === tier.plan;
              return (
                <div
                  key={tier.plan}
                  data-testid={`card-plan-${tier.plan}`}
                  className={`relative bg-card rounded-2xl border flex flex-col
                    ${tier.highlighted
                      ? "ring-2 ring-primary shadow-xl md:-translate-y-2"
                      : "shadow-sm border-border/50"}
                  `}
                >
                  {tier.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider whitespace-nowrap">
                      Most Popular
                    </div>
                  )}
                  <div className="p-6 flex-1">
                    <h3 className="text-lg font-bold mb-1">{tier.name}</h3>
                    <div className="flex items-baseline gap-1 mb-1 h-10">
                      <span className="text-3xl font-bold">{tier.price}</span>
                      {tier.period && <span className="text-muted-foreground text-sm">{tier.period}</span>}
                    </div>
                    <p className="text-xs text-muted-foreground mb-5">{tier.desc}</p>

                    <Button
                      variant={tier.highlighted ? "default" : "outline"}
                      className="w-full rounded-full mb-5"
                      data-testid={`button-upgrade-${tier.plan}`}
                      disabled={isCurrentPlan || isLoading}
                      onClick={() => handleCheckout(tier.plan)}
                    >
                      {isLoading ? (
                        <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Processing…</>
                      ) : isCurrentPlan ? (
                        <><CheckCircle className="h-4 w-4 mr-2" />Current Plan</>
                      ) : tier.cta}
                    </Button>

                    <ul className="space-y-2">
                      {tier.features.map((f, j) => (
                        <li key={j} className="flex items-start gap-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                          <span className="text-muted-foreground">{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── Divider ─────────────────────────────────────────── */}
        <div className="max-w-7xl mx-auto px-4 mb-20">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-dashed border-border" />
            </div>
            <div className="relative flex justify-center">
              <div className="bg-background px-6 py-2 rounded-full border border-border flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                <Zap className="h-4 w-4 text-amber-500" />
                Just need a file conversion? No proofreading required.
              </div>
            </div>
          </div>
        </div>

        {/* ── Quick Convert Plans ──────────────────────────────── */}
        <section className="px-4 max-w-5xl mx-auto">
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <Zap className="h-5 w-5 text-amber-500" />
              <h2 className="text-2xl font-bold">Quick Convert</h2>
              <span className="text-xs font-semibold bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300 px-2 py-0.5 rounded-full border border-amber-200 dark:border-amber-800">
                No AI · No review
              </span>
            </div>
            <p className="text-muted-foreground text-sm ml-8">
              Just need to convert your file to PDF, DOCX, or EPUB? Skip proofreading and get a clean formatted file fast.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-6">
            {convertPlans.map((tier) => {
              const isLoading = loadingPlan === tier.plan;
              return (
                <div
                  key={`convert-${tier.plan}`}
                  data-testid={`card-convert-${tier.plan}`}
                  className={`relative bg-card rounded-2xl border flex flex-col
                    ${tier.highlighted
                      ? "ring-2 ring-amber-400 shadow-xl md:-translate-y-2"
                      : "shadow-sm border-border/50"}
                  `}
                >
                  {tier.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-500 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider whitespace-nowrap">
                      Best Value
                    </div>
                  )}
                  <div className="p-6 flex-1">
                    <h3 className="text-lg font-bold mb-1">{tier.name}</h3>
                    <div className="flex items-baseline gap-1 mb-1 h-10">
                      <span className="text-3xl font-bold">{tier.price}</span>
                      {tier.period && <span className="text-muted-foreground text-sm">{tier.period}</span>}
                    </div>
                    <p className="text-xs text-muted-foreground mb-5">{tier.desc}</p>

                    <Button
                      variant={tier.highlighted ? "default" : "outline"}
                      className={`w-full rounded-full mb-5 ${tier.highlighted ? "bg-amber-500 hover:bg-amber-600 text-white border-0" : ""}`}
                      data-testid={`button-convert-${tier.plan}`}
                      disabled={isLoading}
                      onClick={() => handleCheckout(tier.plan)}
                    >
                      {isLoading ? (
                        <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Processing…</>
                      ) : tier.cta}
                    </Button>

                    <ul className="space-y-2">
                      {tier.features.map((f, j) => (
                        <li key={j} className="flex items-start gap-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                          <span className="text-muted-foreground">{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t py-8 text-center text-sm text-muted-foreground px-4">
        <p>Questions? <a href="mailto:hello@bookformatter.pro" className="text-primary hover:underline">hello@bookformatter.pro</a></p>
        <p className="mt-2">Payments securely handled by Stripe. Cancel subscriptions any time.</p>
      </footer>
    </div>
  );
}
