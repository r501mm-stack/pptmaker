import React from 'react';
import { ProductData, LayoutType, LengthType, ThemeType } from '../types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getProxyUrl(url: string | undefined) {
  if (!url) return '';
  if (url.startsWith('data:') || url.startsWith('/api/proxy-image')) return url;
  return `/api/proxy-image?url=${encodeURIComponent(url)}`;
}

interface PresentationProps {
  data: ProductData;
  images: string[];
  layout: LayoutType;
  length: LengthType;
  theme: ThemeType;
}

export function Presentation({ data, images, layout, length, theme }: PresentationProps) {
  const isA4 = layout === 'a4';
  const width = isA4 ? 794 : 1280;
  const height = isA4 ? 1123 : 720;
  
  const lifestyleImg = data.lifestyleImg || images[0] || 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=1200';
  const productImg = data.productImg || images[1] || 'https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?auto=format&fit=crop&q=80&w=800';
  
  const mappedData = {
    ...data,
    logoUrl: getProxyUrl(data.logoUrl),
    title: data.productName,
    lifestyleImg: getProxyUrl(lifestyleImg),
    productImg: getProxyUrl(productImg),
    features: data.features.map((f, i) => ({
      ...f,
      img: getProxyUrl(f.img || images[i + 2] || productImg)
    }))
  };

  return (
    <div className="w-full h-full flex flex-col gap-8 items-center bg-stone-200 overflow-y-auto p-8 pb-20">
      <div
        style={{ width: `${width}px`, height: `${height}px`, transformOrigin: 'top center' }}
        className="page-sheet shrink-0 shadow-2xl relative overflow-hidden bg-white"
      >
        {isA4 ? <A4TemplatePage1 data={mappedData} theme={theme} /> : <LandscapeTemplatePage1 data={mappedData} theme={theme} />}
      </div>
      
      {length === 'double' && (
        <div
          style={{ width: `${width}px`, height: `${height}px`, transformOrigin: 'top center' }}
          className="page-sheet shrink-0 shadow-2xl relative overflow-hidden bg-white"
        >
          {isA4 ? <A4TemplatePage2 data={mappedData} theme={theme} /> : <LandscapeTemplatePage2 data={mappedData} theme={theme} />}
        </div>
      )}
    </div>
  );
}

function BrandLogo({ data }: any) {
  if (data.logoUrl) return <img src={data.logoUrl} alt={data.brandName} className="h-8 object-contain" />;
  return <div className="font-serif text-xl tracking-widest font-semibold border-b-2 border-stone-800 pb-1 inline-block">{data.brandName}</div>;
}

