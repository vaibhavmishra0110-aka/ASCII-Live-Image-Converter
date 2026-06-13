import { useEffect, useRef, useState } from "react";
import Webcam from "react-webcam";

function App() {
  const [resolutionIndex, setResolutionIndex] = useState(0);

  const resolutions = [
    [240, 100],
    [120, 50],
    [60, 25]
  ];

  const [Grid_colm, Grid_row] = resolutions[resolutionIndex];

  const ASCII_CHARS = " .'`^ \",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$";

  const camref = useRef(null);
  const canvasRef = useRef(null);

  const changeValue = () => {
    setResolutionIndex((prevIndex) => (prevIndex + 1) % resolutions.length);
  };

  useEffect(() => {
    let animationFrameId;
    let lastTime = 0;  
    const fpsInterval = 1000 / 60; 
  
    const converttoAscii = (timestamp) => {
      animationFrameId = requestAnimationFrame(converttoAscii);
      
      if (timestamp - lastTime < fpsInterval) return;
      lastTime = timestamp;

      const camera = camref.current;
      const canvas = canvasRef.current;
      
      if (camera && camera.video && camera.video.readyState === 4) {
        const video = camera.video;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });

        const videoWidth = video.videoWidth;
        const videoHeight = video.videoHeight;
        
        if (canvas.width !== videoWidth || canvas.height !== videoHeight) {
          canvas.width = videoWidth;
          canvas.height = videoHeight;
        }
        
        ctx.save(); 
        ctx.translate(videoWidth, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, 0, 0, videoWidth, videoHeight);
        ctx.restore(); 

        const imgData = ctx.getImageData(0, 0, videoWidth, videoHeight);
        const pixels = imgData.data;

        ctx.fillStyle = "#000000";
        ctx.fillRect(0, 0, videoWidth, videoHeight);

        const cellWidth = videoWidth / Grid_colm;
        const cellHeight = videoHeight / Grid_row;

        ctx.fillStyle = "#00ff00";
        ctx.font = `${cellHeight}px monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        const charLengthMinusOne = ASCII_CHARS.length - 1;

        for (let row = 0; row < Grid_row; row++) {
          const y = Math.floor(row * cellHeight + cellHeight / 2);
          const rowOffsetY = y * videoWidth;

          for (let col = 0; col < Grid_colm; col++) {
            const x = Math.floor(col * cellWidth + cellWidth / 2);
            const pixelIndex = (rowOffsetY + x) * 4;

            const r = pixels[pixelIndex];
            const g = pixels[pixelIndex + 1];
            const b = pixels[pixelIndex + 2];

            const brightness = 0.2126 * r + 0.7152 * g + 0.0722 * b;
            const charIndex = Math.floor((brightness / 255) * charLengthMinusOne);
            const asciiChar = ASCII_CHARS[charIndex];

            ctx.fillText(asciiChar, col * cellWidth + cellWidth / 2, y);
          }
        }
      }
    };

    animationFrameId = requestAnimationFrame(converttoAscii);
    return () => cancelAnimationFrame(animationFrameId);
  }, [Grid_colm, Grid_row]); 

  const takeScreenshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const imageURL = canvas.toDataURL("image/png");
    const downloadLink = document.createElement("a");
    downloadLink.href = imageURL;
    downloadLink.download = `ascii-art-${Date.now()}.png`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  return (
    <div className="w-screen h-screen m-0 p-0 flex flex-col md:flex-row bg-black relative overflow-hidden">
      <Webcam
        audio={false}
        mirrored={true}
        ref={camref}
        className="hidden" 
      />
      
      <div className="w-auto h-[60%] md:w-auto md:h-full flex bg-neutral-950 mt-30 md:mt-0">
        <canvas ref={canvasRef} className="w-full h-full" />
      </div>
      
      <div 
        id="region" 
        className="absolute bottom-8 right-6 h-[20%] w-[40%] rounded-lg overflow-hidden border-2 border-white/20 md:relative md:bottom-0 md:right-0 md:h-full md:w-1/2 md:rounded-none md:border-0"
      >
        <Webcam
          audio={false}
          mirrored={true}
          className="w-full h-full object-cover" 
        />
      </div>

      <div className="absolute bottom-6 left-35 -translate-x-1/2 z-50 inline flex gap-4 md:left-60">
        <button
          onClick={takeScreenshot}
          className="px-6 py-3 rounded-full bg-emerald-500 hover:bg-emerald-400 active:scale-95 transition-all text-black font-semibold shadow-lg text-sm md:text-base whitespace-nowrap mb-2"
        >
          Take Screenshot
        </button>
        <button 
          onClick={changeValue}
          className="px-6 py-3 rounded-full bg-emerald-500 hover:bg-emerald-400 active:scale-95 transition-all text-black font-semibold shadow-lg text-sm md:text-base whitespace-nowrap"
        >
          change pixel: {Grid_colm} x {Grid_row}
        </button>
      </div>
    </div>
  );
}

export default App;

// Updated V-3