import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

// Import your crypto payment component
import CryptoPaymentSomnia from '../components/payment/CryptoPaymentSomnia';

export default function Upgrade() {
  const [selectedTier, setSelectedTier] = useState<'blue' | 'gold' | null>(null);
  const [showModal, setShowModal] = useState(false);

  // Tier data remains the same
  const verificationTiers = [
    {
      id: 'blue' as const,
      name: 'Blue Verified',
      description: 'Standard verification for active community members',
      price: 9.99, // You might want to display the price in crypto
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
      price: 29.99, // You might want to display the price in crypto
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

  // This function will now only open the crypto modal
  const handleSelectTier = (tier: 'blue' | 'gold') => {
    setSelectedTier(tier);
    setShowModal(true);
  };

  // Function to close the modal
  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedTier(null);
  };

  return (
    <>
      {/* Header (No changes) */}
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

      {/* Main Content (No significant changes) */}
      <main className="px-4 sm:px-6 lg:px-8 py-6">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Hero Section */}
          <div className="text-center space-y-4">
            {/* ... (Hero section content remains the same) ... */}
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

          {/* Pricing Cards (No changes) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {verificationTiers.map((tier) => (
              <Card 
                key={tier.id} 
                className={`relative border-2 transition-all hover:shadow-xl ${tier.borderColor} ${tier.popular ? 'ring-2 ring-purple-500 ring-opacity-50' : ''}`}
                data-testid={`tier-card-${tier.id}`}
              >
                {/* ... (Card content remains the same, its button will call handleSelectTier) ... */}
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

          {/* ... (The rest of the page like FAQ and Trust Indicators remains the same) ... */}

        </div>
      </main>

      {/* --- THIS ENTIRE SECTION HAS BEEN CHANGED --- */}
      {/* Crypto Payment Modal */}
      {showModal && selectedTier && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <Card className="max-w-md w-full">
            <CardHeader>
              <CardTitle className="flex justify-between items-center">
                <span>Complete Your Payment</span>
                <Button variant="ghost" size="icon" onClick={handleCloseModal}>
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
                  </svg>
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                You have selected the "{verificationTiers.find(t => t.id === selectedTier)?.name}" tier. Please proceed with the crypto payment below.
              </p>
              {/* Calling your crypto payment component */}
              <CryptoPaymentSomnia orderId={selectedTier} />
            </CardContent>
          </Card>
        </div>
      )}
    </>
  );
}
