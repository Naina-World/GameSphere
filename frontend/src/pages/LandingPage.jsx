import Navbar from "../components/landing/Navbar";
import Hero from "../components/landing/Hero";
import Features from "../components/landing/Features";
import HowItWorks from "../components/landing/HowItWorks";
import Games from "../components/landing/Games";
import CallToAction from "../components/landing/CallToAction";
import Footer from "../components/landing/Footer";

// overflow-x-clip stops sideways scrolling without breaking the sticky navbar.
// Navbar must stay a direct child of this wrapper (no overflow-hidden parent).
const LandingPage = () => {
    return (
        <div className="min-h-screen overflow-x-clip bg-white text-black dark:bg-[#0A0C11] dark:text-white">
            <Navbar />
            <main>
                <Hero />
                <Features />
                <HowItWorks />
                <Games />
                <CallToAction />
            </main>
            <Footer />
        </div>
    );
};

export default LandingPage;
