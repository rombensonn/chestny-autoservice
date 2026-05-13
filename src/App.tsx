import { useEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import TrustBar from './components/TrustBar';
import EmergencyBlock from './components/EmergencyBlock';
import Services from './components/Services';
import PriceLogic from './components/PriceLogic';
import HowItWorks from './components/HowItWorks';
import Reviews from './components/Reviews';
import Scenarios from './components/Scenarios';
import FAQ from './components/FAQ';
import LeadForm from './components/LeadForm';
import Contacts from './components/Contacts';
import Footer from './components/Footer';

function App() {
  useEffect(() => {
    const revealNodes = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));

    if (!('IntersectionObserver' in window)) {
      revealNodes.forEach((node) => node.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -48px 0px' }
    );

    revealNodes.forEach((node) => observer.observe(node));

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const scrollToHash = () => {
      const id = decodeURIComponent(window.location.hash.replace('#', ''));
      if (!id) {
        return;
      }

      const scroll = () => {
        const node = document.getElementById(id);
        if (!node) {
          return;
        }

        const headerOffset = 84;
        const top = node.getBoundingClientRect().top + window.scrollY - headerOffset;
        window.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
      };

      window.requestAnimationFrame(scroll);
      window.setTimeout(scroll, 120);
      window.setTimeout(scroll, 420);
    };

    scrollToHash();
    window.addEventListener('hashchange', scrollToHash);

    return () => window.removeEventListener('hashchange', scrollToHash);
  }, []);

  return (
    <>
      <Header />
      <main>
        <Hero />
        <TrustBar />
        <EmergencyBlock />
        <Services />
        <PriceLogic />
        <HowItWorks />
        <Reviews />
        <Scenarios />
        <FAQ />
        <LeadForm />
        <Contacts />
      </main>
      <Footer />
    </>
  );
}

export default App;
