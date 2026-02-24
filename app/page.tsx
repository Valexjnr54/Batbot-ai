import ParticlesBackground from "./components/ParticlesBackground";
import NavBar from "./components/NavBar";
import { Header } from "./components/Header";
import { Bot } from "./components/Bot";
import TruthSource from "./components/TruthSource";
import Feature from "./components/Feature";
import Footer from "./components/Footer";
import { CommandCenter } from "./components/CommandCenter";
import { InitializeEffects } from "./components/InitializeEffects";
import VideoBackground from "./components/VideoBackground";
import Hud from "./components/Hud";
import WatermarkImage from './components/WatermarkImage';
import Loading from "./loading";

export default async function Home() {
  // await new Promise((resolve) => setTimeout(resolve, 8000)); // Simulate loading for 8 seconds
  return (
    <>
      <Loading />
      <WatermarkImage />
      <VideoBackground />
      <ParticlesBackground />
      <Hud />
      <NavBar />
      <Header />
      <Bot />
      <CommandCenter />
      <InitializeEffects />
      <TruthSource />
      <Feature />
      <Footer />
    </>
  );
}
