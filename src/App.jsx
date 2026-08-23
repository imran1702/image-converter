import React, { useState, useRef } from 'react';
import { Upload, Download, RefreshCcw, X, FileText, CheckCircle, Files } from 'lucide-react';
import { jsPDF } from "jspdf";
import logo from "../src/assets/arfoz bk.png"

const App = () => {
  const [fileList, setFileList] = useState([]);
  const [targetFormat, setTargetFormat] = useState('image/png');
  const [isConverting, setIsConverting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const dragCounter = useRef(0);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  const addFiles = (incomingFiles) => {
    const newFiles = incomingFiles.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file: file,
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : 'document'
    }));
    setFileList(prev => [...prev, ...newFiles]);
  };

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    addFiles(selectedFiles);
  };

  // --- Drag & drop handlers ---
  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current += 1;
    if (e.dataTransfer.types.includes('Files')) {
      setIsDragging(true);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current -= 1;
    if (dragCounter.current <= 0) {
      dragCounter.current = 0;
      setIsDragging(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current = 0;
    setIsDragging(false);

    const droppedFiles = Array.from(e.dataTransfer.files).filter(file =>
      file.type.startsWith('image/')
    );
    if (droppedFiles.length > 0) {
      addFiles(droppedFiles);
    }
  };
  // --- end drag & drop handlers ---

  const removeFile = (id) => {
    setFileList(fileList.filter(item => item.id !== id));
  };

  const resetForm = () => {
    setFileList([]);
    setIsConverting(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const triggerSuccess = () => {
    setShowSuccess(true);
    setTimeout(() => {
      setShowSuccess(false);
      resetForm();
    }, 3000);
  };

  const handleConvertAll = async () => {
    if (fileList.length === 0) return;
    setIsConverting(true);

    for (const item of fileList) {
      if (targetFormat === 'pdf') {
        await convertToPDF(item.file);
      } else {
        await convertImage(item.file);
      }
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    triggerSuccess();
  };

  const convertImage = (file) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = canvasRef.current;
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0);
          const dataUrl = canvas.toDataURL(targetFormat);
          const link = document.createElement('a');
          link.href = dataUrl;
          link.download = `${file.name.split('.')[0]}.${targetFormat.split('/')[1]}`;
          link.click();
          resolve();
        };
        img.src = event.target.result;
      };
      reader.readAsDataURL(file);
    });
  };

  const convertToPDF = (file) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const pdf = new jsPDF();
        pdf.addImage(event.target.result, 'JPEG', 10, 10, 190, 150);
        pdf.save(`${file.name.split('.')[0]}.pdf`);
        resolve();
      };
      reader.readAsDataURL(file);
    });
  };

  return (
    <div
      className="relative min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 overflow-x-hidden font-sans"
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >

      {/* Background Blobs */}
      <div className="absolute top-0 -left-4 w-96 h-96 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
      <div className="absolute top-0 -right-4 w-96 h-96 bg-indigo-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>

      {/* Fullscreen drag overlay */}
      {isDragging && (
        <div className="fixed inset-0 z-40 bg-indigo-900/70 backdrop-blur-sm flex items-center justify-center pointer-events-none">
          <div className="border-4 border-dashed border-indigo-300 rounded-3xl px-16 py-12 flex flex-col items-center gap-4 animate-pulse">
            <Upload className="h-14 w-14 text-indigo-200" />
            <p className="text-2xl font-black text-white tracking-tight">Drop to add photos</p>
          </div>
        </div>
      )}

      {showSuccess && (
        <div className="fixed top-10 z-50 flex items-center gap-3 bg-green-500 text-white px-8 py-4 rounded-full shadow-2xl animate-bounce">
          <CheckCircle size={24} />
          <span className="font-bold">
            {fileList.length > 1 ? "All Files Converted!" : "File Converted Successfully!"}
          </span>
        </div>
      )}

      <div className="relative z-10 max-w-4xl w-full bg-white/10 backdrop-blur-2xl rounded-3xl shadow-2xl p-8 border border-white/20">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-black text-white tracking-tighter">
              PIXEL<span className="text-indigo-400">SHIFT</span>
            </h1>
            <small className='text-amber-50'>Powered by</small>
            <img src={logo} alt="arfLogo" className="w-25" />
            <p className="text-indigo-200 font-medium mt-1">Smart Image & PDF Engine</p>
          </div>
          {fileList.length > 0 && (
            <button onClick={resetForm} className="text-red-400 hover:text-red-300 text-sm font-bold flex items-center gap-1 transition-colors">
              <X size={16} /> Clear
            </button>
          )}
        </div>

        {/* Upload & Grid Area */}
        <div className="mb-8">
          {fileList.length === 0 ? (
            <label
              className={`flex flex-col items-center justify-center border-2 border-dashed rounded-3xl h-64 cursor-pointer transition-all group
                ${isDragging
                  ? 'border-indigo-400 bg-indigo-500/10 scale-[1.01]'
                  : 'border-white/30 hover:border-indigo-400 hover:bg-white/5'}`}
            >
              <div className="bg-indigo-500/20 p-5 rounded-full mb-4 group-hover:scale-110 transition-transform">
                <Files className="h-10 w-10 text-indigo-400" />
              </div>
              <p className="text-white font-bold text-xl">Select Files</p>
              <p className="text-indigo-300 text-sm mt-1">or drag & drop photos here</p>
              <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" multiple />
            </label>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-h-80 overflow-y-auto p-2 scrollbar-hide">
              {fileList.map((item) => (
                <div key={item.id} className="relative group aspect-square rounded-2xl overflow-hidden border border-white/10 bg-black/20">
                  <button onClick={() => removeFile(item.id)} className="absolute top-2 right-2 z-20 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                    <X size={14} />
                  </button>
                  {item.preview === 'document' ? (
                    <div className="flex flex-col items-center justify-center h-full text-indigo-300">
                      <FileText size={40} />
                      <p className="text-[10px] mt-2 px-2 text-center truncate w-full font-bold">{item.file.name}</p>
                    </div>
                  ) : (
                    <img src={item.preview} alt="preview" className="w-full h-full object-cover" />
                  )}
                </div>
              ))}
              <label
                className={`flex items-center justify-center aspect-square rounded-2xl border-2 border-dashed cursor-pointer text-indigo-400 transition-all
                  ${isDragging ? 'border-indigo-400 bg-indigo-500/10' : 'border-white/20 hover:border-indigo-400'}`}
              >
                <Upload size={24} />
                <input type="file" onChange={handleFileChange} className="hidden" accept="image/*" multiple />
              </label>
            </div>
          )}
        </div>

        {/* Dynamic Action Bar */}
        <div className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 w-full">
            <label className="text-xs font-bold text-indigo-300 uppercase tracking-widest ml-1 mb-2 block">To Format</label>
            <select 
              className="w-full bg-white/5 border border-white/10 rounded-xl p-4 outline-none text-white focus:ring-2 focus:ring-indigo-500 cursor-pointer"
              value={targetFormat}
              onChange={(e) => setTargetFormat(e.target.value)}
            >
              <option className="bg-slate-800" value="image/png">PNG Image</option>
              <option className="bg-slate-800" value="image/jpeg">JPG Image</option>
              <option className="bg-slate-800" value="image/webp">WebP Image</option>
              <option className="bg-slate-800" value="pdf">PDF Document</option>
            </select>
          </div>

          <button 
            onClick={handleConvertAll}
            disabled={fileList.length === 0 || isConverting}
            className={`w-full md:w-auto px-10 py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-3 transition-all duration-300 shadow-xl
              ${fileList.length === 0 || isConverting 
                ? 'bg-slate-700 text-slate-500 cursor-not-allowed' 
                : 'bg-indigo-500 hover:bg-indigo-600 text-white active:scale-95 shadow-indigo-500/25'}`}
          >
            {isConverting ? (
              <><RefreshCcw className="animate-spin" /> Processing...</>
            ) : (
              <>
                <Download size={22} /> 
                {fileList.length > 1 ? `Convert All (${fileList.length})` : "Convert Now"}
              </>
            )}
          </button>
        </div>
        
        <canvas ref={canvasRef} className="hidden"></canvas>
      </div>
    </div>
  );
};

export default App;
