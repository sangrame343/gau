import "./Home.css";
import DonationListener from "../../components/DonationListener/DonationListener";
import LiveTotal from "../../components/LiveTotal/LiveTotal";
import DonorTicker from "../../components/DonorTicker/DonorTicker";

/**
 * Home component renders the main landing page with a background YouTube video
 * and a centered overlay containing a caption. It also includes the
 * DonationListener component, which displays donation notifications.
 *
 * The video plays automatically, is muted, and loops continuously. The content
 * overlay contains a caption to encourage support and donations. The QR code image
 * for donations is commented out but can be enabled if needed.
 */

const Home = () => {
  return (
    <div className="home-container">
      {/* YouTube Background */}
      <div className="video-background">
        <iframe
          src="https://www.youtube.com/embed/9zBloGFPNpc?autoplay=1&mute=1&controls=0&loop=1&playlist=9zBloGFPNpc&start=0&end=0&version=3&autohide=1&rel=0&wmode=transparent&enablejsapi=1"
          title="Donation Background"
          frameBorder="0"
          allow="autoplay"
          allowFullScreen
        ></iframe>
      </div>

      {/* Centered Content */}
      <div className="content-overlay">
        <h1 className="caption">Support Our Mission ❤️</h1>
        {/* <img
          src="/qr-code.png"
          alt="Donate via QR Code"
          className="qr-code"
        /> */}
      </div>
      <LiveTotal />
      <DonorTicker />
      <DonationListener />
    </div>
  );
};

export default Home;
