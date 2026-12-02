import React, { useState, useRef } from 'react';
import { Camera, Upload, Sparkles, Copy, Check, RefreshCw, Coffee, CloudRain, Monitor } from 'lucide-react';

interface ResultData {
  capturedDetails: string[];
  wangKarWai: string;
  threadsViral: string;
  trivia: string;
  tvShopping: string;
  tarot: string;
  elderMorning: string;
}

const SAMPLE_PHOTOS = [
  {
    id: 'coffee',
    name: '午後冰美式',
    icon: Coffee,
    path: '/src/assets/images/sample_iced_coffee_1796223356944.jpg',
    desc: '快融化的冰塊與凝結水珠'
  },
  {
    id: 'rain',
    name: '雨夜霓虹街角',
    icon: CloudRain,
    path: '/src/assets/images/sample_rainy_street_1796223357782.jpg',
    desc: '反光的柏油路與招牌'
  },
  {
    id: 'desk',
    name: '亂七八糟工作桌',
    icon: Monitor,
    path: '/src/assets/images/sample_messy_desk_1796223357272.jpg',
    desc: '歪掉的免洗筷與筆電畫面'
  }
];

export default function App() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string>('image/jpeg');
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [result, setResult] = useState<ResultData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedType, setCopiedType] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadingMessages = [
    "正在捕捉畫面中的光影與細節...",
    "王家衛正在點菸思索中...",
    "Threads 脆友準備群起崩潰...",
    "正在翻閱怪奇冷知識百科...",
    "電視購物總監正在調整音量...",
    "占星師正在解讀宇宙能量...",
    "長輩正在泡茶並準備早安圖..."
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    setImageMimeType(file.type || 'image/jpeg');
    const reader = new FileReader();
    reader.onload = () => {
      const base64String = (reader.result as string).split(',')[1];
      setSelectedImage(base64String);
      setResult(null);
      setError(null);
    };
    reader.readAsDataURL(file);
  };

  const handleSelectSample = async (path: string) => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(path);
      const blob = await res.blob();
      setImageMimeType(blob.type || 'image/jpeg');
      const reader = new FileReader();
      reader.onload = () => {
        const base64String = (reader.result as string).split(',')[1];
        setSelectedImage(base64String);
        setResult(null);
        setLoading(false);
      };
      reader.readAsDataURL(blob);
    } catch (err) {
      console.error(err);
      setError('載入範例圖片失敗，請直接上傳照片');
      setLoading(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      processFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleGenerate = async () => {
    if (!selectedImage) return;

    setLoading(true);
    setError(null);
    setResult(null);
    setLoadingStep(0);

    const interval = setInterval(() => {
      setLoadingStep((prev) => (prev + 1) % loadingMessages.length);
    }, 1200);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: selectedImage, mimeType: imageMimeType }),
      });

      const data = await response.json();
      clearInterval(interval);

      if (!response.ok) {
        throw new Error(data.error || '生成失敗');
      }

      setResult(data);
    } catch (err: any) {
      clearInterval(interval);
      console.error(err);
      setError(err.message || '連線伺服器發生錯誤，請稍後再試');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2000);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-zinc-900 font-sans flex flex-col selection:bg-zinc-900 selection:text-white">
      {/* Header */}
      <header className="border-b border-zinc-200 bg-white/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-lg bg-zinc-900 text-white flex items-center justify-center font-bold text-sm">
              拍
            </span>
            <span className="font-semibold tracking-tight text-zinc-900">日常隨手拍</span>
          </div>
          <div className="text-xs text-zinc-500 tracking-wide font-medium hidden sm:block">
            電影劇照與 IG 廢文靈感生成器 (6 核心風格)
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-12 flex flex-col gap-12">
        {/* Hero Title */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <h1 className="text-2xl sm:text-3xl font-light tracking-tight text-zinc-900 whitespace-nowrap overflow-x-auto pb-1">
            隨手拍張生活廢照，一秒解鎖 <span className="font-semibold">6 種人格分裂</span>
          </h1>
          <p className="text-sm text-zinc-500 leading-relaxed">
            上傳日常隨手拍，讓 AI 捕捉畫面中的微小細節，為你自動生成六種極端反差風格的爆款社群貼文！
          </p>
        </div>

        {/* Upload & Sample Section */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Left: Upload Area */}
          <div className="md:col-span-7 flex flex-col gap-4">
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-200 flex flex-col items-center justify-center min-h-[320px] bg-white group ${
                selectedImage ? 'border-zinc-300' : 'border-zinc-300 hover:border-zinc-400 hover:bg-zinc-50/50'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />

              {selectedImage ? (
                <div className="relative w-full h-full flex flex-col items-center">
                  <div className="relative rounded-xl overflow-hidden shadow-sm max-h-[280px] w-full bg-zinc-100 flex items-center justify-center">
                    <img
                      src={`data:${imageMimeType};base64,${selectedImage}`}
                      alt="Preview"
                      className="max-h-[280px] w-auto object-contain rounded-lg"
                    />
                  </div>
                  <div className="mt-4 flex items-center gap-2 text-xs text-zinc-600 bg-zinc-100 px-3 py-1.5 rounded-full font-medium">
                    <Upload className="w-3.5 h-3.5" />
                    點擊或拖曳即可更換照片
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-zinc-100 text-zinc-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Camera className="w-7 h-7 stroke-[1.5]" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-medium text-zinc-900">點擊上傳照片或將圖片拖曳至此</p>
                    <p className="text-xs text-zinc-600">支援手機拍照、截圖或任何生活隨手拍 (JPG, PNG)</p>
                  </div>
                </div>
              )}
            </div>

            {selectedImage && (
              <button
                onClick={handleGenerate}
                disabled={loading}
                className="w-full py-4 bg-zinc-900 hover:bg-zinc-800 text-white font-medium rounded-xl shadow-sm transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    <span>{loadingMessages[loadingStep]}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 text-amber-300" />
                    <span>生成 6 種靈感文案</span>
                  </>
                )}
              </button>
            )}
          </div>

          {/* Right: Quick Sample Photos */}
          <div className="md:col-span-5 flex flex-col gap-4">
            <div className="text-xs font-semibold text-zinc-600 tracking-wider uppercase">
              或者點擊下方精選範例快速試玩
            </div>
            <div className="grid grid-cols-1 gap-3">
              {SAMPLE_PHOTOS.map((sample) => {
                const IconComponent = sample.icon;
                return (
                  <button
                    key={sample.id}
                    onClick={() => handleSelectSample(sample.path)}
                    disabled={loading}
                    className="flex items-center gap-4 p-3.5 bg-white border border-zinc-200/80 rounded-xl hover:border-zinc-400 hover:shadow-sm transition-all text-left group cursor-pointer"
                  >
                    <div className="w-12 h-12 rounded-lg bg-zinc-100 flex items-center justify-center text-zinc-700 group-hover:bg-zinc-900 group-hover:text-white transition-colors shrink-0">
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm text-zinc-900">{sample.name}</div>
                      <div className="text-xs text-zinc-600 truncate">{sample.desc}</div>
                    </div>
                    <span className="text-xs font-medium text-zinc-600 group-hover:text-zinc-900 pr-2">
                      使用 →
                    </span>
                  </button>
                );
              })}
            </div>

            {!selectedImage && (
              <div className="p-4 rounded-xl bg-zinc-100/70 border border-zinc-200 text-xs text-zinc-600 leading-relaxed">
                💡 <span className="font-medium text-zinc-800">小提示：</span> 上傳照片後點擊按鈕，AI 將一次解鎖 6 種極端反差風格，包含獨家長輩圖與電視購物台叫賣風！
              </div>
            )}
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        {/* Results Section: 2 columns × 3 rows grid */}
        {result && (
          <div className="space-y-6 pt-6 border-t border-zinc-200 animate-fadeIn">
            {/* Captured Details Banner */}
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-100 rounded-full text-xs text-zinc-700 font-medium">
              <span>📸 畫面捕捉細節：</span>
              <span className="text-zinc-900 font-semibold">
                {result.capturedDetails?.join('、')}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Card 1: 王家衛文青風 */}
              <div className="bg-white border border-zinc-200 rounded-2xl p-6 flex flex-col justify-between shadow-xs hover:shadow-md transition-shadow">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold tracking-wider text-zinc-600 uppercase">
                      Style 01
                    </span>
                    <span className="text-xs px-2.5 py-1 bg-amber-50 text-amber-800 rounded-full font-medium">
                      🎬 王家衛文青風 🌧️
                    </span>
                  </div>
                  <p className="text-zinc-800 text-sm leading-relaxed font-serif">
                    「{result.wangKarWai}」
                  </p>
                </div>
                <div className="pt-6 mt-6 border-t border-zinc-100 flex items-center justify-between">
                  <span className="text-[11px] text-zinc-600">35~60 字・孤獨感與時間流逝</span>
                  <button
                    onClick={() => copyToClipboard(result.wangKarWai, 'wang')}
                    className="px-3 py-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {copiedType === 'wang' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700">已複製</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>一鍵複製</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Card 2: Threads 流量密碼風 */}
              <div className="bg-white border border-zinc-200 rounded-2xl p-6 flex flex-col justify-between shadow-xs hover:shadow-md transition-shadow">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold tracking-wider text-zinc-600 uppercase">
                      Style 02
                    </span>
                    <span className="text-xs px-2.5 py-1 bg-violet-50 text-violet-800 rounded-full font-medium">
                      🧵 Threads 流量密碼風 🫠
                    </span>
                  </div>
                  <p className="text-zinc-800 text-sm leading-relaxed">
                    「{result.threadsViral}」
                  </p>
                </div>
                <div className="pt-6 mt-6 border-t border-zinc-100 flex items-center justify-between">
                  <span className="text-[11px] text-zinc-600">35~60 字・極致厭世自嘲碎念</span>
                  <button
                    onClick={() => copyToClipboard(result.threadsViral, 'threads')}
                    className="px-3 py-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {copiedType === 'threads' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700">已複製</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>一鍵複製</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Card 3: 一本正經冷知識風 */}
              <div className="bg-white border border-zinc-200 rounded-2xl p-6 flex flex-col justify-between shadow-xs hover:shadow-md transition-shadow">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold tracking-wider text-zinc-600 uppercase">
                      Style 03
                    </span>
                    <span className="text-xs px-2.5 py-1 bg-emerald-50 text-emerald-800 rounded-full font-medium">
                      🤓 一本正經冷知識風 💡
                    </span>
                  </div>
                  <p className="text-zinc-800 text-sm leading-relaxed">
                    「{result.trivia}」
                  </p>
                </div>
                <div className="pt-6 mt-6 border-t border-zinc-100 flex items-center justify-between">
                  <span className="text-[11px] text-zinc-600">35~60 字・維基百科科普感</span>
                  <button
                    onClick={() => copyToClipboard(result.trivia, 'trivia')}
                    className="px-3 py-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {copiedType === 'trivia' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700">已複製</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>一鍵複製</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Card 4: 電視購物台浮誇叫賣風 */}
              <div className="bg-white border border-zinc-200 rounded-2xl p-6 flex flex-col justify-between shadow-xs hover:shadow-md transition-shadow">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold tracking-wider text-zinc-600 uppercase">
                      Style 04
                    </span>
                    <span className="text-xs px-2.5 py-1 bg-rose-50 text-rose-800 rounded-full font-medium">
                      📺 電視購物台浮誇叫賣風 🔥
                    </span>
                  </div>
                  <p className="text-zinc-800 text-sm leading-relaxed font-bold">
                    「{result.tvShopping}」
                  </p>
                </div>
                <div className="pt-6 mt-6 border-t border-zinc-100 flex items-center justify-between">
                  <span className="text-[11px] text-zinc-600">35~60 字・極度亢奮誇張推銷</span>
                  <button
                    onClick={() => copyToClipboard(result.tvShopping, 'tv')}
                    className="px-3 py-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {copiedType === 'tv' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700">已複製</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>一鍵複製</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Card 5: 神秘學塔羅運勢風 */}
              <div className="bg-white border border-zinc-200 rounded-2xl p-6 flex flex-col justify-between shadow-xs hover:shadow-md transition-shadow">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold tracking-wider text-zinc-600 uppercase">
                      Style 05
                    </span>
                    <span className="text-xs px-2.5 py-1 bg-indigo-50 text-indigo-800 rounded-full font-medium">
                      🔮 神秘學塔羅運勢風 ✨
                    </span>
                  </div>
                  <p className="text-zinc-800 text-sm leading-relaxed">
                    「{result.tarot}」
                  </p>
                </div>
                <div className="pt-6 mt-6 border-t border-zinc-100 flex items-center justify-between">
                  <span className="text-[11px] text-zinc-600">35~60 字・宇宙能量與開運提醒</span>
                  <button
                    onClick={() => copyToClipboard(result.tarot, 'tarot')}
                    className="px-3 py-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {copiedType === 'tarot' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700">已複製</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>一鍵複製</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Card 6: 溫馨長輩早安圖風 */}
              <div className="bg-white border border-zinc-200 rounded-2xl p-6 flex flex-col justify-between shadow-xs hover:shadow-md transition-shadow">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold tracking-wider text-zinc-600 uppercase">
                      Style 06
                    </span>
                    <span className="text-xs px-2.5 py-1 bg-orange-50 text-orange-800 rounded-full font-medium">
                      🌸 溫馨長輩早安圖風 🌞
                    </span>
                  </div>
                  <p className="text-zinc-800 text-sm leading-relaxed">
                    「{result.elderMorning}」
                  </p>
                </div>
                <div className="pt-6 mt-6 border-t border-zinc-100 flex items-center justify-between">
                  <span className="text-[11px] text-zinc-600">35~60 字・正面哲理與健康叮嚀</span>
                  <button
                    onClick={() => copyToClipboard(result.elderMorning, 'elder')}
                    className="px-3 py-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {copiedType === 'elder' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700">已複製</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>一鍵複製</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-200 py-6 text-center text-xs text-zinc-400">
        日常隨手拍 © 2026 ・ Powered by Gemini 3.5 Flash Lite
      </footer>
    </div>
  );
}