function A4TemplatePage1({ data, theme }: any) {
  if (theme === 'tech') {
    return (
      <div className="w-full h-full bg-slate-950 text-slate-50 flex flex-col p-8 font-sans">
        <header className="flex justify-between items-center pb-6 border-b border-slate-800 z-10">
          {data.logoUrl ? <img src={data.logoUrl} alt="Logo" className="h-8 brightness-0 invert" /> : <div className="text-xl font-black tracking-widest">{data.brandName}</div>}
          <div className="text-[10px] tracking-[0.2em] text-blue-400 font-bold uppercase">TECH SERIES // 2026</div>
        </header>
        <div className="w-full h-[40%] mt-6 relative rounded-xl overflow-hidden shadow-2xl">
          <img src={data.lifestyleImg} alt="Lifestyle" className="w-full h-full object-cover contrast-110 grayscale-[20%]" />
          <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-slate-950 to-transparent h-1/2"></div>
          <h1 className="absolute bottom-6 left-8 text-4xl font-black tracking-tight text-white">{data.title}</h1>
        </div>
        <div className="flex-1 mt-8 grid grid-cols-2 gap-10">
          <div className="flex flex-col">
            <h2 className="text-xs tracking-widest text-blue-500 mb-4 border-l-2 border-blue-500 pl-2 line-clamp-1">{data.subtitle}</h2>
            <p className="text-sm text-slate-300 leading-relaxed mb-6 font-medium line-clamp-2">{data.slogan}</p>
            <p className="text-[13px] text-slate-400 leading-loose text-justify line-clamp-6">{data.description}</p>
          </div>
          <div className="flex flex-col gap-6">
            <div className="bg-slate-900 p-6 rounded-xl border border-slate-800">
              <h3 className="text-[10px] font-bold tracking-widest mb-4 uppercase text-slate-500">System Specs</h3>
              <ul className="space-y-3">
                {data.specs.map((spec: any, i: number) => (
                  <li key={i} className="text-xs flex justify-between border-b border-slate-800 pb-2">
                    <span className="text-slate-400">{spec.label}</span>
                    <span className="font-mono text-blue-100">{spec.value}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="h-full w-full bg-slate-800 rounded-xl overflow-hidden relative flex items-center justify-center">
               <img src={data.productImg} alt="Product" className="absolute w-[90%] h-[90%] object-contain drop-shadow-2xl mix-blend-screen" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (theme === 'nordic') {
    return (
      <div className="w-full h-full bg-[#FAF7F2] text-[#5C4D43] flex flex-col p-12 items-center">
        <header className="w-full flex justify-center pb-8 z-10">
          <BrandLogo data={data} />
        </header>
        <div className="w-full bg-white p-5 rounded-2xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.05)] border border-[#EBE5D9] flex flex-col items-center">
          <div className="w-full aspect-[4/3] rounded-xl overflow-hidden bg-[#F2EDE4] mb-8">
            <img src={data.lifestyleImg} alt="Lifestyle" className="w-full h-full object-cover sepia-[10%] hover:scale-105 transition-transform duration-700" />
          </div>
          <p className="text-[10px] tracking-[0.3em] text-amber-600 mb-2 uppercase line-clamp-1">{data.subtitle}</p>
          <h1 className="text-3xl font-serif text-[#3A312B] leading-tight mb-4 text-center line-clamp-2">{data.title}</h1>
          <p className="text-sm text-[#7A6A5E] leading-loose text-center max-w-[80%] line-clamp-4">{data.description}</p>
        </div>
        <div className="w-full flex-1 mt-8 grid grid-cols-3 gap-6">
           <div className="col-span-2 bg-white rounded-2xl p-6 border border-[#EBE5D9] flex items-center shadow-sm">
             <ul className="w-full grid grid-cols-2 gap-x-6 gap-y-4">
                {data.specs.map((spec: any, i: number) => (
                  <li key={i} className="text-xs flex flex-col">
                    <span className="text-[10px] text-amber-700/60 uppercase tracking-wider mb-1">{spec.label}</span>
                    <span className="font-medium text-[#4A3F35]">{spec.value}</span>
                  </li>
                ))}
              </ul>
           </div>
           <div className="col-span-1 bg-white rounded-2xl overflow-hidden border border-[#EBE5D9] flex items-center justify-center p-2 shadow-sm">
             <img src={data.productImg} alt="Product" className="w-full h-full object-cover rounded-xl" />
           </div>
        </div>
      </div>
    );
  }

  if (theme === 'brutalist') {
    return (
      <div className="w-full h-full bg-white text-black flex flex-col p-8 font-mono border-[12px] border-black box-border relative">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(#ccc_1px,transparent_1px)] [background-size:20px_20px] opacity-30 pointer-events-none"></div>
        <header className="flex justify-between items-start border-b-[6px] border-black pb-4 z-10">
          <div className="text-4xl font-black uppercase tracking-tighter bg-black text-white px-3 py-1">{data.brandName}</div>
          <div className="text-sm font-bold bg-[#CCFF00] px-2 py-1 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">NO. 01</div>
        </header>
        <div className="w-full h-[45%] mt-6 relative border-[4px] border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] z-10 bg-white overflow-hidden">
          <img src={data.lifestyleImg} alt="Lifestyle" className="w-full h-full object-cover grayscale contrast-125 mix-blend-multiply" />
          <div className="absolute top-4 left-4 bg-black text-white px-4 py-2 text-2xl font-black uppercase tracking-tighter mix-blend-difference">{data.title}</div>
        </div>
        <div className="flex-1 mt-8 grid grid-cols-2 gap-8 z-10">
          <div className="flex flex-col border-r-[4px] border-black pr-8">
            <h2 className="text-xl font-black uppercase bg-black text-white inline-block px-2 py-1 mb-4 self-start line-clamp-1">{data.subtitle}</h2>
            <p className="text-lg font-bold leading-tight mb-6 line-clamp-2">{data.slogan}</p>
            <p className="text-sm font-medium leading-snug text-justify line-clamp-6 border-l-[4px] border-[#CCFF00] pl-4">{data.description}</p>
          </div>
          <div className="flex flex-col gap-6">
            <div className="bg-white p-4 border-[4px] border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
              <h3 className="text-lg font-black uppercase mb-4 border-b-[4px] border-black pb-2">SPECS_</h3>
              <ul className="space-y-2">
                {data.specs.map((spec: any, i: number) => (
                  <li key={i} className="text-sm flex justify-between border-b-2 border-black border-dashed pb-1 font-bold">
                    <span className="uppercase">{spec.label}</span>
                    <span className="bg-[#CCFF00] px-1">{spec.value}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex-1 border-[4px] border-black bg-gray-100 relative overflow-hidden flex items-center justify-center p-4">
               <img src={data.productImg} alt="Product" className="w-full h-full object-contain drop-shadow-[10px_10px_0_rgba(0,0,0,0.2)] mix-blend-darken" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (theme === 'luxury') {
    return (
      <div className="w-full h-full bg-[#1A1A1A] text-[#E5E5E5] flex flex-col p-12 font-serif relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-[#2A2A2A] to-[#111111] opacity-50"></div>
        <div className="absolute inset-4 border border-[#D4AF37]/30 pointer-events-none"></div>
        <div className="absolute inset-5 border border-[#D4AF37]/10 pointer-events-none"></div>
        
        <header className="flex flex-col items-center pb-8 z-10">
          <div className="text-xs tracking-[0.4em] text-[#D4AF37] uppercase mb-4">Maison de l'Excellence</div>
          {data.logoUrl ? <img src={data.logoUrl} alt="Logo" className="h-10 brightness-0 invert opacity-90" /> : <div className="text-3xl font-light tracking-widest uppercase text-white">{data.brandName}</div>}
        </header>
        
        <div className="w-full h-[40%] mt-4 relative z-10 flex justify-center">
          <div className="w-[85%] h-full relative overflow-hidden">
            <img src={data.lifestyleImg} alt="Lifestyle" className="w-full h-full object-cover opacity-80" />
            <div className="absolute inset-0 shadow-[inset_0_0_100px_rgba(26,26,26,0.8)] pointer-events-none"></div>
          </div>
        </div>
        
        <div className="flex-1 mt-12 flex flex-col items-center z-10">
          <h2 className="text-[10px] tracking-[0.5em] text-[#D4AF37] mb-4 uppercase line-clamp-1">{data.subtitle}</h2>
          <h1 className="text-4xl font-light tracking-wide text-white mb-6 text-center line-clamp-2">{data.title}</h1>
          <p className="text-sm text-[#A0A0A0] italic text-center mb-8 max-w-[70%] line-clamp-2">{data.slogan}</p>
          
          <div className="w-full grid grid-cols-2 gap-12 mt-4">
            <div className="flex flex-col items-end text-right border-r border-[#D4AF37]/20 pr-12">
              <p className="text-xs leading-loose text-[#CCCCCC] font-light line-clamp-6">{data.description}</p>
            </div>
            <div className="flex flex-col justify-center pl-4">
              <h3 className="text-[9px] tracking-[0.3em] text-[#D4AF37] uppercase mb-6">Specifications</h3>
              <ul className="space-y-4">
                {data.specs.map((spec: any, i: number) => (
                  <li key={i} className="text-xs flex justify-between items-end border-b border-[#333333] pb-2">
                    <span className="text-[#888888] font-light tracking-wider">{spec.label}</span>
                    <span className="text-[#E5E5E5]">{spec.value}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full relative bg-[#FDFBF7] text-[#2C2C2C] overflow-hidden flex flex-col">
      <div className="absolute top-10 -left-10 text-[180px] font-serif italic text-stone-100 opacity-50 select-none z-0 tracking-tighter leading-none">Style</div>
      <header className="px-12 py-10 flex justify-between items-end z-10">
        <BrandLogo data={data} />
        <div className="text-xs tracking-[0.2em] text-stone-500 uppercase">Collection 2026</div>
      </header>
      <div className="px-12 z-10 h-[400px] relative">
        <div className="w-full h-full bg-stone-200 relative overflow-hidden">
          <img src={data.lifestyleImg} alt="Lifestyle" className="w-full h-full object-cover object-center grayscale-[20%]" />
        </div>
        <div className="absolute -bottom-16 left-20 bg-white p-8 shadow-xl max-w-[450px]">
          <p className="text-xs tracking-[0.3em] text-stone-400 mb-3 uppercase line-clamp-1">{data.subtitle}</p>
          <h1 className="text-3xl font-serif font-bold text-stone-900 leading-tight mb-4 line-clamp-2">{data.title}</h1>
          <p className="text-sm text-stone-600 leading-relaxed font-medium line-clamp-3">{data.slogan}</p>
        </div>
      </div>
      <div className="px-12 mt-28 z-10 flex-1 flex gap-10">
        <div className="w-7/12 flex flex-col justify-between pb-12">
          <div>
            <p className="text-sm leading-loose text-stone-600 text-justify mb-6 first-letter:text-5xl first-letter:font-serif first-letter:float-left first-letter:mr-3 first-letter:mt-2 line-clamp-6">{data.description}</p>
            <p className="text-sm leading-loose text-stone-500 text-justify line-clamp-4">{data.details}</p>
          </div>
          <div className="mt-8 border-t border-stone-200 pt-6">
            <h3 className="text-xs font-bold tracking-widest mb-4 uppercase">Specifications</h3>
            <ul className="space-y-2 max-w-sm">
              {data.specs.map((spec: any, i: number) => (
                <li key={i} className="text-xs flex justify-between border-b border-stone-100 pb-1">
                  <span className="text-stone-400">{spec.label}</span>
                  <span className="font-medium text-stone-700">{spec.value}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="w-5/12 pb-12 relative flex items-center justify-center">
          <div className="absolute inset-0 bg-stone-100 rounded-t-full mt-10"></div>
          <img src={data.productImg} alt="Product" className="relative z-10 w-full h-auto object-cover rounded-md shadow-2xl mix-blend-multiply" />
        </div>
      </div>
    </div>
  );
}

function A4TemplatePage2({ data, theme }: any) {
  if (theme === 'tech') {
    return (
      <div className="w-full h-full bg-slate-950 text-slate-50 flex flex-col px-10 py-10 font-sans">
        <header className="flex justify-between items-end border-b border-slate-800 pb-4 mb-6">
          <h2 className="text-2xl font-black tracking-tight text-white">FUNCTION & DETAILS</h2>
          <div className="opacity-50 grayscale scale-75 origin-right"><BrandLogo data={data} /></div>
        </header>
        <div className="flex-1 flex flex-col gap-6">
          {data.features.slice(0, 4).map((feat: any, i: number) => (
            <div key={i} className={`flex items-center gap-6 ${i % 2 !== 0 ? 'flex-row-reverse text-right' : ''}`}>
              <div className="w-1/2 aspect-video bg-slate-900 rounded-xl overflow-hidden shadow-lg border border-slate-800">
                 <img src={feat.img || data.productImg} alt={feat.title} className="w-full h-full object-cover contrast-110" />
              </div>
              <div className="w-1/2">
                 <div className={`text-[10px] text-blue-500 font-mono mb-2 ${i % 2 !== 0 ? 'justify-end' : ''}`}>FEATURE // 0{i+1}</div>
                 <h4 className="text-base font-bold text-white mb-2 line-clamp-1">{feat.title}</h4>
                 <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">{feat.desc}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 pt-6 border-t border-slate-800 grid grid-cols-2 gap-8">
           <div className="bg-slate-900 p-5 rounded-xl border border-slate-800">
             <h3 className="text-[10px] text-slate-500 uppercase tracking-widest mb-3">Materials</h3>
             <div className="text-xs text-slate-300 leading-relaxed whitespace-pre-line line-clamp-4">{data.materials}</div>
           </div>
           <div className="bg-slate-900 p-5 rounded-xl border border-slate-800 flex flex-col justify-between">
             <div>
               <h3 className="text-[10px] text-slate-500 uppercase tracking-widest mb-3">Configurations</h3>
               <div className="text-xs text-slate-300 leading-relaxed whitespace-pre-line line-clamp-4">{data.configurations}</div>
             </div>
             <div className="mt-4">
                <div className="flex gap-3">
                  {data.colors.map((color: any, i: number) => (
                    <div key={i} className="flex flex-col items-center gap-2">
                      <div className="w-5 h-5 rounded border border-slate-600" style={{ backgroundColor: color.hex }}></div>
                      <span className="text-[8px] text-slate-400">{color.name}</span>
                    </div>
                  ))}
                </div>
             </div>
           </div>
        </div>
      </div>
    );
  }

  if (theme === 'nordic') {
    return (
      <div className="w-full h-full bg-[#FAF7F2] text-[#5C4D43] flex flex-col px-12 py-12">
        <header className="text-center mb-10">
          <p className="text-[10px] tracking-[0.3em] text-amber-600 mb-2 uppercase font-bold">Details</p>
          <h2 className="text-3xl font-serif text-[#3A312B]">設計與材質細節</h2>
        </header>
        <div className="grid grid-cols-3 gap-6 flex-1">
          {data.features.slice(0, 6).map((feat: any, i: number) => (
            <div key={i} className="bg-white p-4 rounded-2xl shadow-sm border border-[#EBE5D9] flex flex-col">
              <div className="w-full aspect-square rounded-xl overflow-hidden bg-[#F2EDE4] mb-4">
                <img src={feat.img || data.productImg} alt={feat.title} className="w-full h-full object-cover" />
              </div>
              <h4 className="text-sm font-bold text-[#3A312B] mb-2 text-center line-clamp-1">{feat.title}</h4>
              <p className="text-[11px] text-[#7A6A5E] leading-relaxed text-justify line-clamp-3">{feat.desc}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 bg-white p-6 rounded-2xl shadow-sm border border-[#EBE5D9] grid grid-cols-3 gap-6">
           <div className="col-span-1">
             <h3 className="text-[10px] font-bold text-amber-700 uppercase tracking-widest mb-2 border-b border-[#EBE5D9] pb-2">Materials</h3>
             <div className="text-[11px] leading-loose text-[#5C4D43] whitespace-pre-line line-clamp-4">{data.materials}</div>
           </div>
           <div className="col-span-1">
             <h3 className="text-[10px] font-bold text-amber-700 uppercase tracking-widest mb-2 border-b border-[#EBE5D9] pb-2">Configurations</h3>
             <div className="text-[11px] leading-loose text-[#5C4D43] whitespace-pre-line line-clamp-4">{data.configurations}</div>
           </div>
           <div className="col-span-1">
             <h3 className="text-[10px] font-bold text-amber-700 uppercase tracking-widest mb-2 border-b border-[#EBE5D9] pb-2">Colors</h3>
             <div className="flex flex-wrap gap-3 mt-3">
              {data.colors.map((color: any, i: number) => (
                <div key={i} className="flex items-center gap-2 bg-[#FAF7F2] px-2 py-1 rounded-full">
                  <div className="w-3 h-3 rounded-full border border-stone-200" style={{ backgroundColor: color.hex }}></div>
                  <span className="text-[9px] text-[#5C4D43]">{color.name}</span>
                </div>
              ))}
            </div>
           </div>
        </div>
      </div>
    );
  }

  if (theme === 'brutalist') {
    return (
      <div className="w-full h-full bg-white text-black flex flex-col px-10 py-10 font-mono border-[12px] border-black box-border relative">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(#ccc_1px,transparent_1px)] [background-size:20px_20px] opacity-30 pointer-events-none"></div>
        <header className="flex justify-between items-end border-b-[6px] border-black pb-4 mb-6 z-10">
          <h2 className="text-3xl font-black tracking-tighter uppercase bg-[#CCFF00] px-2 py-1 border-[4px] border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">DETAILS_</h2>
          <div className="text-xl font-black bg-black text-white px-2 py-1">{data.brandName}</div>
        </header>
        <div className="flex-1 flex flex-col gap-6 z-10">
          {data.features.slice(0, 4).map((feat: any, i: number) => (
            <div key={i} className={`flex items-stretch gap-6 ${i % 2 !== 0 ? 'flex-row-reverse text-right' : ''}`}>
              <div className="w-1/2 aspect-video bg-white overflow-hidden border-[4px] border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                 <img src={feat.img || data.productImg} alt={feat.title} className="w-full h-full object-cover grayscale contrast-125 mix-blend-multiply" />
              </div>
              <div className="w-1/2 flex flex-col justify-center">
                 <div className={`text-[12px] font-black mb-2 bg-black text-white inline-block px-1 self-start ${i % 2 !== 0 ? 'self-end' : ''}`}>FEAT_0{i+1}</div>
                 <h4 className="text-lg font-black uppercase mb-2 line-clamp-1">{feat.title}</h4>
                 <p className="text-xs font-medium leading-relaxed line-clamp-3 border-l-[4px] border-black pl-3">{feat.desc}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 pt-6 border-t-[6px] border-black grid grid-cols-2 gap-8 z-10">
           <div className="bg-white p-5 border-[4px] border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
             <h3 className="text-sm font-black uppercase mb-3 bg-[#CCFF00] inline-block px-1">MATERIALS</h3>
             <div className="text-xs font-medium leading-relaxed whitespace-pre-line line-clamp-4">{data.materials}</div>
           </div>
           <div className="bg-white p-5 border-[4px] border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between">
             <div>
               <h3 className="text-sm font-black uppercase mb-3 bg-black text-white inline-block px-1">CONFIGS</h3>
               <div className="text-xs font-medium leading-relaxed whitespace-pre-line line-clamp-4">{data.configurations}</div>
             </div>
             <div className="mt-4 border-t-2 border-dashed border-black pt-3">
                <div className="flex flex-wrap gap-3">
                  {data.colors.map((color: any, i: number) => (
                    <div key={i} className="flex items-center gap-2 border-2 border-black px-1">
                      <div className="w-3 h-3 border-2 border-black" style={{ backgroundColor: color.hex }}></div>
                      <span className="text-[10px] font-bold uppercase">{color.name}</span>
                    </div>
                  ))}
                </div>
             </div>
           </div>
        </div>
      </div>
    );
  }

  if (theme === 'luxury') {
    return (
      <div className="w-full h-full bg-[#1A1A1A] text-[#E5E5E5] flex flex-col px-12 py-12 font-serif relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-[#2A2A2A] to-[#111111] opacity-50"></div>
        <div className="absolute inset-4 border border-[#D4AF37]/30 pointer-events-none"></div>
        <div className="absolute inset-5 border border-[#D4AF37]/10 pointer-events-none"></div>
        
        <header className="text-center mb-12 z-10 border-b border-[#D4AF37]/20 pb-8">
          <p className="text-[9px] tracking-[0.5em] text-[#D4AF37] mb-3 uppercase">Savoir-Faire</p>
          <h2 className="text-3xl font-light tracking-wide text-white">Artistry & Details</h2>
        </header>
        
        <div className="grid grid-cols-2 gap-x-12 gap-y-10 flex-1 z-10">
          {data.features.slice(0, 4).map((feat: any, i: number) => (
            <div key={i} className="flex flex-col">
              <div className="w-full aspect-[4/3] mb-5 overflow-hidden relative">
                <div className="absolute inset-0 border border-[#D4AF37]/20 z-10 pointer-events-none m-2"></div>
                <img src={feat.img || data.productImg} alt={feat.title} className="w-full h-full object-cover opacity-80" />
              </div>
              <h4 className="text-sm font-light tracking-wider text-[#D4AF37] mb-3 text-center line-clamp-1">{feat.title}</h4>
              <p className="text-[11px] text-[#A0A0A0] leading-loose text-center line-clamp-3 px-4">{feat.desc}</p>
            </div>
          ))}
        </div>
        
        <div className="mt-10 pt-8 border-t border-[#D4AF37]/20 grid grid-cols-3 gap-8 z-10">
           <div className="col-span-1 border-r border-[#D4AF37]/20 pr-6">
             <h3 className="text-[9px] tracking-[0.3em] text-[#D4AF37] uppercase mb-4 text-center">Materials</h3>
             <div className="text-[10px] leading-loose text-[#CCCCCC] font-light whitespace-pre-line line-clamp-4 text-center">{data.materials}</div>
           </div>
           <div className="col-span-1 border-r border-[#D4AF37]/20 pr-6 pl-2">
             <h3 className="text-[9px] tracking-[0.3em] text-[#D4AF37] uppercase mb-4 text-center">Configurations</h3>
             <div className="text-[10px] leading-loose text-[#CCCCCC] font-light whitespace-pre-line line-clamp-4 text-center">{data.configurations}</div>
           </div>
           <div className="col-span-1 pl-2 flex flex-col items-center">
             <h3 className="text-[9px] tracking-[0.3em] text-[#D4AF37] uppercase mb-4">Finishes</h3>
             <div className="flex flex-col gap-3 w-full px-4">
              {data.colors.map((color: any, i: number) => (
                <div key={i} className="flex items-center justify-between border-b border-[#333333] pb-2">
                  <span className="text-[10px] text-[#A0A0A0] font-light tracking-wider">{color.name}</span>
                  <div className="w-3 h-3 rounded-full border border-[#D4AF37]/50" style={{ backgroundColor: color.hex }}></div>
                </div>
              ))}
            </div>
           </div>
        </div>
      </div>
    );
  }

  const gridCols = data.features.length > 4 ? 'grid-cols-3' : 'grid-cols-2';
  return (
    <div className="w-full h-full relative bg-white text-[#2C2C2C] flex flex-col px-12 py-10">
      <header className="flex justify-between items-end border-b-2 border-stone-200/50 pb-6 mb-8">
        <div className="text-xs tracking-[0.2em] text-stone-500 uppercase font-bold">Product Features & Details</div>
        <div className="opacity-50 grayscale scale-75 origin-right"><BrandLogo data={data} /></div>
      </header>
      <div className="flex-1">
        <h2 className="text-2xl font-serif mb-8">專屬特色解析</h2>
        <div className={`grid ${gridCols} gap-x-8 gap-y-10`}>
          {data.features.map((feat: any, i: number) => (
            <div key={i} className="flex flex-col">
              <div className="w-full aspect-[4/3] bg-stone-100 mb-4 overflow-hidden rounded-sm grayscale-[10%]">
                <img src={feat.img || data.productImg} alt={feat.title} className="w-full h-full object-cover" />
              </div>
              <h4 className="text-sm font-bold opacity-90 mb-2 border-l-2 border-stone-800 pl-2 line-clamp-1">{feat.title}</h4>
              <p className="text-xs opacity-70 leading-relaxed text-justify line-clamp-3">{feat.desc}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-12 pt-8 border-t border-stone-200/50 grid grid-cols-3 gap-8 pb-4">
        <div><h3 className="text-xs font-bold tracking-widest mb-4 uppercase text-stone-500">Materials</h3><div className="text-xs leading-loose opacity-80 whitespace-pre-line line-clamp-4">{data.materials}</div></div>
        <div>
          <h3 className="text-xs font-bold tracking-widest mb-4 uppercase text-stone-500">Available Colors</h3>
          <div className="flex flex-wrap gap-4">
            {data.colors.map((color: any, i: number) => (
              <div key={i} className="flex items-center gap-2 w-full"><div className="w-5 h-5 rounded-full border border-stone-300 shadow-sm" style={{ backgroundColor: color.hex }}></div><span className="text-xs opacity-80">{color.name}</span></div>
            ))}
          </div>
        </div>
        <div><h3 className="text-xs font-bold tracking-widest mb-4 uppercase text-stone-500">Configurations</h3><div className="text-xs leading-loose opacity-80 whitespace-pre-line">{data.configurations}</div></div>
      </div>
    </div>
  );
}

function LandscapeTemplatePage1({ data, theme }: any) {
  if (theme === 'tech') {
    return (
      <div className="w-full h-full bg-[#0B1120] text-blue-50 flex p-8 gap-8 font-sans items-stretch relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[linear-gradient(#1e3a8a_1px,transparent_1px),linear-gradient(90deg,#1e3a8a_1px,transparent_1px)] bg-[size:40px_40px]"></div>
        
        <div className="w-[35%] flex flex-col justify-between relative z-10 border-l-4 border-blue-600 bg-[#0F172A]/80 backdrop-blur-sm p-8 shadow-2xl">
           <div>
             {data.logoUrl ? <img src={data.logoUrl} alt="Logo" className="h-8 w-auto object-contain brightness-0 invert mb-10" /> : <div className="text-2xl font-black tracking-widest mb-10 text-white">{data.brandName}</div>}
             <p className="text-[10px] tracking-[0.4em] text-blue-400 mb-2 uppercase font-mono border-b border-blue-900/50 pb-2 inline-block line-clamp-1">SYS.01 // {data.subtitle}</p>
             <h1 className="text-4xl font-black leading-tight mb-4 tracking-tight text-white mt-4 line-clamp-2">{data.title}</h1>
             <p className="text-sm text-blue-200 mb-6 font-medium line-clamp-2">{data.slogan}</p>
             <p className="text-[11px] text-slate-400 leading-relaxed text-justify line-clamp-5">{data.description}</p>
           </div>
           
           <div className="mt-8">
             <div className="flex items-center gap-2 mb-4">
               <div className="w-2 h-2 bg-blue-500 animate-pulse"></div>
               <h3 className="text-[10px] font-black tracking-widest text-slate-300 uppercase font-mono">Core Specifications</h3>
             </div>
             <ul className="grid grid-cols-2 gap-x-4 gap-y-4">
              {data.specs.map((spec: any, i: number) => (
                <li key={i} className="flex flex-col bg-[#1E293B] p-3 rounded border border-slate-700/50">
                  <span className="text-[9px] text-blue-400 uppercase font-bold tracking-wider">{spec.label}</span>
                  <span className="text-xs font-mono mt-1 text-slate-100">{spec.value}</span>
                </li>
              ))}
             </ul>
           </div>
        </div>

        <div className="w-[65%] h-full relative z-10 p-2">
           <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-blue-500"></div>
           <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-blue-500"></div>
           <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-blue-500"></div>
           <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-blue-500"></div>
           
           <div className="w-full h-full bg-slate-900 overflow-hidden relative">
             <img src={data.lifestyleImg} alt="Lifestyle" className="w-full h-full object-cover contrast-125 opacity-90 mix-blend-luminosity" />
             <div className="absolute inset-0 bg-gradient-to-t from-[#0B1120] via-transparent to-transparent opacity-80"></div>
             
             <div className="absolute bottom-10 right-10 w-1/3 bg-slate-800/80 backdrop-blur-md p-4 border border-slate-700 rounded-lg shadow-2xl">
               <img src={data.productImg} className="w-full h-auto object-contain mix-blend-screen" alt="Product Detail"/>
             </div>
           </div>
        </div>
      </div>
    );
  }

  if (theme === 'nordic') {
    return (
      <div className="w-full h-full bg-[#EBE5D9] flex items-center justify-center p-12 text-[#5C4D43] relative overflow-hidden">
        <div className="absolute -top-20 -right-20 text-[250px] font-serif text-white/40 italic select-none">Living</div>
        
        <div className="w-full h-full bg-[#FAF7F2] rounded-[3rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] flex overflow-hidden border border-white z-10 relative">
          
          <div className="w-[45%] p-14 flex flex-col justify-center relative">
            <div className="mb-10">
              {data.logoUrl ? <img src={data.logoUrl} alt="Logo" className="h-8 object-contain" /> : <div className="text-xl font-serif font-bold text-amber-900">{data.brandName}</div>}
            </div>
            
            <p className="text-[10px] tracking-[0.3em] text-amber-600 mb-4 uppercase font-bold line-clamp-1">{data.subtitle}</p>
            <h1 className="text-4xl font-serif text-[#3A312B] leading-snug mb-6 line-clamp-2">{data.title}</h1>
            <div className="w-12 h-[2px] bg-amber-700/30 mb-6"></div>
            
            <p className="text-sm font-medium text-[#5C4D43] mb-4 line-clamp-2">{data.slogan}</p>
            <p className="text-[12px] text-[#7A6A5E] leading-relaxed text-justify mb-10 line-clamp-5">{data.description}</p>
            
            <div className="bg-white/60 rounded-2xl p-5 border border-white">
              <h3 className="text-[10px] font-bold text-amber-800/60 uppercase tracking-widest mb-3">Dimensions & Details</h3>
              <div className="grid grid-cols-2 gap-y-3 gap-x-4">
                {data.specs.map((spec: any, i: number) => (
                  <div key={i} className="flex flex-col">
                    <span className="text-[9px] text-[#7A6A5E] uppercase tracking-wider">{spec.label}</span>
                    <span className="text-[11px] font-bold text-[#3A312B] mt-0.5">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="w-[55%] p-6 pl-0">
            <div className="w-full h-full rounded-[2.5rem] overflow-hidden relative shadow-inner">
              <img src={data.lifestyleImg} alt="Lifestyle" className="w-full h-full object-cover sepia-[15%] hover:scale-105 transition-transform duration-1000" />
            </div>
          </div>

        </div>
      </div>
    );
  }

  if (theme === 'brutalist') {
    return (
      <div className="w-full h-full bg-white text-black flex p-8 gap-8 font-mono border-[16px] border-black box-border relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(#ccc_1px,transparent_1px)] [background-size:20px_20px] opacity-30 pointer-events-none"></div>
        
        <div className="w-[40%] flex flex-col justify-between relative z-10 border-[6px] border-black bg-white p-6 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
           <div>
             <div className="text-3xl font-black tracking-tighter uppercase bg-black text-white px-2 py-1 inline-block mb-8">{data.brandName}</div>
             <p className="text-sm font-bold bg-[#CCFF00] px-2 py-1 border-[3px] border-black inline-block mb-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] uppercase">NO. 01 // {data.subtitle}</p>
             <h1 className="text-5xl font-black leading-none mb-4 tracking-tighter uppercase line-clamp-2">{data.title}</h1>
             <p className="text-base font-bold mb-6 line-clamp-2">{data.slogan}</p>
             <p className="text-xs font-medium leading-relaxed text-justify line-clamp-5 border-l-[4px] border-[#CCFF00] pl-3">{data.description}</p>
           </div>
           
           <div className="mt-6 border-t-[4px] border-black pt-4">
             <h3 className="text-sm font-black uppercase mb-3 bg-black text-white inline-block px-1">SPECS_</h3>
             <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
              {data.specs.map((spec: any, i: number) => (
                <li key={i} className="flex flex-col border-b-2 border-black border-dashed pb-1">
                  <span className="text-[10px] font-bold uppercase">{spec.label}</span>
                  <span className="text-xs font-black bg-[#CCFF00] inline-block px-1 mt-1 self-start">{spec.value}</span>
                </li>
              ))}
             </ul>
           </div>
        </div>

        <div className="w-[60%] h-full relative z-10 border-[6px] border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] bg-gray-100 overflow-hidden">
           <img src={data.lifestyleImg} alt="Lifestyle" className="w-full h-full object-cover grayscale contrast-125 mix-blend-multiply" />
           <div className="absolute bottom-6 right-6 w-2/5 bg-white border-[4px] border-black p-2 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
             <img src={data.productImg} className="w-full h-auto object-contain mix-blend-darken" alt="Product Detail"/>
           </div>
        </div>
      </div>
    );
  }

  if (theme === 'luxury') {
    return (
      <div className="w-full h-full bg-[#1A1A1A] text-[#E5E5E5] flex p-10 gap-12 font-serif relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-[#2A2A2A] to-[#111111] opacity-50"></div>
        <div className="absolute inset-6 border border-[#D4AF37]/30 pointer-events-none"></div>
        <div className="absolute inset-8 border border-[#D4AF37]/10 pointer-events-none"></div>
        
        <div className="w-[45%] flex flex-col justify-center relative z-10 pr-8 border-r border-[#D4AF37]/20">
           <div className="mb-12">
             {data.logoUrl ? <img src={data.logoUrl} alt="Logo" className="h-10 w-auto object-contain brightness-0 invert opacity-90 mb-6" /> : <div className="text-2xl font-light tracking-widest uppercase text-white mb-6">{data.brandName}</div>}
             <p className="text-[10px] tracking-[0.5em] text-[#D4AF37] mb-4 uppercase line-clamp-1">{data.subtitle}</p>
             <h1 className="text-5xl font-light leading-tight mb-6 tracking-wide text-white line-clamp-2">{data.title}</h1>
             <p className="text-sm text-[#A0A0A0] italic mb-8 line-clamp-2">{data.slogan}</p>
             <p className="text-xs leading-loose text-[#CCCCCC] font-light text-justify line-clamp-5">{data.description}</p>
           </div>
           
           <div>
             <h3 className="text-[9px] tracking-[0.4em] text-[#D4AF37] uppercase mb-6">Specifications</h3>
             <ul className="grid grid-cols-2 gap-x-8 gap-y-4">
              {data.specs.map((spec: any, i: number) => (
                <li key={i} className="flex flex-col border-b border-[#333333] pb-2">
                  <span className="text-[9px] text-[#888888] font-light tracking-wider uppercase mb-1">{spec.label}</span>
                  <span className="text-xs text-[#E5E5E5]">{spec.value}</span>
                </li>
              ))}
             </ul>
           </div>
        </div>

        <div className="w-[55%] h-full relative z-10 flex items-center justify-center">
           <div className="w-full h-[90%] relative overflow-hidden">
             <div className="absolute inset-0 border border-[#D4AF37]/20 z-10 pointer-events-none m-4"></div>
             <img src={data.lifestyleImg} alt="Lifestyle" className="w-full h-full object-cover opacity-80" />
             <div className="absolute inset-0 shadow-[inset_0_0_80px_rgba(26,26,26,0.8)] pointer-events-none"></div>
             
             <div className="absolute bottom-8 right-8 w-1/2 p-4 bg-[#1A1A1A]/60 backdrop-blur-md border border-[#D4AF37]/30">
               <img src={data.productImg} className="w-full h-auto object-contain" alt="Product Detail"/>
             </div>
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-[#1A1A1A] text-stone-100 flex relative overflow-hidden">
      <div className="absolute top-0 bottom-0 left-[60%] w-[1px] bg-stone-500/30 z-20"></div>
      
      <div className="w-[60%] h-full relative z-10">
        <img src={data.lifestyleImg} alt="Lifestyle" className="w-full h-full object-cover opacity-80" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent"></div>
        <div className="absolute top-12 left-12">
          {data.logoUrl ? <img src={data.logoUrl} alt={data.brandName} className="h-10 object-contain brightness-0 invert opacity-90" /> : <div className="text-xl tracking-[0.3em] font-light text-white mb-2 font-serif">{data.brandName}</div>}
        </div>
        <div className="absolute bottom-16 left-12 max-w-xl">
          <p className="text-xs tracking-[0.4em] text-stone-300 mb-4 uppercase font-bold">{data.subtitle}</p>
          <h1 className="text-5xl font-serif text-white leading-tight mb-4 tracking-wide">{data.title}</h1>
          <p className="text-lg text-stone-300 font-light tracking-wide border-l-2 border-stone-500 pl-4">{data.slogan}</p>
        </div>
      </div>

      <div className="w-[40%] h-full bg-[#F5F2EC] text-[#2C2C2C] p-12 flex flex-col justify-between z-10 relative">
        <div className="absolute top-4 right-4 text-7xl font-serif italic text-stone-100 select-none">Focus</div>
        <div className="relative z-10"><p className="text-sm leading-relaxed opacity-80 mb-4 text-justify line-clamp-6">{data.description}</p></div>
        <div className="relative h-64 w-full flex items-center justify-center my-6 z-10">
          <div className="absolute inset-0 bg-[#E8E4DB] transform -skew-y-3"></div>
          <img src={data.productImg} alt="Product" className="relative z-10 h-[110%] w-auto object-cover shadow-2xl mix-blend-multiply grayscale-[10%] rounded-sm" />
        </div>
        <div className="z-10">
          <h3 className="text-[10px] font-bold tracking-widest mb-3 uppercase text-stone-500">Dimensions & Specs</h3>
          <ul className="space-y-1">
            {data.specs.map((spec: any, i: number) => (
              <li key={i} className="text-xs flex justify-between border-b border-stone-200/50 pb-1"><span className="opacity-60">{spec.label}</span><span className="font-medium opacity-90">{spec.value}</span></li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function LandscapeTemplatePage2({ data, theme }: any) {
  if (theme === 'tech') {
    return (
      <div className="w-full h-full bg-[#050B14] text-white flex flex-col p-10 font-sans relative overflow-hidden">
        <div className="absolute top-20 left-0 w-full h-[1px] bg-blue-900/30"></div>
        <header className="flex justify-between items-end pb-4 mb-8 z-10">
          <h2 className="text-3xl font-black tracking-tight text-white uppercase flex items-center gap-4">
            <span className="w-4 h-4 bg-blue-600 block"></span> System Details
          </h2>
          <div className="text-[10px] font-mono text-blue-500 uppercase tracking-widest">{data.title} // SPECS</div>
        </header>
        
        <div className="flex flex-1 gap-6 z-10">
          <div className="w-[70%] grid grid-cols-3 gap-6">
             {data.features.slice(0,3).map((feat: any, i: number) => (
              <div key={i} className="flex flex-col bg-[#0F172A] p-1 rounded-xl border border-blue-900/30 hover:border-blue-500/50 transition-colors shadow-lg">
                <div className="w-full h-40 bg-[#050B14] mb-4 overflow-hidden rounded-lg relative">
                  <div className="absolute top-2 left-2 bg-black/60 text-blue-400 text-[8px] px-2 py-1 font-mono z-10 rounded">FTR.0{i+1}</div>
                  <img src={feat.img || data.productImg} alt={feat.title} className="w-full h-full object-cover contrast-125 mix-blend-luminosity hover:mix-blend-normal transition-all duration-500" />
                </div>
                <div className="px-4 pb-4">
                  <h4 className="text-sm font-bold text-blue-300 mb-2">{feat.title}</h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed text-justify line-clamp-4">{feat.desc}</p>
                </div>
              </div>
            ))}
          </div>
          
          <div className="w-[30%] flex flex-col gap-4">
            <div className="bg-gradient-to-br from-[#0F172A] to-[#0B1120] p-6 rounded-xl border border-slate-800 flex-1 shadow-inner">
               <h3 className="text-[10px] font-black tracking-widest text-slate-500 uppercase mb-3 flex items-center gap-2"><span className="w-1 h-1 bg-blue-500"></span>Materials</h3>
               <div className="text-[11px] text-slate-300 leading-loose whitespace-pre-line line-clamp-4">{data.materials}</div>
            </div>
            <div className="bg-gradient-to-br from-[#0F172A] to-[#0B1120] p-6 rounded-xl border border-slate-800 flex-1 shadow-inner">
               <h3 className="text-[10px] font-black tracking-widest text-slate-500 uppercase mb-3 flex items-center gap-2"><span className="w-1 h-1 bg-blue-500"></span>Configurations</h3>
               <div className="text-[11px] text-slate-300 leading-loose whitespace-pre-line line-clamp-4">{data.configurations}</div>
            </div>
            <div className="bg-[#0F172A] p-5 rounded-xl border border-slate-800">
               <h3 className="text-[10px] font-black tracking-widest text-slate-500 uppercase mb-3">Color Options</h3>
               <div className="flex flex-wrap gap-3">
                 {data.colors.map((color: any, i: number) => (
                  <div key={i} className="flex items-center gap-2 bg-[#050B14] px-2 py-1 rounded border border-slate-800">
                    <div className="w-3 h-3 rounded-sm border border-slate-600 shadow-sm" style={{ backgroundColor: color.hex }}></div>
                    <span className="text-[9px] text-slate-300 font-mono">{color.name}</span>
                  </div>
                 ))}
               </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (theme === 'nordic') {
    return (
      <div className="w-full h-full bg-[#EBE5D9] text-[#5C4D43] flex flex-col p-12">
        <header className="flex justify-between items-center border-b border-stone-300/50 pb-4 mb-8">
          <h2 className="text-3xl font-serif font-bold text-[#3A312B]">設計與材質細節</h2>
          <BrandLogo data={data} />
        </header>
        
        <div className="flex flex-1 gap-10">
          <div className="w-[45%] h-full flex flex-col relative">
            {data.features[0] && (
              <div className="w-full h-full bg-white rounded-[2.5rem] shadow-sm p-3 flex flex-col">
                 <div className="w-full h-48 bg-[#F2EDE4] rounded-[2rem] overflow-hidden mb-5">
                   <img src={data.features[0].img || data.productImg} alt={data.features[0].title} className="w-full h-full object-cover sepia-[15%]" />
                 </div>
                 <div className="px-4 flex-1">
                   <h4 className="text-xl font-serif font-bold text-[#3A312B] mb-3 line-clamp-1">{data.features[0].title}</h4>
                   <p className="text-[12px] text-[#7A6A5E] leading-relaxed text-justify line-clamp-6">{data.features[0].desc}</p>
                 </div>
              </div>
            )}
          </div>

          <div className="w-[55%] flex flex-col gap-6">
            <div className="grid grid-cols-2 gap-6 h-[45%]">
              {data.features.slice(1, 3).map((feat: any, i: number) => (
                <div key={i} className="flex bg-white p-2 rounded-[1.5rem] shadow-sm items-center gap-4">
                  <div className="w-24 h-24 rounded-2xl overflow-hidden shrink-0 bg-[#F2EDE4]">
                    <img src={feat.img || data.productImg} alt={feat.title} className="w-full h-full object-cover sepia-[10%]" />
                  </div>
                  <div className="pr-3">
                    <h4 className="text-sm font-bold text-[#3A312B] mb-1">{feat.title}</h4>
                    <p className="text-[9px] text-[#7A6A5E] leading-relaxed line-clamp-3">{feat.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="flex flex-1 gap-6">
              <div className="flex-1 bg-white p-6 rounded-[2rem] shadow-sm flex flex-col justify-center">
                <h3 className="text-[10px] font-bold text-amber-700 uppercase tracking-widest mb-3 border-b border-[#EBE5D9] pb-2">Materials & Config</h3>
                <div className="text-[10px] leading-loose text-[#5C4D43] whitespace-pre-line line-clamp-4 mb-2">{data.materials}</div>
                <div className="text-[10px] leading-loose text-[#5C4D43] whitespace-pre-line line-clamp-3">{data.configurations}</div>
              </div>
              <div className="w-[40%] bg-white p-6 rounded-[2rem] shadow-sm flex flex-col justify-center">
                <h3 className="text-[10px] font-bold text-amber-700 uppercase tracking-widest mb-4 border-b border-[#EBE5D9] pb-2">Colors</h3>
                <div className="flex flex-wrap gap-4">
                  {data.colors.map((color: any, i: number) => (
                    <div key={i} className="flex flex-col items-center gap-1.5">
                      <div className="w-7 h-7 rounded-full shadow-inner border-2 border-white ring-1 ring-stone-200" style={{ backgroundColor: color.hex }}></div>
                      <span className="text-[8px] text-[#7A6A5E]">{color.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (theme === 'brutalist') {
    return (
      <div className="w-full h-full bg-white text-black flex flex-col p-8 font-mono border-[16px] border-black box-border relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(#ccc_1px,transparent_1px)] [background-size:20px_20px] opacity-30 pointer-events-none"></div>
        <header className="flex justify-between items-end pb-4 mb-6 z-10 border-b-[6px] border-black">
          <h2 className="text-4xl font-black tracking-tighter uppercase bg-[#CCFF00] px-2 py-1 inline-block border-[3px] border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            DETAILS_
          </h2>
          <div className="text-xs font-bold uppercase bg-black text-white px-2 py-1">{data.title} // SPECS</div>
        </header>
        
        <div className="flex flex-1 gap-6 z-10">
          <div className="w-[65%] grid grid-cols-3 gap-6">
             {data.features.slice(0,3).map((feat: any, i: number) => (
              <div key={i} className="flex flex-col bg-white p-2 border-[4px] border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                <div className="w-full h-36 bg-gray-200 mb-3 overflow-hidden border-[2px] border-black relative">
                  <div className="absolute top-0 left-0 bg-black text-white text-[10px] px-2 py-1 font-bold z-10 uppercase">FEAT.0{i+1}</div>
                  <img src={feat.img || data.productImg} alt={feat.title} className="w-full h-full object-cover grayscale contrast-125 mix-blend-multiply" />
                </div>
                <div className="px-1 flex-1 flex flex-col">
                  <h4 className="text-sm font-black uppercase mb-1 line-clamp-1 bg-black text-white inline-block self-start px-1">{feat.title}</h4>
                  <p className="text-[10px] font-medium leading-relaxed text-justify line-clamp-4 mt-2">{feat.desc}</p>
                </div>
              </div>
            ))}
          </div>
          
          <div className="w-[35%] flex flex-col gap-4">
            <div className="bg-white p-4 border-[4px] border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex-1">
               <h3 className="text-xs font-black uppercase mb-2 bg-[#CCFF00] inline-block px-1 border-[2px] border-black">MATERIALS</h3>
               <div className="text-[10px] font-medium leading-loose whitespace-pre-line line-clamp-4">{data.materials}</div>
            </div>
            <div className="bg-white p-4 border-[4px] border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex-1">
               <h3 className="text-xs font-black uppercase mb-2 bg-[#CCFF00] inline-block px-1 border-[2px] border-black">CONFIG</h3>
               <div className="text-[10px] font-medium leading-loose whitespace-pre-line line-clamp-4">{data.configurations}</div>
            </div>
            <div className="bg-black text-white p-4 border-[4px] border-black shadow-[8px_8px_0px_0px_rgba(204,255,0,1)]">
               <h3 className="text-xs font-black uppercase mb-3">COLORS_</h3>
               <div className="flex flex-wrap gap-3">
                 {data.colors.map((color: any, i: number) => (
                  <div key={i} className="flex items-center gap-2 bg-white text-black px-2 py-1 border-[2px] border-black">
                    <div className="w-3 h-3 border-[2px] border-black" style={{ backgroundColor: color.hex }}></div>
                    <span className="text-[9px] font-bold uppercase">{color.name}</span>
                  </div>
                 ))}
               </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (theme === 'luxury') {
    return (
      <div className="w-full h-full bg-[#1A1A1A] text-[#E5E5E5] flex flex-col p-12 font-serif relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-[#2A2A2A] to-[#111111] opacity-50"></div>
        <div className="absolute inset-6 border border-[#D4AF37]/30 pointer-events-none"></div>
        <div className="absolute inset-8 border border-[#D4AF37]/10 pointer-events-none"></div>
        
        <header className="flex justify-between items-end pb-6 mb-8 z-10 border-b border-[#D4AF37]/30">
          <h2 className="text-3xl font-light tracking-wide text-white uppercase flex items-center gap-4">
            <span className="w-8 h-[1px] bg-[#D4AF37] block"></span> Craftsmanship & Details
          </h2>
          <div className="text-[9px] tracking-[0.4em] text-[#D4AF37] uppercase">{data.title}</div>
        </header>
        
        <div className="flex flex-1 gap-10 z-10">
          <div className="w-[60%] grid grid-cols-2 gap-8">
             {data.features.slice(0,4).map((feat: any, i: number) => (
              <div key={i} className="flex flex-col group">
                <div className="w-full h-32 bg-[#2A2A2A] mb-4 overflow-hidden relative border border-[#D4AF37]/20">
                  <div className="absolute inset-0 shadow-[inset_0_0_20px_rgba(26,26,26,0.8)] z-10 pointer-events-none"></div>
                  <img src={feat.img || data.productImg} alt={feat.title} className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-700" />
                </div>
                <div>
                  <h4 className="text-sm font-light text-[#D4AF37] mb-2 uppercase tracking-wide">{feat.title}</h4>
                  <p className="text-[10px] text-[#A0A0A0] leading-relaxed text-justify line-clamp-3 font-light">{feat.desc}</p>
                </div>
              </div>
            ))}
          </div>
          
          <div className="w-[40%] flex flex-col gap-6 pl-6 border-l border-[#D4AF37]/20">
            <div className="flex-1">
               <h3 className="text-[9px] tracking-[0.4em] text-[#D4AF37] uppercase mb-4">Materials</h3>
               <div className="text-[11px] text-[#CCCCCC] leading-loose whitespace-pre-line line-clamp-5 font-light">{data.materials}</div>
            </div>
            <div className="flex-1">
               <h3 className="text-[9px] tracking-[0.4em] text-[#D4AF37] uppercase mb-4">Configurations</h3>
               <div className="text-[11px] text-[#CCCCCC] leading-loose whitespace-pre-line line-clamp-5 font-light">{data.configurations}</div>
            </div>
            <div>
               <h3 className="text-[9px] tracking-[0.4em] text-[#D4AF37] uppercase mb-4">Finishes</h3>
               <div className="flex flex-wrap gap-4">
                 {data.colors.map((color: any, i: number) => (
                  <div key={i} className="flex flex-col items-center gap-2">
                    <div className="w-6 h-6 rounded-full border border-[#D4AF37]/50 shadow-[0_0_10px_rgba(212,175,55,0.2)]" style={{ backgroundColor: color.hex }}></div>
                    <span className="text-[8px] text-[#888888] tracking-wider uppercase">{color.name}</span>
                  </div>
                 ))}
               </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const gridCols = data.features.length > 4 ? 'grid-cols-3' : 'grid-cols-3'; 
  return (
    <div className="w-full h-full bg-white text-[#2C2C2C] flex flex-col p-12 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[30%] h-full bg-[#F5F2EC] z-0"></div>
      <header className="flex justify-between items-end border-b border-stone-800 pb-4 mb-8 z-10">
        <h2 className="text-3xl font-serif font-bold tracking-wide text-stone-900">Features & Details</h2>
        <div className="text-[10px] tracking-[0.2em] text-stone-500 uppercase font-bold">{data.title}</div>
      </header>
      <div className="flex flex-1 gap-12 z-10">
        <div className="w-[65%] flex flex-col">
          <div className={`grid ${gridCols} gap-6`}>
            {data.features.map((feat: any, i: number) => (
              <div key={i} className="flex flex-col">
                <div className="w-full aspect-[16/10] bg-stone-100 mb-3 overflow-hidden rounded-sm shadow-sm grayscale-[10%]">
                  <img src={feat.img || data.productImg} alt={feat.title} className="w-full h-full object-cover" />
                </div>
                <h4 className="text-sm font-bold opacity-90 mb-1 line-clamp-1">{feat.title}</h4>
                <div className="w-6 h-[2px] bg-stone-800 mb-2"></div>
                <p className="text-[11px] opacity-70 leading-relaxed text-justify line-clamp-4">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="w-[35%] flex flex-col gap-8 pr-6">
          <div><h3 className="text-xs font-bold tracking-widest mb-3 uppercase text-stone-500 border-l-2 border-stone-800 pl-2">Materials</h3><div className="text-[11px] leading-loose opacity-80 whitespace-pre-line pl-2 line-clamp-4">{data.materials}</div></div>
          <div><h3 className="text-xs font-bold tracking-widest mb-3 uppercase text-stone-500 border-l-2 border-stone-800 pl-2">Configurations</h3><div className="text-[11px] leading-loose opacity-80 whitespace-pre-line pl-2 line-clamp-4">{data.configurations}</div></div>
          <div>
            <h3 className="text-xs font-bold tracking-widest mb-3 uppercase text-stone-500 border-l-2 border-stone-800 pl-2">Available Colors</h3>
            <div className="flex gap-4 pl-2 mt-2">
              {data.colors.map((color: any, i: number) => (
                <div key={i} className="flex flex-col items-center gap-1"><div className="w-6 h-6 rounded-full border border-stone-300 shadow-sm" style={{ backgroundColor: color.hex }}></div><span className="text-[9px] opacity-80">{color.name}</span></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
