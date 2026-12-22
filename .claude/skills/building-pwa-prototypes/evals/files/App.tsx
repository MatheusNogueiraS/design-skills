// Protótipo fictício: mostra a tela do passo atual
import { useFlow } from '../flow/engine';
import { screens } from '../screens';

export function App() {
  const { step } = useFlow();
  const Screen = screens[step];
  return <Screen />;
}
