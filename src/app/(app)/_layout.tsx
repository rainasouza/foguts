// Os parênteses em `(app)` não aparecem na URL: servem só para agrupar as telas de quem está logado.
import AppTabs from '@/components/app-tabs';
import { DataProvider } from '@/context/data';

export default function AppLayout() {
  return (
    <DataProvider>
      <AppTabs />
    </DataProvider>
  );
}
