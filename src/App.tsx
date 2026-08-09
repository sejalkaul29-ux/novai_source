import ScrollVideo from './components/ScrollVideo';
import Navbar from './components/Navbar';
import SectionOne from './components/SectionOne';
import SectionTwo from './components/SectionTwo';

function App() {
  return (
    <div className="relative">
      <ScrollVideo />

      <div className="relative z-10">
        <Navbar />
        <main>
          <SectionOne />
          {/* Spacer gives scroll progress room to scrub the video between sections. */}
          <div className="h-[80vh]" aria-hidden="true" />
          <SectionTwo />
        </main>
      </div>
    </div>
  );
}

export default App;
