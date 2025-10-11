import Hero from "@/components/Hero";
import AarogyaLetters from "@/components/AarogyaLetters";
import WhyAarogya from "@/components/WhyAarogya";
import FeatureCards from "@/components/FeatureCards";
import Community from "@/components/Community";
import PrivacyPromise from "@/components/PrivacyPromise";
import Team from "@/components/Team";
import Footer from "@/components/Footer";
import ChatbotPopup from "@/components/ChatbotPopup";

const Index = () => {
  return (
    <div className="relative">
      <Hero />
      <AarogyaLetters />
      <WhyAarogya />
      <FeatureCards />
      <Community />
      <PrivacyPromise />
      <Team />
      <Footer />
      <ChatbotPopup />
    </div>
  );
};

export default Index;
