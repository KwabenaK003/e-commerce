import Link from 'next/link';

export const revalidate = 60;

/** The home route is intentionally an immersive, edge-to-edge brand video. */
export default async function HomePage() {
  return (
    <section className="full-screen-video" aria-labelledby="landing-title">
      <video autoPlay loop muted playsInline preload="auto" aria-hidden="true">
        <source src="/media/kkb-landing.mp4" type="video/mp4" />
      </video>
      <div className="full-video-shade" />
      <div className="full-video-copy">
        <p className="landing-welcome">Welcome To KKB_Official</p>
        <h1 id="landing-title">Quality products, delivered across Ghana</h1>
        <p className="landing-description">Pay with mobile money or card. Delivery across all 16 regions of Ghana.</p>
        <Link href="/products" className="landing-shop-link">Shop now <span aria-hidden="true">→</span></Link>
      </div>
      <div aria-label="Why shop with us" className="full-video-benefits">
        <div><strong>Secure payment</strong><span>Mobile money and cards through Paystack</span></div>
        <div><strong>Nationwide delivery</strong><span>Tracked orders with SMS updates</span></div>
        <div><strong>Easy returns</strong><span>Request a return from your order page</span></div>
      </div>
    </section>
  );
}
