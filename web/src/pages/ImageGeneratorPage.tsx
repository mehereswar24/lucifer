import { useState } from "react";
import { Button } from "@neptune-research/ui/ui/components/button";
import { Input } from "@neptune-research/ui/ui/components/input";
import { Label } from "@neptune-research/ui/ui/components/label";
import { Card, CardContent, CardHeader, CardTitle } from "@neptune-research/ui/ui/components/card";
import { Spinner } from "@neptune-research/ui/ui/components/spinner";
import { useToast } from "@neptune-research/ui/hooks/use-toast";
import { Sparkles, Image as ImageIcon, Settings2, Download } from "lucide-react";

export default function ImageGeneratorPage() {
  const { showToast } = useToast();
  const [prompt, setPrompt] = useState("");
  const [width, setWidth] = useState(832);
  const [height, setHeight] = useState(1216);
  const [steps, setSteps] = useState(30);
  const [cfg, setCfg] = useState(5.5);
  const [generating, setGenerating] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  
  const [progress, setProgress] = useState(0);
  const [eta, setEta] = useState<number | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  
  // Track advanced settings toggle
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleDownload = () => {
    if (!image) return;
    const a = document.createElement('a');
    a.href = image;
    a.download = `generation-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      showToast("Prompt cannot be empty!", "error");
      return;
    }
    setGenerating(true);
    setProgress(0);
    setEta(null);
    setPreviewImage(null);

    const pollInterval = setInterval(async () => {
      try {
        const pRes = await fetch("http://127.0.0.1:7861/sdapi/v1/progress?skip_current_image=false");
        if (pRes.ok) {
          const pData = await pRes.json();
          setProgress(Math.round(pData.progress * 100));
          if (pData.eta_relative > 0) setEta(Math.round(pData.eta_relative));
          if (pData.current_image) {
            setPreviewImage(`data:image/png;base64,${pData.current_image}`);
          }
        }
      } catch (e) {
        // ignore polling errors
      }
    }, 1000);

    const defaultPos = "masterpiece, best quality, highly detailed, photorealistic, 8k resolution";
    const defaultNeg = "nsfw, nude, naked, bare skin, cartoon, anime, manga, comic, 3d, cgi, render, painting, illustration, worst quality, low quality, lowres, blurry, out of focus, jpeg artifacts, compression artifacts, noisy, pixelated, oversaturated, unnatural, bad proportions, deformed, disfigured, malformed, mutated, watermark, signature, logo, text";

    const finalPrompt = prompt.trim() ? `${prompt}, ${defaultPos}` : defaultPos;
    const finalNegative = defaultNeg;

    try {
      const res = await fetch("http://127.0.0.1:7861/sdapi/v1/txt2img", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: finalPrompt,
          negative_prompt: finalNegative,
          width,
          height,
          steps,
          cfg_scale: cfg,
          sampler_name: "DPM++ 2M",
        }),
      });
      
      if (!res.ok) {
        throw new Error(`HTTP Error: ${res.status}`);
      }
      
      const data = await res.json();
      if (data.images && data.images.length > 0) {
        setImage(`data:image/png;base64,${data.images[0]}`);
        showToast("Image generated successfully!", "success");
      }
    } catch (err) {
      console.error(err);
      showToast("Failed to connect to Forge API. Is it running with --api?", "error");
    } finally {
      clearInterval(pollInterval);
      setGenerating(false);
      setProgress(0);
    }
  };

  return (
    <div className="flex h-full flex-col gap-6 p-4 overflow-y-auto">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Controls */}
        <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Generation Settings</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="grid gap-2">
                <Label htmlFor="prompt" className="font-semibold text-sm">Prompt</Label>
                <textarea
                  id="prompt"
                  className="flex min-h-[100px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder="A cinematic shot of..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                />
              </div>

              <div className="flex items-center justify-between border-t border-border pt-4 mt-2">
                <Button 
                  ghost 
                  size="sm" 
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="text-xs"
                >
                  <Settings2 className="h-3 w-3 mr-2" />
                  {showAdvanced ? "Hide Advanced" : "Show Advanced"}
                </Button>
              </div>

              {showAdvanced && (
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="grid gap-2">
                    <Label htmlFor="width" className="text-xs">Width</Label>
                    <Input
                      id="width"
                      type="number"
                      step={8}
                      min={256}
                      max={2048}
                      value={width}
                      onChange={(e) => setWidth(Number(e.target.value))}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="height" className="text-xs">Height</Label>
                    <Input
                      id="height"
                      type="number"
                      step={8}
                      min={256}
                      max={2048}
                      value={height}
                      onChange={(e) => setHeight(Number(e.target.value))}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="steps" className="text-xs">Steps</Label>
                    <Input
                      id="steps"
                      type="number"
                      min={1}
                      max={150}
                      value={steps}
                      onChange={(e) => setSteps(Number(e.target.value))}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="cfg" className="text-xs">CFG Scale</Label>
                    <Input
                      id="cfg"
                      type="number"
                      step={0.5}
                      min={1}
                      max={30}
                      value={cfg}
                      onChange={(e) => setCfg(Number(e.target.value))}
                    />
                  </div>
                </div>
              )}

              <Button 
                onClick={handleGenerate} 
                disabled={generating}
                className="w-full mt-2"
              >
                {generating ? (
                  <>
                    <Spinner className="mr-2" /> Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" /> Generate Image
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Image Display */}
        <div className="lg:col-span-7 xl:col-span-8 flex flex-col h-full min-h-[500px]">
          <Card className="flex-1 flex flex-col overflow-hidden bg-background-base border-border">
            <CardHeader className="border-b border-border py-3 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm">Output</CardTitle>
              {image && (
                <Button
                  className="px-2 py-1 h-auto text-muted-foreground hover:text-foreground bg-transparent border-0"
                  onClick={handleDownload}
                  title="Download Image"
                >
                  <Download className="h-4 w-4" />
                </Button>
              )}
            </CardHeader>
            <CardContent className="flex-1 p-0 flex items-center justify-center bg-black/10 relative">
              {generating && (
                <div className="absolute inset-0 z-10 flex flex-col justify-end overflow-hidden">
                  {previewImage && (
                    <div 
                      className="absolute inset-0 opacity-50 bg-center bg-contain bg-no-repeat transition-all duration-300 blur-[1px]" 
                      style={{ backgroundImage: `url(${previewImage})` }} 
                    />
                  )}
                  
                  <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
                     <span className="bg-background/80 backdrop-blur-md px-4 py-1.5 rounded-full text-xs font-medium border border-border/50 text-foreground shadow-sm animate-pulse">
                       Generating {progress}% {eta !== null && eta > 0 ? `• ${eta}s left` : ''}
                     </span>
                  </div>

                  <div className="w-full h-1 bg-transparent z-20">
                    <div className="bg-primary h-full transition-all duration-300 ease-out" style={{ width: `${Math.max(1, progress)}%` }}></div>
                  </div>
                </div>
              )}
              {image ? (
                <img 
                  src={image} 
                  alt="Generated output" 
                  className="max-w-full max-h-[800px] object-contain cursor-pointer"
                  onClick={() => window.open(image, '_blank')}
                />
              ) : (
                <div className="text-muted-foreground flex flex-col items-center gap-2 opacity-50">
                  <ImageIcon className="h-12 w-12 mb-2" />
                  <p>Your generated image will appear here</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
