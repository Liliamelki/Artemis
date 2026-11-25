import { PlaceholderScreen } from '@/components/placeholder-screen';
import { SectionColors } from '@/constants/theme';

export default function JournalScreen() {
  return (
    <PlaceholderScreen
      title="Mon journal"
      description="Ton énergie, ton humeur et tes observations."
      sectionColor={SectionColors.journal}    />
  );
}