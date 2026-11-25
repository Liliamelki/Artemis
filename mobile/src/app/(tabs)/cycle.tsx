import { PlaceholderScreen } from '@/components/placeholder-screen';
import { SectionColors } from '@/constants/theme';

export default function CycleScreen() {
  return (
    <PlaceholderScreen
      title="Mon cycle"
      description="Ton calendrier et ton suivi du cycle menstruel."
      sectionColor={SectionColors.cycle}
    />
  );
}