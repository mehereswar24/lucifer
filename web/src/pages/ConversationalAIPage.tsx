import { useState, useRef } from "react";
import { Button } from "@nous-research/ui/ui/components/button";
import { Card, CardContent } from "@nous-research/ui/ui/components/card";
import { Input } from "@nous-research/ui/ui/components/input";
import { useToast } from "@nous-research/ui/hooks/use-toast";
import { Mic, Square, Loader2, Send } from "lucide-react";
import { cn } from "@/lib/utils";

export default function ConversationalAIPage() {
  const { showToast } = useToast();
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [textInput, setTextInput] = useState("");
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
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

      const audioBlobResponse = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlobResponse);
      const audio = new Audio(audioUrl);
      
      const transcription = response.headers.get("X-Transcription");
      if (transcription) {
         showToast(`You (Voice): ${transcription}`, "success");
      }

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
    setIsProcessing(true);
    
    try {
      const response = await fetch("http://localhost:5192/api/text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: textInput }),
      });

      if (!response.ok) {
        throw new Error("Failed to process text");
      }

      const audioBlobResponse = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlobResponse);
      const audio = new Audio(audioUrl);
      
      showToast(`You (Text): ${textInput}`, "success");
      setTextInput("");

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
    <div className="flex h-full items-center justify-center p-4">
      <Card className="max-w-md w-full border-border bg-background-base/50 backdrop-blur-sm">
        <CardContent className="flex flex-col items-center justify-center p-10 text-center">
          <div 
            className={cn(
              "flex h-24 w-24 items-center justify-center rounded-full mb-6 transition-all duration-500 cursor-pointer",
              isRecording ? "bg-red-500/20 text-red-500 shadow-[0_0_40px_rgba(239,68,68,0.4)] animate-pulse" : 
              isProcessing ? "bg-primary/20 text-primary shadow-[0_0_40px_rgba(var(--primary),0.4)]" : 
              "bg-muted text-muted-foreground hover:bg-primary/10 hover:text-primary hover:scale-105"
            )}
            onClick={!isProcessing ? (isRecording ? stopRecording : startRecording) : undefined}
          >
            {isRecording ? <Square className="h-10 w-10" /> : isProcessing ? <Loader2 className="h-10 w-10 animate-spin" /> : <Mic className="h-10 w-10" />}
          </div>
          
          <h1 className="text-2xl font-bold mb-2">
            {isRecording ? "Listening..." : isProcessing ? "Thinking & Speaking..." : "Conversational AI"}
          </h1>
          
          <p className="text-sm text-muted-foreground mb-8">
            {isRecording 
              ? "Speak into your microphone and tap again to stop." 
              : "Use your voice or type a message below."
            }
          </p>

          <Button 
            size="default" 
            onClick={isRecording ? stopRecording : startRecording} 
            disabled={isProcessing}
            className={cn("w-full mb-6", isRecording && "bg-destructive text-destructive-foreground hover:bg-destructive/90")}
          >
            {isProcessing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing...
              </>
            ) : isRecording ? (
              <>
                <Square className="mr-2 h-4 w-4" /> Stop Recording
              </>
            ) : (
              <>
                <Mic className="mr-2 h-4 w-4" /> Start Voice Recording
              </>
            )}
          </Button>

          <div className="w-full flex items-center gap-2 pt-4 border-t border-border">
            <Input 
              placeholder="Or type your message..." 
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !isProcessing) sendText(); }}
              disabled={isProcessing || isRecording}
              className="flex-1"
            />
            <Button 
              size="icon" 
              onClick={sendText} 
              disabled={isProcessing || isRecording || !textInput.trim()}
              className="shrink-0"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
