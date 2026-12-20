import { Header, TopBar } from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import {
  Clinics, HowItWorks, Included, ItalyMeeting, Numbers, Why,
} from './components/Sections.jsx';
import Treatments from './components/Treatments.jsx';
import Reviews from './components/Reviews.jsx';
import LeadForm from './components/LeadForm.jsx';
import { Faq, FinalCta, FloatingWhatsApp, Footer } from './components/Footer.jsx';

export default function App() {
  return (
    <>
      <TopBar />
      <Header />
      <main>
        <Hero />
        <Why />
        <Numbers />
        <HowItWorks />
        <Clinics />
        <ItalyMeeting />
        <Treatments />
        <Included />
        <Reviews />
        <LeadForm />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
      <FloatingWhatsApp />
    </>
  );
}
