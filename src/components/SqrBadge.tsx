import { Shield } from 'lucide-react';
import { useState } from 'react';

export const SQR_LOGO_PATH = '/assets/aistudio/____________________________SQR_2d032238.png';

interface SqrBadgeProps {
  className?: string;
}

export function SqrBadge({ className = 'w-9 h-9' }: SqrBadgeProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span
        className={`inline-flex items-center justify-center rounded-full border border-[#7C3AED]/70 bg-[#14121D] text-[#C4B5FD] ${className}`}
        aria-hidden="true"
      >
        <Shield className="h-1/2 w-1/2" />
      </span>
    );
  }

  return (
    <img
      src={SQR_LOGO_PATH}
      alt="شعار مود الشرطة SQR"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`rounded-full object-cover ring-1 ring-[#8B5CF6]/60 ${className}`}
    />
  );
}
