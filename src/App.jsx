import { ConfiguratorProvider, useConfigurator } from './state/ConfiguratorContext.jsx';
import Header from './ui/Header.jsx';
import Viewport from './ui/Viewport.jsx';
import ConfigCards from './ui/ConfigCards.jsx';
import BottomBar from './ui/BottomBar.jsx';
import Footer from './ui/Footer.jsx';
import { WhatsappLogo } from '@phosphor-icons/react';
import { WHATSAPP_URL } from './config.js';

function Toast() {
  const { toast, clearToast } = useConfigurator();
  if (!toast) return null;

  return (
    <div className="toast" role="status" aria-live="polite" onClick={clearToast}>
      {toast.message}
    </div>
  );
}

function AppShell() {
  return (
    <div className="site-root" dir="rtl" id="top">
      <Header />
      <div className="app">
        <main className="workspace">
          <div className="workspace__stage">
            <Viewport />
          </div>
          <ConfigCards />
        </main>
        <Footer />
        <BottomBar />
        <Toast />
      </div>
      <a
        className="whatsapp-fab"
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="تواصل معنا على واتساب"
      >
        <WhatsappLogo size={26} weight="fill" aria-hidden="true" />
      </a>
    </div>
  );
}

export default function App() {
  return (
    <ConfiguratorProvider>
      <AppShell />
    </ConfiguratorProvider>
  );
}
