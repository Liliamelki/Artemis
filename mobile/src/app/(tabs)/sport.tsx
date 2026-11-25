import { PlaceholderScreen } from '@/components/placeholder-screen';
import { SectionColors } from '@/constants/theme';

export default function SportScreen() {
  return (
    <PlaceholderScreen
      title="Mon sport"
      description="Tes entraînements et ta progression."
      sectionColor={SectionColors.sport}
    />
  );
}