import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loadSampleProfile } from '@/lib/demo/loadSampleProfile';
import { Button } from '@/components/ui/Button';

interface LoadSampleProfileButtonProps {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const LoadSampleProfileButton = ({
  variant = 'secondary',
  size = 'md',
  className,
}: LoadSampleProfileButtonProps) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleClick = async (): Promise<void> => {
    setLoading(true);
    try {
      await loadSampleProfile();
      void navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant={variant}
      size={size}
      className={className}
      disabled={loading}
      onClick={() => void handleClick()}
    >
      {loading ? 'Loading sample...' : 'Sample Bengaluru profile'}
    </Button>
  );
};
