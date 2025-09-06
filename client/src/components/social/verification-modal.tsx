import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { useStripe, useElements, PaymentElement } from '@stripe/react-stripe-js';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { supabase } from "@/lib/supabaseClient";

interface VerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedTier: 'blue' | 'gold';
}

export default function VerificationModal({ isOpen, onClose, selectedTier }: VerificationModalProps) {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null); // State to store the current user's ID
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();

  const verificationTiers = {
    blue: {
      name: 'Blue Verified',
      description: 'Standard verification for active community members',
      price: 9.99,
      color: 'text-blue-500',
      bgColor: 'from-blue-50 to-blue-100',
      features: [
        'Verified blue checkmark badge',
        'Priority customer support',
        'Enhanced profile features',
        'Token-gated content access',
        'Reduced transaction fees',
        'Early access to new features'
      ]
    },
    gold: {
      name: 'Gold Verified',
      description: 'Premium verification for creators and influencers',
      price: 29.99,
      color: 'text-yellow-500',
      bgColor: 'from-yellow-50 to-amber-100',
      features: [
        'All Blue Verified benefits',
        'Premium gold checkmark badge',
        'Creator monetization tools',
        'Exclusive premium chat rooms',
        'Advanced analytics dashboard',
        'Higher token reward multipliers',
        'Custom profile themes'
      ]
    }
  };

  const tier = verificationTiers[selectedTier];

  // Create subscription mutation
  const createSubscriptionMutation = useMutation({
    mutationFn: async () => {
      if (!currentUserId) {
        throw new Error("User not authenticated.");
      }
      const response = await apiRequest("POST", "/api/create-subscription", {
        userId: currentUserId, // Use the real user ID
        tier: selectedTier
      });
      return response.json();
    },
    onSuccess: (data) => {
      setClientSecret(data.clientSecret);
    },
    onError: (error: any) => {
      toast({
        title: "Failed to create subscription",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Get current user ID on component load
  useEffect(() => {
    const fetchSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setCurrentUserId(session.user.id);
      } else {
        setCurrentUserId(null);
        // Maybe close modal or show an error if no user is signed in
      }
    };
    fetchSession();
  }, []);

  // Initialize subscription when modal opens and we have a user ID
  useEffect(() => {
    if (isOpen && currentUserId && !clientSecret) {
      createSubscriptionMutation.mutate();
    }
  }, [isOpen, currentUserId, createSubscriptionMutation, clientSecret]);

  // Handle payment submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!stripe || !elements || !clientSecret) {
      return;
    }

    setIsProcessing(true);

    try {
      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: window.location.origin + "/profile",
        },
      });

      if (error) {
        toast({
          title: "Payment Failed",
          description: error.message,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Payment Successful",
          description: `You are now ${tier.name}! Your verification badge will be activated shortly.`,
        });
        onClose();
      }
    } catch (error: any) {
      toast({
        title: "Payment Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" data-testid="verification-modal">
      <Card className="w-full max-w-md mx-auto shadow-2xl">
        <CardHeader className={`text-center pb-4 bg-gradient-to-br ${tier.bgColor} rounded-t-lg`}>
          <div className="flex items-center justify-center mb-4">
            <svg className={`w-12 h-12 ${tier.color}`} fill="currentColor" viewBox="0 0 24 24">
              <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
          </div>
          <CardTitle className="text-2xl font-bold text-foreground" data-testid={`text-verification-title-${selectedTier}`}>
            {tier.name}
          </CardTitle>
          <p className="text-muted-foreground" data-testid={`text-verification-description-${selectedTier}`}>
            {tier.description}
          </p>
          <div className="mt-4">
            <span className="text-3xl font-bold text-foreground" data-testid={`text-verification-price-${selectedTier}`}>
              ${tier.price}
            </span>
            <span className="text-muted-foreground">/month</span>
          </div>
        </CardHeader>

        <CardContent className="p-6">
          {/* Features List */}
          <div className="mb-6">
            <h4 className="font-semibold text-foreground mb-3">What you'll get:</h4>
            <ul className="space-y-2">
              {tier.features.map((feature, index) => (
                <li key={index} className="flex items-start gap-2">
                  <svg className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                  <span className="text-sm text-foreground">{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Payment Form */}
          {clientSecret ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <PaymentElement />
              
              <div className="flex space-x-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  className="flex-1"
                  disabled={isProcessing}
                  data-testid="button-cancel-verification"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={!stripe || !elements || isProcessing}
                  className="flex-1 gradient-bg text-white hover:shadow-lg transition-shadow"
                  data-testid="button-confirm-verification"
                >
                  {isProcessing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      Processing...
                    </>
                  ) : (
                    `Subscribe for $${tier.price}/mo`
                  )}
                </Button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              {createSubscriptionMutation.isError ? (
                <div className="text-center py-4">
                  <p className="text-red-600 mb-4">Failed to initialize payment. Please try again.</p>
                  <Button
                    onClick={() => createSubscriptionMutation.mutate()}
                    variant="outline"
                    data-testid="button-retry-subscription"
                  >
                    Retry
                  </Button>
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-muted-foreground">Setting up your subscription...</p>
                </div>
              )}
              
              <div className="flex space-x-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  className="w-full"
                  data-testid="button-close-verification"
                >
                  Close
                </Button>
              </div>
            </div>
          )}

          {/* Security Notice */}
          <div className="mt-6 text-center">
            <p className="text-xs text-muted-foreground">
              🔒 Payments are secure and encrypted. You can cancel anytime.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
