import { useState, useRef, useEffect } from "react";
import { Button } from "@neptune-research/ui/ui/components/button";
import { Card, CardContent } from "@neptune-research/ui/ui/components/card";
import { Input } from "@neptune-research/ui/ui/components/input";
import { useToast } from "@neptune-research/ui/hooks/use-toast";
import { Mic, Square, Loader2, Send } from "lucide-react";
import { cn } from "@/lib/utils";

type Message = {
  role: "user" | "ai";
  content: string;
};

export default function ConversationalAIPage() {
  const { showToast } = useToast();
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [textInput, setTextInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, isProcessing]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        await processAudio(audioBlob);
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error(err);
      showToast("Microphone access denied or unavailable.", "error");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      setIsRecording(false);
      setIsProcessing(true);
    }
  };

  const processAudio = async (audioBlob: Blob) => {
    try {
      const formData = new FormData();
      formData.append("audio", audioBlob, "input.webm");

      const response = await fetch("http://localhost:5192/api/voice", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to process audio");
      }

      const transcriptionHeader = response.headers.get("X-Transcription");
      const responseHeader = response.headers.get("X-Response");

      if (transcriptionHeader) {
         setMessages(prev => [...prev, { role: "user", content: decodeURIComponent(transcriptionHeader) }]);
      }
      if (responseHeader) {
         setMessages(prev => [...prev, { role: "ai", content: decodeURIComponent(responseHeader) }]);
      }

      const audioBlobResponse = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlobResponse);
      const audio = new Audio(audioUrl);
      
      audio.onended = () => {
        setIsProcessing(false);
      };
      
      await audio.play();
    } catch (err) {
      console.error(err);
      showToast("Failed to connect to Voice AI backend on port 5192.", "error");
      setIsProcessing(false);
    }
  };

  const sendText = async () => {
    if (!textInput.trim()) return;
    const currentText = textInput;
    setTextInput("");
    setIsProcessing(true);
    setMessages(prev => [...prev, { role: "user", content: currentText }]);
    
    try {
      const response = await fetch("http://localhost:5192/api/text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: currentText }),
      });

      if (!response.ok) {
        throw new Error("Failed to process text");
      }

      const responseHeader = response.headers.get("X-Response");
      if (responseHeader) {
         setMessages(prev => [...prev, { role: "ai", content: decodeURIComponent(responseHeader) }]);
      }

      const audioBlobResponse = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlobResponse);
      const audio = new Audio(audioUrl);
      
      audio.onended = () => {
        setIsProcessing(false);
      };
      
      await audio.play();
    } catch (err) {
      console.error(err);
      showToast("Failed to connect to Voice AI backend on port 5192.", "error");
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex h-full items-center justify-center p-4 w-full">
      <Card className="w-full max-w-lg h-[75vh] min-h-[500px] flex flex-col border-border bg-background-base/50 backdrop-blur-sm shadow-xl">
        
        {/* Chat History Area */}
        <div ref={chatScrollRef} className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-muted-foreground opacity-50 space-y-4">
              <Mic className="h-10 w-10" />
              <p className="text-lg">Start a voice or text conversation</p>
            </div>
          ) : (
            messages.map((msg, idx) => (
              <div key={idx} className={cn("flex", msg.role === "user" ? "justify-end" : "justify-start")}>
                <div className={cn(
                  "max-w-[75%] rounded-2xl px-5 py-3 text-sm font-medium",
                  msg.role === "user" 
                    ? "bg-primary text-primary-foreground rounded-br-none" 
                    : "bg-muted text-foreground rounded-bl-none border border-border"
                )}>
                  {msg.content}
                </div>
              </div>
            ))
          )}
          {isProcessing && (
            <div className="flex justify-start">
              <div className="bg-muted text-foreground rounded-2xl rounded-bl-none px-5 py-3 border border-border">
                <Loader2 className="h-5 w-5 animate-spin opacity-50" />
              </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <CardContent className="flex flex-col items-center justify-center p-6 border-t border-border/50 shrink-0 bg-background/50">
          
          <div className="flex w-full items-center gap-4">
            <div 
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-all duration-500 cursor-pointer",
                isRecording ? "bg-red-500 text-white shadow-[0_0_20px_rgba(239,68,68,0.5)] animate-pulse" : 
                isProcessing ? "bg-primary/20 text-primary cursor-not-allowed" : 
                "bg-primary text-primary-foreground hover:bg-primary/90 hover:scale-105"
              )}
              onClick={!isProcessing ? (isRecording ? stopRecording : startRecording) : undefined}
            >
              {isRecording ? <Square className="h-5 w-5" /> : isProcessing ? <Loader2 className="h-5 w-5 animate-spin" /> : <Mic className="h-5 w-5" />}
            </div>

            <Input 
              placeholder="Type your message..." 
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !isProcessing) sendText(); }}
              disabled={isProcessing || isRecording}
              className="flex-1 h-14 rounded-full px-6 text-base bg-background/80"
            />
            <Button 
              size="icon" 
              onClick={sendText} 
              disabled={isProcessing || isRecording || !textInput.trim()}
              className="shrink-0 h-14 w-14 rounded-full"
            >
              <Send className="h-6 w-6" />
            </Button>
          </div>
          
        </CardContent>
      </Card>
    </div>
  );
}
