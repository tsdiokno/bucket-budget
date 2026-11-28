import React from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { usePrivacy, MASKED_DOTS } from '../hooks/usePrivacy';

interface PrivacyToggleButtonProps {
  fieldKey: string;
  label?: string;
  inverted?: boolean;
  className?: string;
  preventBlur?: boolean;
}

export const PrivacyToggleButton: React.FC<PrivacyToggleButtonProps> = ({
  fieldKey,
  label = 'amount',
  inverted = false,
  className = '',
  preventBlur = false,
}) => {
  const { isMasked, toggleMask } = usePrivacy();
  const masked = isMasked(fieldKey);

  const actionText = masked ? `Reveal ${label}` : `Hide ${label}`;

  return (
    <button
      type="button"
      onMouseDown={(e) => {
        if (preventBlur) {
          e.preventDefault();
        }
      }}
      onClick={(e) => {
        e.stopPropagation();
        toggleMask(fieldKey);
      }}
      aria-label={actionText}
      aria-pressed={masked}
      title={actionText}
      className={`inline-flex items-center justify-center rounded p-1 transition-colors cursor-pointer shrink-0 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#1A1A18] ${
        inverted
          ? 'text-[#C5C3BE] hover:text-[#F0EDE5] hover:bg-[#2E2E2C]'
          : 'text-[#2E2E2C]/75 hover:text-[#1A1A18] hover:bg-[#C5C3BE]/45'
      } ${className}`}
    >
      {masked ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
    </button>
  );
};

interface MaskedValueProps {
  fieldKey: string;
  value: string;
  label?: string;
  inverted?: boolean;
  className?: string;
}

export const MaskedValue: React.FC<MaskedValueProps> = ({
  fieldKey,
  value,
  label,
  inverted = false,
  className = '',
}) => {
  const { isMasked } = usePrivacy();
  const masked = isMasked(fieldKey);

  return (
    <span className={`inline-flex items-center gap-1.5 tabular-nums ${className}`}>
      <span aria-label={masked ? `Hidden ${label || 'amount'}` : undefined}>
        {masked ? MASKED_DOTS : value}
      </span>
      <PrivacyToggleButton fieldKey={fieldKey} label={label} inverted={inverted} />
    </span>
  );
};
