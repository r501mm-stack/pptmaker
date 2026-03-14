import React, { useState } from 'react';
import { LayoutType, LengthType, ThemeType, ProductData } from './types';
import { Presentation } from './components/Presentation';
import { GoogleGenAI, Type } from '@google/genai';
import { Loader2, Layout, FileText, Palette, Wand2, Settings, Edit3, Plus, Trash2, Download, Presentation as PresentationIcon } from 'lucide-react';
import { toJpeg } from 'html-to-image';
import jsPDF from 'jspdf';
import pptxgen from 'pptxgenjs';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export default function App() {
  const [activeTab, setActiveTab] = useState<'settings' | 'edit'>('settings');
  const [url, setUrl] = useState('');
  const [referenceUrl, setReferenceUrl] = useState('');
  const [layout, setLayout] = useState<LayoutType>('a4');
  const [length, setLength] = useState<LengthType>('single');
  const [theme, setTheme] = useState<ThemeType>('magazine');
  
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');
  const [error, setError] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  
  const [productData, setProductData] = useState<ProductData | null>(null);
  const [images, setImages] = useState<string[]>([]);

  const fetchAndParseUrl = async (targetUrl: string) => {
    if (!targetUrl) return { text: '', images: [] };
    const proxies = [
      `https://api.allorigins.win/raw?url=${encodeURIComponent(targetUrl)}`,
      `https://api.codetabs.com/v1/proxy/?quest=${encodeURIComponent(targetUrl)}`
    ];

    let html = null;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
      html = await Promise.any(
        proxies.map(async (proxyUrl) => {
          const res = await fetch(proxyUrl, { signal: controller.signal });
          if (!res.ok) throw new Error('Proxy response not ok');
          const text = await res.text();
          if (!text) throw new Error('Empty response');
          return text;
        })
      );
      clearTimeout(timeoutId);
    } catch (e) {
      clearTimeout(timeoutId);
      console.warn(`All proxies failed or timed out for ${targetUrl}:`, e);
    }

    if (!html) {
      throw new Error(`無法取得網頁內容 (${targetUrl})，請確認網址是否正確且允許公開存取。`);
    }

    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");

    const elementsToRemove = doc.querySelectorAll('script, style, noscript, iframe, nav, footer, header, aside, .menu, .sidebar, [role="navigation"]');
    elementsToRemove.forEach(el => el.remove());

    const makeAbsolute = (src: string | null) => {
      if (!src) return null;
      if (src.startsWith('http')) return src;
      if (src.startsWith('//')) return 'https:' + src;
      try { return new URL(src, new URL(targetUrl).origin).href; } catch { return src; }
    };

    const rawImages = Array.from(doc.querySelectorAll('img'));
    const validImages: string[] = [];
    
    rawImages.forEach(img => {
      const src = img.getAttribute('data-src') || img.getAttribute('data-lazy-src') || img.src;
      const absSrc = makeAbsolute(src);
      if (absSrc && !absSrc.toLowerCase().includes('data:image') && 
          !absSrc.toLowerCase().includes('.svg') && 
          !absSrc.toLowerCase().includes('.gif') && 
          !absSrc.toLowerCase().includes('logo') &&
          !absSrc.toLowerCase().includes('icon') &&
          !absSrc.toLowerCase().includes('avatar') &&
          !absSrc.toLowerCase().includes('button')) {
        
        validImages.push(absSrc);
        
        const altText = img.alt ? `(${img.alt})` : '';
        const marker = doc.createTextNode(`\n[圖片 ${altText}: ${absSrc}]\n`);
        img.parentNode?.insertBefore(marker, img);
      }
    });

    const extractedImages = [...new Set(validImages)];
    let text = doc.body.innerText || doc.body.textContent || '';
    text = text.substring(0, 50000).replace(/\s+/g, ' ').trim().substring(0, 20000);
    
    return { text, images: extractedImages };
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    setLoading(true);
    setError('');
    setProductData(null);
    setImages([]);

    try {
      setLoadingStep('正在解析網頁內容...');
      
      const mainData = await fetchAndParseUrl(url);
      let refData = { text: '', images: [] as string[] };
      
      if (referenceUrl) {
        setLoadingStep('正在解析參考提案網頁內容...');
        try {
          refData = await fetchAndParseUrl(referenceUrl);
        } catch (err) {
          console.warn('Failed to fetch reference URL, ignoring:', err);
        }
      }

      const allImages = [...new Set([...mainData.images, ...refData.images])];
      if (allImages.length > 0) {
        setImages(allImages);
      }

      setLoadingStep('AI 正在分析產品資訊與配圖...');
      
      const aiResponse = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `你是一個專業的產品行銷專家。請深度分析以下從產品網頁擷取的文字（其中包含了 [圖片: 網址] 的標記），並將其整理成結構化的 JSON 格式。
        
請提取以下資訊：
- brandName: 品牌名稱
- productName: 產品名稱
- subtitle: 簡短的英文副標題 (例如: REDEFINE OFFICE AESTHETICS)
- slogan: 簡短有力的中文標語或口號
- description: 吸引人的產品整體描述 (約 1-2 段)
- details: 更詳細的產品細節說明 (約 1-2 段)
- features: 核心特色陣列 (每個包含 'title' 標題、'desc' 詳細描述，以及 'img' 該特色的配圖網址。請務必從內文的 [圖片: 網址] 中挑選最靠近該特色敘述、最相關的圖片網址。請提取 3-6 個)
- specs: 規格陣列 (每個包含 'label' 標籤 和 'value' 數值)
- colors: 顏色陣列 (每個包含 'name' 顏色名稱 和 'hex' 色碼，例如 #1a1a1a)
- materials: 材質說明 (一段文字，可包含換行符號 \\n)
- configurations: 配置說明 (一段文字，可包含換行符號 \\n)
- lifestyleImg: 挑選一張最適合當作首頁背景的產品情境圖網址
- productImg: 挑選一張最適合當作去背展示的產品單品圖網址

主產品網頁內容：
${mainData.text}

${referenceUrl ? `參考提案網頁內容（請參考此網頁的文案風格或補充資訊，但以主產品為主）：\n${refData.text}` : ''}`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              brandName: { type: Type.STRING },
              productName: { type: Type.STRING },
              subtitle: { type: Type.STRING },
              slogan: { type: Type.STRING },
              description: { type: Type.STRING },
              details: { type: Type.STRING },
              lifestyleImg: { type: Type.STRING },
              productImg: { type: Type.STRING },
              features: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    desc: { type: Type.STRING },
                    img: { type: Type.STRING }
                  }
                }
              },
              specs: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    value: { type: Type.STRING }
                  }
                }
              },
              colors: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    hex: { type: Type.STRING }
                  }
                }
              },
              materials: { type: Type.STRING },
              configurations: { type: Type.STRING }
            },
            required: ['brandName', 'productName', 'subtitle', 'slogan', 'description', 'details', 'features', 'specs', 'colors', 'materials', 'configurations']
          }
        }
      });

      const jsonText = aiResponse.text;
      if (jsonText) {
        const parsedData = JSON.parse(jsonText) as ProductData;
        
        // Map images to parsed data (Fallback if AI didn't pick images)
        if (!parsedData.lifestyleImg) parsedData.lifestyleImg = allImages[0] || '';
        if (!parsedData.productImg) parsedData.productImg = allImages[1] || allImages[0] || '';
        parsedData.features = parsedData.features.map((f, i) => ({
          ...f,
          img: f.img || allImages[i + 2] || allImages[0] || ''
        }));
        
        setProductData(parsedData);
        setActiveTab('edit');
      } else {
        throw new Error('AI 分析失敗，請稍後再試。');
      }

    } catch (err: any) {
      console.error(err);
      setError(err.message || '發生未知錯誤');
    } finally {
      setLoading(false);
      setLoadingStep('');
    }
  };

  const handleUpdate = (field: keyof ProductData, value: any) => {
    if (!productData) return;
    setProductData({ ...productData, [field]: value });
  };

  const handleExportPDF = async () => {
    if (!productData) return;
    setIsExporting(true);
    await new Promise(resolve => setTimeout(resolve, 100)); // 讓 UI 有時間更新 loading 狀態
    try {
      const pages = document.querySelectorAll('.page-sheet');
      if (pages.length === 0) return;
      
      const pdf = new jsPDF({
        orientation: layout === 'a4' ? 'portrait' : 'landscape',
        unit: 'px',
        format: layout === 'a4' ? [794, 1123] : [1280, 720]
      });

      for (let i = 0; i < pages.length; i++) {
        const imgData = await toJpeg(pages[i] as HTMLElement, { 
          quality: 1.0,
          pixelRatio: 2,
          cacheBust: true,
        });
        if (i > 0) pdf.addPage();
        pdf.addImage(imgData, 'JPEG', 0, 0, layout === 'a4' ? 794 : 1280, layout === 'a4' ? 1123 : 720);
      }
      pdf.save(`${productData.productName}_型錄.pdf`);
    } catch (err) {
      console.error(err);
      alert('匯出 PDF 失敗，可能是因為圖片跨域限制 (CORS)。');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportPPT = async () => {
    if (!productData) return;
    setIsExporting(true);
    await new Promise(resolve => setTimeout(resolve, 100)); // 讓 UI 有時間更新 loading 狀態
    try {
      const pages = document.querySelectorAll('.page-sheet');
      if (pages.length === 0) return;

      const pptx = new pptxgen();
      if (layout === 'a4') {
        pptx.defineLayout({ name: 'A4', width: 8.27, height: 11.69 });
        pptx.layout = 'A4';
      } else {
        pptx.layout = 'LAYOUT_16x9';
      }

      for (let i = 0; i < pages.length; i++) {
        const imgData = await toJpeg(pages[i] as HTMLElement, { 
          quality: 1.0,
          pixelRatio: 2,
          cacheBust: true,
        });
        const slide = pptx.addSlide();
        slide.addImage({ data: imgData, x: 0, y: 0, w: '100%', h: '100%' });
      }
      await pptx.writeFile({ fileName: `${productData.productName}_型錄.pptx` });
    } catch (err) {
      console.error(err);
      alert('匯出 PPT 失敗，可能是因為圖片跨域限制 (CORS)。');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex h-screen w-full bg-gray-100 overflow-hidden font-sans">
      {/* Sidebar Controls */}
      <div className="w-80 bg-white border-r border-gray-200 flex flex-col shadow-sm z-10 shrink-0 h-full">
        <div className="p-4 border-b border-gray-100 bg-gray-900 text-white flex items-center gap-2 shrink-0">
          <Wand2 className="w-5 h-5 text-indigo-400" />
          <h1 className="text-lg font-bold tracking-wider">AI 產品介紹產生器</h1>
        </div>

        <div className="flex border-b border-gray-200 bg-gray-50 shrink-0">
          <button onClick={() => setActiveTab('settings')} className={`flex-1 py-3 text-sm font-medium flex justify-center items-center gap-2 transition-colors ${activeTab === 'settings' ? 'bg-white border-b-2 border-indigo-600 text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}>
            <Settings className="w-4 h-4" /> 生成設定
          </button>
          <button onClick={() => setActiveTab('edit')} disabled={!productData} className={`flex-1 py-3 text-sm font-medium flex justify-center items-center gap-2 transition-colors ${activeTab === 'edit' ? 'bg-white border-b-2 border-indigo-600 text-indigo-600' : 'text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed'}`}>
            <Edit3 className="w-4 h-4" /> 內容編輯
          </button>
        </div>

        <div className="flex-1 overflow-y-auto hide-scrollbar">
          {activeTab === 'settings' && (
            <div className="p-6">
              <form onSubmit={handleGenerate} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">產品網址 (主網址)</label>
                  <input
                    type="url"
                    required
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://example.com/product"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">參考提案網址 (選填)</label>
                  <input
                    type="url"
                    value={referenceUrl}
                    onChange={(e) => setReferenceUrl(e.target.value)}
                    placeholder="https://example.com/reference"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>

                <div className="space-y-4 pt-4 border-t border-gray-100">
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                      <Layout className="w-4 h-4" /> 版面比例
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setLayout('a4')}
                        className={`px-3 py-2 text-sm rounded-md border ${layout === 'a4' ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-medium' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                      >
                        A4 直式
                      </button>
                      <button
                        type="button"
                        onClick={() => setLayout('16:9')}
                        className={`px-3 py-2 text-sm rounded-md border ${layout === '16:9' ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-medium' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                      >
                        16:9 橫式
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                      <FileText className="w-4 h-4" /> 頁面長度
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setLength('single')}
                        className={`px-3 py-2 text-sm rounded-md border ${length === 'single' ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-medium' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                      >
                        單頁精簡版
                      </button>
                      <button
                        type="button"
                        onClick={() => setLength('double')}
                        className={`px-3 py-2 text-sm rounded-md border ${length === 'double' ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-medium' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                      >
                        雙頁完整版
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                      <Palette className="w-4 h-4" /> 視覺風格
                    </label>
                    <div className="grid grid-cols-1 gap-2">
                      <button
                        type="button"
                        onClick={() => setTheme('magazine')}
                        className={`px-3 py-2 text-sm rounded-md border text-left ${theme === 'magazine' ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-medium' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                      >
                        <span className="font-serif text-base mr-2">時尚雜誌</span> (Magazine)
                      </button>
                      <button
                        type="button"
                        onClick={() => setTheme('tech')}
                        className={`px-3 py-2 text-sm rounded-md border text-left ${theme === 'tech' ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-medium' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                      >
                        <span className="font-sans font-black text-base mr-2">簡約科技</span> (Tech)
                      </button>
                      <button
                        type="button"
                        onClick={() => setTheme('nordic')}
                        className={`px-3 py-2 text-sm rounded-md border text-left ${theme === 'nordic' ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-medium' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                      >
                        <span className="font-serif text-base mr-2">北歐溫潤</span> (Nordic)
                      </button>
                      <button
                        type="button"
                        onClick={() => setTheme('brutalist')}
                        className={`px-3 py-2 text-sm rounded-md border text-left ${theme === 'brutalist' ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-medium' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                      >
                        <span className="font-mono font-bold text-base mr-2">粗獷主義</span> (Brutalist)
                      </button>
                      <button
                        type="button"
                        onClick={() => setTheme('luxury')}
                        className={`px-3 py-2 text-sm rounded-md border text-left ${theme === 'luxury' ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-medium' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                      >
                        <span className="font-serif italic text-base mr-2">奢華精品</span> (Luxury)
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || !url}
                  className="w-full bg-indigo-600 text-white py-2.5 px-4 rounded-md font-medium hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2 transition-colors"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      生成中...
                    </>
                  ) : (
                    '開始生成'
                  )}
                </button>
              </form>

              {error && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-md">
                  {error}
                </div>
              )}
            </div>
          )}

          {activeTab === 'edit' && productData && (
            <div className="p-6 space-y-6">
              <div className="space-y-4">
                <h3 className="font-bold text-gray-800 border-b pb-2">基本資訊</h3>
                <div>
                  <label className="text-xs text-gray-500 block mb-1">品牌名稱</label>
                  <input value={productData.brandName} onChange={e => handleUpdate('brandName', e.target.value)} className="w-full px-2 py-1.5 border rounded text-sm" />
                </div>
                <div>
                  <label className="text-xs text-gray-500 block mb-1">產品名稱</label>
                  <input value={productData.productName} onChange={e => handleUpdate('productName', e.target.value)} className="w-full px-2 py-1.5 border rounded text-sm" />
                </div>
                <div>
                  <label className="text-xs text-gray-500 block mb-1">副標題 (英文)</label>
                  <input value={productData.subtitle} onChange={e => handleUpdate('subtitle', e.target.value)} className="w-full px-2 py-1.5 border rounded text-sm" />
                </div>
                <div>
                  <label className="text-xs text-gray-500 block mb-1">標語 (Slogan)</label>
                  <input value={productData.slogan} onChange={e => handleUpdate('slogan', e.target.value)} className="w-full px-2 py-1.5 border rounded text-sm" />
                </div>
                <div>
                  <label className="text-xs text-gray-500 block mb-1">產品描述</label>
                  <textarea value={productData.description} onChange={e => handleUpdate('description', e.target.value)} className="w-full px-2 py-1.5 border rounded text-sm resize-y" rows={3} />
                </div>
                <div>
                  <label className="text-xs text-gray-500 block mb-1">詳細說明</label>
                  <textarea value={productData.details} onChange={e => handleUpdate('details', e.target.value)} className="w-full px-2 py-1.5 border rounded text-sm resize-y" rows={3} />
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-bold text-gray-800 border-b pb-2">圖片設定</h3>
                <div>
                  <label className="text-xs text-gray-500 block mb-1">品牌 Logo 網址</label>
                  <input value={productData.logoUrl || ''} onChange={e => handleUpdate('logoUrl', e.target.value)} className="w-full px-2 py-1.5 border rounded text-sm" placeholder="留空則顯示品牌名稱" />
                </div>
                <div>
                  <label className="text-xs text-gray-500 block mb-1">形象照網址</label>
                  <input value={productData.lifestyleImg || ''} onChange={e => handleUpdate('lifestyleImg', e.target.value)} className="w-full px-2 py-1.5 border rounded text-sm" />
                </div>
                <div>
                  <label className="text-xs text-gray-500 block mb-1">單品照網址</label>
                  <input value={productData.productImg || ''} onChange={e => handleUpdate('productImg', e.target.value)} className="w-full px-2 py-1.5 border rounded text-sm" />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center border-b pb-2">
                  <h3 className="font-bold text-gray-800">特色介紹</h3>
                  <button onClick={() => handleUpdate('features', [...productData.features, { title: '新特色', desc: '特色描述', img: '' }])} className="text-xs text-indigo-600 flex items-center hover:text-indigo-800"><Plus className="w-3 h-3 mr-1"/> 新增</button>
                </div>
                {productData.features.map((feat, i) => (
                  <div key={i} className="p-3 bg-gray-50 border rounded relative group">
                    <input value={feat.title} onChange={e => {
                      const newFeatures = [...productData.features];
                      newFeatures[i].title = e.target.value;
                      handleUpdate('features', newFeatures);
                    }} className="w-full px-2 py-1 border rounded text-sm font-bold mb-2" placeholder="標題" />
                    <input value={feat.img || ''} onChange={e => {
                      const newFeatures = [...productData.features];
                      newFeatures[i].img = e.target.value;
                      handleUpdate('features', newFeatures);
                    }} className="w-full px-2 py-1 border rounded text-xs mb-2 text-gray-500" placeholder="圖片網址" />
                    <textarea value={feat.desc} onChange={e => {
                      const newFeatures = [...productData.features];
                      newFeatures[i].desc = e.target.value;
                      handleUpdate('features', newFeatures);
                    }} className="w-full px-2 py-1 border rounded text-sm resize-y" rows={2} placeholder="描述" />
                    <button onClick={() => {
                      const newFeatures = productData.features.filter((_, idx) => idx !== i);
                      handleUpdate('features', newFeatures);
                    }} className="absolute top-2 right-2 text-red-400 hover:text-red-600"><Trash2 className="w-4 h-4"/></button>
                  </div>
                ))}
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center border-b pb-2">
                  <h3 className="font-bold text-gray-800">規格</h3>
                  <button onClick={() => handleUpdate('specs', [...productData.specs, { label: '新規格', value: '數值' }])} className="text-xs text-indigo-600 flex items-center hover:text-indigo-800"><Plus className="w-3 h-3 mr-1"/> 新增</button>
                </div>
                {productData.specs.map((spec, i) => (
                  <div key={i} className="flex gap-2 items-center">
                    <input value={spec.label} onChange={e => {
                      const newSpecs = [...productData.specs];
                      newSpecs[i].label = e.target.value;
                      handleUpdate('specs', newSpecs);
                    }} className="w-1/3 px-2 py-1.5 border rounded text-sm" placeholder="標籤" />
                    <input value={spec.value} onChange={e => {
                      const newSpecs = [...productData.specs];
                      newSpecs[i].value = e.target.value;
                      handleUpdate('specs', newSpecs);
                    }} className="flex-1 px-2 py-1.5 border rounded text-sm" placeholder="數值" />
                    <button onClick={() => {
                      const newSpecs = productData.specs.filter((_, idx) => idx !== i);
                      handleUpdate('specs', newSpecs);
                    }} className="text-gray-400 hover:text-red-600 p-1"><Trash2 className="w-4 h-4"/></button>
                  </div>
                ))}
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center border-b pb-2">
                  <h3 className="font-bold text-gray-800">顏色</h3>
                  <button onClick={() => handleUpdate('colors', [...productData.colors, { name: '新顏色', hex: '#cccccc' }])} className="text-xs text-indigo-600 flex items-center hover:text-indigo-800"><Plus className="w-3 h-3 mr-1"/> 新增</button>
                </div>
                {productData.colors.map((color, i) => (
                  <div key={i} className="flex gap-2 items-center">
                    <input type="color" value={color.hex} onChange={e => {
                      const newColors = [...productData.colors];
                      newColors[i].hex = e.target.value;
                      handleUpdate('colors', newColors);
                    }} className="w-8 h-8 p-0 border-0 rounded cursor-pointer" />
                    <input value={color.name} onChange={e => {
                      const newColors = [...productData.colors];
                      newColors[i].name = e.target.value;
                      handleUpdate('colors', newColors);
                    }} className="flex-1 px-2 py-1.5 border rounded text-sm" placeholder="顏色名稱" />
                    <button onClick={() => {
                      const newColors = productData.colors.filter((_, idx) => idx !== i);
                      handleUpdate('colors', newColors);
                    }} className="text-gray-400 hover:text-red-600 p-1"><Trash2 className="w-4 h-4"/></button>
                  </div>
                ))}
              </div>

              <div className="space-y-4">
                <h3 className="font-bold text-gray-800 border-b pb-2">其他說明</h3>
                <div>
                  <label className="text-xs text-gray-500 block mb-1">材質說明</label>
                  <textarea value={productData.materials} onChange={e => handleUpdate('materials', e.target.value)} className="w-full px-2 py-1.5 border rounded text-sm resize-y" rows={3} />
                </div>
                <div>
                  <label className="text-xs text-gray-500 block mb-1">配置說明</label>
                  <textarea value={productData.configurations} onChange={e => handleUpdate('configurations', e.target.value)} className="w-full px-2 py-1.5 border rounded text-sm resize-y" rows={3} />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Export Buttons */}
        {productData && (
          <div className="p-4 border-t border-gray-200 bg-white grid grid-cols-2 gap-3 shrink-0">
            <button onClick={handleExportPDF} disabled={isExporting} className="flex items-center justify-center gap-2 bg-red-50 text-red-600 border border-red-200 py-2.5 rounded-md hover:bg-red-100 transition text-sm font-medium disabled:opacity-50">
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
              匯出 PDF
            </button>
            <button onClick={handleExportPPT} disabled={isExporting} className="flex items-center justify-center gap-2 bg-orange-50 text-orange-600 border border-orange-200 py-2.5 rounded-md hover:bg-orange-100 transition text-sm font-medium disabled:opacity-50">
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <PresentationIcon className="w-4 h-4" />}
              匯出 PPT
            </button>
          </div>
        )}
      </div>

      {/* Main Preview Area */}
      <div className="flex-1 relative bg-gray-200">
        <style dangerouslySetInnerHTML={{__html: `
          .hide-scrollbar::-webkit-scrollbar { display: none; }
          .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        `}} />
        {loading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-200/80 backdrop-blur-sm z-20">
            <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mb-4" />
            <p className="text-lg font-medium text-gray-800">{loadingStep}</p>
            <p className="text-sm text-gray-500 mt-2">這可能需要幾十秒的時間，請稍候...</p>
          </div>
        ) : productData ? (
          <Presentation 
            data={productData} 
            images={images} 
            layout={layout} 
            length={length} 
            theme={theme} 
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400">
            <Layout className="w-16 h-16 mb-4 opacity-20" />
            <p className="text-lg">在左側輸入產品網址並點擊生成</p>
          </div>
        )}
      </div>
    </div>
  );
}
