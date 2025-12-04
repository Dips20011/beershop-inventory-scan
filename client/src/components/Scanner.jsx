import React, { useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader } from '@zxing/library';

export default function Scanner({ onDetected }) {
  const videoRef = useRef(null);
  const [scanning, setScanning] = useState(false);
  const qrReaderRef = useRef(null);

  // keyboard scanner fallback
  useEffect(() => {
    let buffer = '';
    let lastTime = Date.now();

    function onKey(e) {
      const now = Date.now();
      if (now - lastTime > 100) buffer = ''; // new sequence if pause >100ms
      lastTime = now;

      if (e.key === 'Enter') {
        if (buffer) {
          onDetected(buffer);
          buffer = '';
        }
      } else {
        buffer += e.key;
      }
    }

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onDetected]);

  useEffect(() => {
    // clean up on unmount
    return () => {
      stopScanner();
    };
    // eslint-disable-next-line
  }, []);

  const startScanner = async () => {
    setScanning(true);
    const codeReader = new BrowserMultiFormatReader();
    qrReaderRef.current = codeReader;

    try {
      const videoInputDevices = await codeReader.listVideoInputDevices();
      const deviceId = videoInputDevices.length > 0 ? videoInputDevices[0].deviceId : undefined;
      codeReader.decodeFromVideoDevice(deviceId, videoRef.current, (result, err) => {
        if (result) {
          // result.getText()
          onDetected(result.getText());
        }
        // ignore errors
      });
    } catch (err) {
      console.error('Camera start error', err);
      alert('Cannot access camera. Use USB scanner or allow camera permission.');
      setScanning(false);
    }
  };

  const stopScanner = () => {
    setScanning(false);
    if (qrReaderRef.current) {
      qrReaderRef.current.reset();
      qrReaderRef.current = null;
    }
  };

  return (
    <div>
      <div className="mb-2">
        {!scanning ? (
          <button onClick={startScanner} className="px-3 py-2 bg-indigo-600 text-white rounded">Start Camera Scan</button>
        ) : (
          <button onClick={stopScanner} className="px-3 py-2 bg-red-600 text-white rounded">Stop Camera</button>
        )}
      </div>

      <div className="w-full h-56 bg-black rounded overflow-hidden flex items-center justify-center">
        {scanning ? (
          <video ref={videoRef} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <div className="text-sm text-white/80">Camera inactive — or use USB scanner</div>
        )}
      </div>
    </div>
  );
}
