/* eslint-disable @next/next/no-img-element -- the frames and screens are layered PNGs sized by CSS */

/** an iPhone: the screenshot under the frame */
export function PhoneMockup({ screen, alt = "App screenshot", eager = false }: { screen: string; alt?: string; eager?: boolean }) {
  return (
    <div className="device-wrap">
      <div className="device-screenshot">
        <img src={screen} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" />
      </div>
      <img className="device-frame-img" src="/iphone-frame.png" alt="" loading={eager ? "eager" : "lazy"} decoding="async" />
    </div>
  );
}
