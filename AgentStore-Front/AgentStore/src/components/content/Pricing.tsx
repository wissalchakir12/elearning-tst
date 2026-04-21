"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Check } from "lucide-react";

const features = [
  "UI Blocks",
  "Templates",
  "UI Kit",
  "Private Community",
];

const plans = [
  {
    name: "Personal",
    description: "For individuals working on their next big idea.",
    price: "$299",
    priceDescription: "one time payment",
    features: [
      "Lifetime access — get instant access to everything we have today, plus any new components and templates we add in the future."
    ],
    buttonText: "Get Tailwind Plus",
    popular: false
  },
  {
    name: "Teams",
    description: "For product teams and agencies.",
    price: "$979",
    priceDescription: "one time payment",
    features: [
      "Get access for your entire team — team licenses include access for up to 25 people to accommodate even the largest teams at your company."
    ],
    buttonText: "Get Tailwind Plus",
    popular: true
  }
];

export function Pricing() {
  return (
    <section className="py-24 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight text-zinc-900 md:text-4xl mb-4">
            Get everything, forever.
          </h2>
          <p className="text-lg text-zinc-600 max-w-3xl mx-auto">
            Get lifetime access to 500+ components and every template available today, plus any new content we add in the future for a simple one-time price.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-16">
          {features.map((feature, index) => (
            <div key={index} className="p-6 border border-zinc-200 rounded-xl bg-zinc-50">
              <h3 className="font-semibold mb-2 text-zinc-900">{feature}</h3>
              <p className="text-sm text-zinc-600">
                {index === 0 && "Over 500+ professionally designed, fully responsive, expertly crafted component examples."}
                {index === 1 && "Visually-stunning, easy to customize templates built with React and Next.js."}
                {index === 2 && "A React starter kit built with Tailwind CSS which includes a collection of beautiful UI components."}
                {index === 3 && "Join an exclusive members-only Discord where you can connect with other designers and developers."}
              </p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {plans.map((plan, index) => (
            <Card
              key={index}
              className={`p-8 border-zinc-200 ${plan.popular ? 'ring-2 ring-zinc-900' : ''}`}
            >
              <div className="mb-8">
                <h3 className="text-xl font-bold text-zinc-900 mb-1">{plan.name}</h3>
                <p className="text-zinc-600">{plan.description}</p>
              </div>

              <div className="mb-8">
                <div className="flex items-baseline">
                  <span className="text-4xl font-bold text-zinc-900">{plan.price}</span>
                  <span className="ml-2 text-zinc-600 text-sm">{plan.priceDescription}</span>
                </div>
                <div className="text-xs text-zinc-500 mt-1">plus local taxes</div>
              </div>

              <Button className="w-full mb-8 bg-zinc-900 hover:bg-zinc-800">
                {plan.buttonText}
              </Button>

              <ul className="space-y-4">
                {plan.features.map((feature, idx) => (
                  <li key={idx} className="flex">
                    <div className="mr-3 mt-1">
                      <Check className="h-4 w-4 text-emerald-500" />
                    </div>
                    <span className="text-sm text-zinc-600">{feature}</span>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
