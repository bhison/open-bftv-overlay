const DEVICE_LIST = [
  "Laptop + HDMI cable",
  "Chromecast",
  "Android TV",
  "Nvidia Shield",
  "Firestick",
  "Tablet",
  "Nokia N-Gage",
]

export default function Notice() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen relative py-8 bg-black text-white">
      <div className="absolute inset-0 bg-tiles-responsive" />
      <div className="flex flex-col items-center justify-center  max-w-[95vw] md:max-w-3/4 relative z-10">
        <div className="flex flex-col gap-8 md:gap-4 justify-center items-center">
          <h1 className="text-[2.5rem] font-bold font-impact text-center text-white leading-16">
            <a href="https://bangface.tv" className="text-blue-500 text-center">
              BANGFACE.TV
            </a>{" "}
            INSTRUCTIONS
          </h1>
          <h1 className=" text-center text-white text-[4rem] font-bold font-impact leading-16 mb-8">
            BRING A STREAMING DEVICE
          </h1>
          <div className="flex flex-wrap justify-center items-center gap-3">
            {DEVICE_LIST.map((device) => (
              <span
                key={device}
                className="inline-flex items-center text-base text-black bg-white px-5 py-2.5 rounded-full font-medium relative shadow-sm border-2 border-blue-400"
              >
                {device}
                {device === "Laptop + HDMI cable" && (
                  <span className="absolute text-white text-xs font-black px-2.5 py-1 z-100 -top-3 right-1 bg-black border border-white rounded-full">
                    BEST
                  </span>
                )}
              </span>
            ))}
          </div>
          <div className="text-lg text-white px-4 py-2 flex flex-col gap-3 items-center justify-center [&>p]:text-center max-w-2xl">
            <p className="font-bold font-impact text-[2rem]">
              Alright Hard Crew...
            </p>
            <p>
              This year,{" "}
              <span className="font-bold font-impact">BANG FACE TV</span> will
              be hosted right here on{" "}
              <a href="https://bangface.tv" className="text-blue-500">
                bangface.tv
              </a>{" "}
              and through our new app ✨
            </p>
            <p>
              We <span className="italic">highly</span> advise recreating the
              authentic{" "}
              <span className="font-bold font-impact">BANG FACE TV</span>{" "}
              experience via the actual idiot box - so bring something that can
              get online and connect to a TV.
            </p>
            <p>
              The most reliable way to watch will be through this website - just
              plug a laptop into your chalet&apos;s telly with an HDMI cable.
            </p>
            {/* <p>
              Most TVs at the resort likely do not have casting built into them.
            </p>
            <p>
              Most chalets haven&apos;t been able to get the old signal since a
              refurb at the resort.
            </p> */}
            <p>
              If the WiFi&apos;s not having it, do try hotspotting (EE tends to
              have the best signal).
            </p>
            <p>Website/App instructions to be updated here on Friday.</p>
            <p>Stay alert,</p>
            <p className="font-black font-impact animate-neon">
              BFTV HARD CREW
            </p>
          </div>
        </div>
      </div>
      <div className="hidden lg:flex absolute bottom-8 right-8 text-white font-impact text-center flex-col gap-4">
        <div className="opacity-30 text-[4rem] font-bold leading-tight">
          HDMI
          <br /> HARD CREW{" "}
        </div>
      </div>
    </div>
  )
}
