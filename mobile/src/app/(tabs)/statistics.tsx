import { PlaceholderScreen } from '@/components/placeholder-screen';
import { SectionColors } from '@/constants/theme';

export default function StatisticsScreen() {
  return (
    <PlaceholderScreen
      title="Mes statistiques"
      description="Tes tendances et ton évolution personnelle."
      sectionColor={SectionColors.statistics}    />
  );
}