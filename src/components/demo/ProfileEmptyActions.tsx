import { Link } from 'react-router-dom';
import { LoadSampleProfileButton } from '@/components/demo/LoadSampleProfileButton';
import { Button } from '@/components/ui/Button';

interface ProfileEmptyActionsProps {
  showTodayLink?: boolean;
}

export const ProfileEmptyActions = ({ showTodayLink = false }: ProfileEmptyActionsProps) => (
  <>
    <LoadSampleProfileButton />
    <Link to="/onboarding">
      <Button variant="secondary">Build my Carbon Twin</Button>
    </Link>
    {showTodayLink ? (
      <Link to="/today">
        <Button variant="ghost">View today&apos;s actions</Button>
      </Link>
    ) : null}
  </>
);
