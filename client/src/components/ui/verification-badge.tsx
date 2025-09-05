interface VerificationBadgeProps {
  isVerified: boolean;
  tier?: 'blue' | 'gold' | null;
  size?: 'sm' | 'md' | 'lg';
}

export default function VerificationBadge({ isVerified, tier, size = 'md' }: VerificationBadgeProps) {
  if (!isVerified || !tier) {
    return null;
  }

  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  const colorClasses = {
    blue: 'text-blue-500',
    gold: 'text-yellow-500'
  };

  return (
    <div className="flex items-center" data-testid={`verification-badge-${tier}`}>
      <svg 
        className={`${sizeClasses[size]} ${colorClasses[tier]}`} 
        fill="currentColor" 
        viewBox="0 0 24 24"
        aria-label={`${tier === 'gold' ? 'Gold' : 'Blue'} verified badge`}
      >
        <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
      </svg>
    </div>
  );
}
