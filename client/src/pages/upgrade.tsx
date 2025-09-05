import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import VerificationModal from "@/components/social/verification-modal";

// Load Stripe
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY || '');

export default function Upgrade() {
  const [selectedTier, setSelectedTier] = useState<'blue' | 'gold' | null>(null);
  const [showModal, setShowModal] = useState(false);

  const verificationTiers = [
    {
      id: 'blue' as const,
      name: 'Blue Verified',
      description: 'Standard verification for active community members',
      price: 9.99,
      color: 'text-blue-500',
      bgColor: 'from-blue-50 to-blue-100',
      borderColor: 'border-blue-200 hover:border-blue-300',
      features: [
        'Verified blue checkmark badge',
        'Priority customer support',
        'Enhanced profile features',
        'Token-gated content access',
        'Reduced transaction fees',
        'Early access to new features',
        'Enhanced security features',
        'Community badge collection'
      ]
    },
    {
      id: 'gold' as const,
      name: 'Gold Verified',
      description: 'Premium verification for creators and influencers',
      price: 29.99,
      color: 'text-yellow-500',
      bgColor: 'from-yellow-50 to-amber-100',
      borderColor: 'border-yellow-200 hover:border-yellow-300',
      features: [
        'All Blue Verified benefits',
        'Premium gold checkmark badge',
        'Creator monetization tools',
        'Exclusive premium chat rooms',
        'Advanced analytics dashboard',
        'Higher token reward multipliers',
        'Priority feature requests',
        'Custom profile themes',
        'Exclusive creator events',
        'Direct line to support team'
      ],
      popular: true
    }
  ];

  const handleSelectTier = (tier: 'blue' | 'gold') => {
    setSelectedTier(tier);
    setShowModal(true);
  };

  return (
    <>
      {/* Header */}
      <header className="sticky top-0 z-40 glass-effect border-b border-border">
        <div className="flex h-16 items-center gap-x-4 px-4 sm:gap-x-6 sm:px-6 lg:px-8">
          <div className="flex flex-1 items-center gap-x-4">
            <div className="lg:hidden gradient-bg w-8 h-8 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-sm">I9</span>
            </div>
            <h1 className="text-xl font-semibold text-foreground" data-testid="page-title">Get Verified</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 sm:px-6 lg:px-8 py-6">
        <div className="max-w-4xl mx-auto space-y-8">
          
          {/* Hero Section */}
          <div className="text-center space-y-4">
            <div className="gradient-bg w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 0 1-1.043 3.296 3.745 3.745 0 0 1-3.296 1.043A3.745 3.745 0 0 1 12 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 0 1-3.296-1.043 3.745 3.745 0 0 1-1.043-3.296A3.745 3.745 0 0 1 3 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 0 1 1.043-3.296 3.746 3.746 0 0 1 3.296-1.043A3.746 3.746 0 0 1 12 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 0 1 3.296 1.043 3.745 3.745 0 0 1 1.043 3.296A3.745 3.745 0 0 1 21 12Z" />
              </svg>
            </div>
            <h2 className="text-4xl font-bold text-foreground" data-testid="text-hero-title">
              Get Verified on I9TE SocialFi
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Join thousands of verified creators and unlock exclusive features, higher token rewards, and premium tools to grow your community.
            </p>
          </div>

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {verificationTiers.map((tier) => (
              <Card 
                key={tier.id} 
                className={`relative border-2 transition-all hover:shadow-xl ${tier.borderColor} ${tier.popular ? 'ring-2 ring-purple-500 ring-opacity-50' : ''}`}
                data-testid={`tier-card-${tier.id}`}
              >
                {tier.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <Badge className="gradient-bg text-white px-4 py-1">Most Popular</Badge>
                  </div>
                )}
                
                <CardHeader className={`text-center pb-4 bg-gradient-to-br ${tier.bgColor} rounded-t-lg`}>
                  <div className="flex items-center justify-center mb-4">
                    <svg className={`w-12 h-12 ${tier.color}`} fill="currentColor" viewBox="0 0 24 24">
                      <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                  </div>
                  <CardTitle className="text-2xl font-bold text-foreground" data-testid={`text-tier-name-${tier.id}`}>
                    {tier.name}
                  </CardTitle>
                  <p className="text-muted-foreground" data-testid={`text-tier-description-${tier.id}`}>
                    {tier.description}
                  </p>
                  <div className="mt-4">
                    <span className="text-4xl font-bold text-foreground" data-testid={`text-tier-price-${tier.id}`}>
                      ${tier.price}
                    </span>
                    <span className="text-muted-foreground">/month</span>
                  </div>
                </CardHeader>

                <CardContent className="p-8">
                  <ul className="space-y-4 mb-8">
                    {tier.features.map((feature, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <svg className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                        </svg>
                        <span className="text-foreground text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  
                  <Button 
                    className={`w-full text-lg py-6 ${tier.id === 'gold' ? 'gradient-bg text-white hover:shadow-lg' : ''}`}
                    variant={tier.id === 'gold' ? 'default' : 'outline'}
                    onClick={() => handleSelectTier(tier.id)}
                    data-testid={`button-select-${tier.id}`}
                  >
                    Choose {tier.name}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* FAQ Section */}
          <Card>
            <CardHeader>
              <CardTitle data-testid="text-faq-title">Frequently Asked Questions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h4 className="font-semibold text-foreground mb-2" data-testid="text-faq-1-question">
                  What are the benefits of getting verified?
                </h4>
                <p className="text-muted-foreground" data-testid="text-faq-1-answer">
                  Verified users get priority support, enhanced profile features, access to token-gated content, 
                  and various community benefits. Gold verified users also get creator monetization tools and exclusive features.
                </p>
              </div>
              
              <div>
                <h4 className="font-semibold text-foreground mb-2" data-testid="text-faq-2-question">
                  Can I cancel my verification subscription?
                </h4>
                <p className="text-muted-foreground" data-testid="text-faq-2-answer">
                  Yes, you can cancel your subscription at any time. Your verification badge and benefits will remain 
                  active until the end of your current billing period.
                </p>
              </div>
              
              <div>
                <h4 className="font-semibold text-foreground mb-2" data-testid="text-faq-3-question">
                  What payment methods do you accept?
                </h4>
                <p className="text-muted-foreground" data-testid="text-faq-3-answer">
                  We accept all major credit cards, debit cards, and various digital payment methods through our secure payment processor.
                </p>
              </div>
              
              <div>
                <h4 className="font-semibold text-foreground mb-2" data-testid="text-faq-4-question">
                  Is my verification badge permanent?
                </h4>
                <p className="text-muted-foreground" data-testid="text-faq-4-answer">
                  Your verification badge is active as long as your subscription is current. If you cancel or your payment fails, 
                  the badge will be removed but can be restored by resuming your subscription.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Trust Indicators */}
          <div className="text-center space-y-4">
            <div className="flex items-center justify-center gap-8 text-muted-foreground">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75m-3.75 5.25a9 9 0 1 1 0-18 9 9 0 0 1 0 18Z" />
                </svg>
                <span className="text-sm">Secure Payments</span>
              </div>
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
                </svg>
                <span className="text-sm">Data Protected</span>
              </div>
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 0 1-1.043 3.296 3.745 3.745 0 0 1-3.296 1.043A3.745 3.745 0 0 1 12 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 0 1-3.296-1.043 3.745 3.745 0 0 1-1.043-3.296A3.745 3.745 0 0 1 3 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 0 1 1.043-3.296 3.746 3.746 0 0 1 3.296-1.043A3.746 3.746 0 0 1 12 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 0 1 3.296 1.043 3.745 3.745 0 0 1 1.043 3.296A3.745 3.745 0 0 1 21 12Z" />
                </svg>
                <span className="text-sm">Instant Activation</span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Join 1,800+ verified creators on I9TE SocialFi
            </p>
          </div>
        </div>
      </main>

      {/* Verification Modal */}
      {showModal && selectedTier && (
        <Elements stripe={stripePromise}>
          <VerificationModal
            isOpen={showModal}
            onClose={() => {
              setShowModal(false);
              setSelectedTier(null);
            }}
            selectedTier={selectedTier}
          />
        </Elements>
      )}
    </>
  );
}
