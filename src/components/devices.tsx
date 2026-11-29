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

/** an iPad: the screenshot under the frame */
export function IPadMockup({ screen, alt }: { screen: string; alt: string }) {
  return (
    <div className="ipad-wrap">
      <div className="ipad-screenshot">
        <img src={screen} alt={alt} decoding="async" />
      </div>
      <img className="ipad-frame-img" src="/ipad-frame.png" alt="" decoding="async" />
    </div>
  );
}
