import HTMLFlipBook from "react-pageflip";
import React, {
  forwardRef,
  useState,
  useEffect,
  useRef,
} from "react";
import "./App.css";
import { Images } from "./assets/Images";
import {
  TransformWrapper,
  TransformComponent,
} from "react-zoom-pan-pinch";

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(
    window.matchMedia("(max-width: 768px)").matches
  );

  useEffect(() => {
    const media = window.matchMedia("(max-width: 768px)");

    const handler = (e) => setIsMobile(e.matches);

    media.addEventListener("change", handler);
    return () => media.removeEventListener("change", handler);
  }, []);

  return isMobile;
}

const Page = forwardRef(({ index, width, height }, ref) => {
  const isMobile = useIsMobile();

  const imageIndex = isMobile
    ? index === 0 || index === Images.length - 1
      ? index
      : index % 2 === 1
        ? index + 1
        : index - 1
    : index;

  return (
    <div className="page" ref={ref}>
      <img
        src={Images[imageIndex]}
        width={width}
        height={height}
        alt=""
        draggable={false}
      />
    </div>
  );
});

function App() {
  const ref = useRef(null);
  const zoomRef = useRef(null);
  const containerRef = useRef(null);
  const isMobile = useIsMobile();

  const [isZoomed, setIsZoomed] = useState(false);

  const [bookSize, setBookSize] = useState({
    width: 360,
    height: 530,
  });

  useEffect(() => {
    const updateBookSize = () => {
      if (!containerRef.current) return;

      const containerWidth = containerRef.current.clientWidth;
      const containerHeight = containerRef.current.clientHeight;

      const pageRatio = 360 / 530;

      let width, height;
      if (isMobile) {
        // Single page mode on mobile
        width = containerWidth;
        height = width / pageRatio;

        if (height > containerHeight) {
          height = containerHeight;
          width = height * pageRatio;
        }
      } else {
        // Double page mode on PC (spread of 2 pages)
        width = containerWidth / 2;
        height = width / pageRatio;

        if (height > containerHeight) {
          height = containerHeight;
          width = height * pageRatio;
        }
      }

      setBookSize({
        width: Math.floor(width),
        height: Math.floor(height),
      });
    };

    updateBookSize();

    const resizeObserver = new ResizeObserver(updateBookSize);

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    window.addEventListener("resize", updateBookSize);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateBookSize);
    };
  }, [isMobile]);

  return (
    <div
      style={{
        height: "100dvh",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* TOP 10% */}
      <div
        style={{
          flex: "0 0 8%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "0 20px",
        }}
      >
        <div
          style={navButtonStyle}
          onClick={() => {
            zoomRef.current?.resetTransform();
            ref.current?.pageFlip()?.flipPrev();
          }}
        >
          {'<'} עמוד הקודם
        </div>

       <div
          style={navButtonStyle}
          onClick={() => {
            zoomRef.current?.resetTransform();
            ref.current?.pageFlip()?.flipNext();
            console.log('ref?.current?.pageFlip()',ref?.current?.pageFlip());
            
          }}
        >
          עמוד הבא {'>'}
        </div>
      </div>

      {/* MIDDLE 80% */}
      <div
        ref={containerRef}
        style={{
          flex: "0 0 84%",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          overflow: "hidden",
        }}
      >
        <TransformWrapper
          ref={zoomRef}
          initialScale={1}
          minScale={1}
          maxScale={4}
          pinch={{ step: 5 }}
          disabled={true}
          doubleClick={{ disabled: true }}
          panning={{ disabled: !isZoomed }}
          onTransformed={(ref, state) => {
            setIsZoomed(state.scale > 1);
          }}
        >
          <TransformComponent>
            <div
              style={{
                pointerEvents: isZoomed ? "none" : "auto",
                touchAction: isZoomed ? "none" : "auto",
              }}
            >
              <HTMLFlipBook
                ref={ref}
                width={bookSize.width}
                height={bookSize.height}
                showCover
                usePortrait={isMobile}
                useMouseEvents={!isZoomed}
                disableFlipByClick={isZoomed}
                swipeDistance={isZoomed ? 999999 : 30}
              >
                {Images.map((_, i) => (
                  <Page
                    key={i}
                    index={i}
                    width={bookSize.width}
                    height={bookSize.height}
                  />
                ))}
              </HTMLFlipBook>
            </div>
          </TransformComponent>
        </TransformWrapper>
      </div>

      {/* BOTTOM 10% */}
      <div
        style={{
          flex: "0 0 8%",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
          direction: "rtl",
          padding: "5px",
          color: "white",
          fontSize: "12px",
        }}
      >
        החוברת נוצרה על עו״ד נוי אהרונסון, כל הזכויות שמורות.
        אין להעתיק או להפיץ את הספר ללא אישור מפורש מבעל הזכויות.
      </div>
    </div>
  );
}
const navButtonStyle = {
  color: "#fff",
  padding: "12px 20px",
  fontSize: "16px",
  fontWeight: 600,
  cursor: "pointer",
  minWidth: "120px",
};
export default App;