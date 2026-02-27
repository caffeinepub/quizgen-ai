import { useState, useCallback, useRef, ChangeEvent } from "react";
import {
  Brain,
  Upload,
  X,
  Image as ImageIcon,
  Video,
  Sparkles,
  History,
  Loader2,
  FileVideo,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useActor } from "../hooks/useActor";
import { ExternalBlob, MediaType } from "../backend";

// ─── Types ────────────────────────────────────────────────────────────────────
interface MediaFile {
  id: string;
  file: File;
  preview?: string;
  type: "image" | "video";
}

interface GeneratedQuizData {
  title: string;
  questions: Array<{
    answerIndex: bigint;
    question: string;
    choices: Array<string>;
  }>;
}

interface UploadScreenProps {
  onQuizGenerated: (data: GeneratedQuizData) => void;
  onHistoryClick: () => void;
}

const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];
const ACCEPTED_VIDEO_TYPES = ["video/mp4", "video/webm"];
const ACCEPTED_TYPES = [...ACCEPTED_IMAGE_TYPES, ...ACCEPTED_VIDEO_TYPES];

// ─── Component ────────────────────────────────────────────────────────────────
export function UploadScreen({ onQuizGenerated, onHistoryClick }: UploadScreenProps) {
  const { actor } = useActor();
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [quizTitle, setQuizTitle] = useState("");
  const [isDragOver, setIsDragOver] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((files: FileList | File[]) => {
    const fileArray = Array.from(files);
    const validFiles = fileArray.filter((f) => ACCEPTED_TYPES.includes(f.type));

    if (validFiles.length !== fileArray.length) {
      toast.error("Some files were skipped — only images (JPEG, PNG, GIF, WebP) and videos (MP4, WebM) are supported.");
    }

    const newMediaFiles: MediaFile[] = validFiles.map((file) => {
      const isImage = ACCEPTED_IMAGE_TYPES.includes(file.type);
      const id = crypto.randomUUID();
      const preview = isImage ? URL.createObjectURL(file) : undefined;
      return { id, file, preview, type: isImage ? "image" : "video" };
    });

    setMediaFiles((prev) => [...prev, ...newMediaFiles]);
  }, []);

  const removeFile = useCallback((id: string) => {
    setMediaFiles((prev) => {
      const file = prev.find((f) => f.id === id);
      if (file?.preview) URL.revokeObjectURL(file.preview);
      return prev.filter((f) => f.id !== id);
    });
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      if (e.dataTransfer.files.length > 0) {
        addFiles(e.dataTransfer.files);
      }
    },
    [addFiles],
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleFileInput = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
        addFiles(e.target.files);
        e.target.value = "";
      }
    },
    [addFiles],
  );

  const canGenerate = mediaFiles.length > 0 && quizTitle.trim().length > 0 && !isProcessing;

  const handleGenerate = async () => {
    if (!canGenerate || !actor) return;

    setIsProcessing(true);

    try {
      // Upload each file
      const uploadedIds: string[] = [];

      for (let i = 0; i < mediaFiles.length; i++) {
        const media = mediaFiles[i];
        setProcessingStatus(`Uploading ${media.type} ${i + 1} of ${mediaFiles.length}...`);

        const arrayBuffer = await media.file.arrayBuffer();
        const bytes = new Uint8Array(arrayBuffer);
        const blob = ExternalBlob.fromBytes(bytes);
        const mediaType = media.type === "image" ? MediaType.image : MediaType.video;

        await actor.uploadMediaAsset(
          media.id,
          media.file.name,
          media.file.name,
          mediaType,
          blob,
        );

        uploadedIds.push(media.id);
      }

      setProcessingStatus("Analyzing your media with AI...");

      const result = await actor.generateQuiz(quizTitle.trim(), uploadedIds);

      if (!result.questions || result.questions.length === 0) {
        throw new Error("No questions were generated. Please try with different media.");
      }

      // Clean up previews
      mediaFiles.forEach((f) => {
        if (f.preview) URL.revokeObjectURL(f.preview);
      });

      onQuizGenerated({
        title: quizTitle.trim(),
        questions: result.questions,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "An unexpected error occurred";
      toast.error(`Failed to generate quiz: ${message}`);
    } finally {
      setIsProcessing(false);
      setProcessingStatus("");
    }
  };

  return (
    <div className="min-h-screen bg-circuit flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-border/40">
        <div className="flex items-center gap-3 animate-fade-in">
          <div className="relative">
            <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center glow-sm">
              <Brain className="w-5 h-5 text-primary" />
            </div>
            <div className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-success border-2 border-background animate-pulse-glow" />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-foreground">QuizGen AI</h1>
            <p className="text-xs text-muted-foreground font-mono">visual intelligence</p>
          </div>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={onHistoryClick}
          className="gap-2 text-muted-foreground hover:text-foreground hover:bg-secondary"
        >
          <History className="w-4 h-4" />
          <span className="hidden sm:inline">History</span>
        </Button>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-10 gap-8 max-w-2xl mx-auto w-full">
        {/* Hero */}
        <div className="text-center space-y-3 animate-fade-in-up">
          <div className="flex items-center justify-center gap-2 text-primary/70 text-sm font-mono mb-2">
            <Sparkles className="w-4 h-4" />
            <span>AI-Powered Quiz Generation</span>
            <Sparkles className="w-4 h-4" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-gradient-cyan">
            Turn Media Into Knowledge
          </h2>
          <p className="text-muted-foreground text-sm sm:text-base max-w-md mx-auto leading-relaxed">
            Upload images or videos and our AI will analyze the content to generate an interactive quiz.
          </p>
        </div>

        {/* Upload Zone */}
        <div className="w-full space-y-4 animate-fade-in-up stagger-2">
          <button
            type="button"
            aria-label="Upload media files"
            className={`drop-zone glass rounded-xl border-2 border-dashed cursor-pointer relative overflow-hidden transition-all w-full text-left ${
              isDragOver
                ? "drag-over border-primary"
                : "border-border hover:border-primary/40"
            }`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="flex flex-col items-center justify-center py-10 px-6 gap-4">
              <div className={`w-14 h-14 rounded-xl flex items-center justify-center transition-all ${
                isDragOver ? "bg-primary/20 glow-cyan" : "bg-secondary"
              }`}>
                <Upload className={`w-6 h-6 transition-colors ${isDragOver ? "text-primary" : "text-muted-foreground"}`} />
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-foreground">
                  Drop files here or <span className="text-primary cursor-pointer">browse</span>
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  JPEG, PNG, GIF, WebP · MP4, WebM
                </p>
              </div>
            </div>

            {/* Animated scan line on drag */}
            {isDragOver && (
              <div
                className="absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent opacity-80 animate-scanline"
                style={{ top: "50%" }}
              />
            )}
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_TYPES.join(",")}
            multiple
            className="hidden"
            onChange={handleFileInput}
          />

          {/* File Thumbnails */}
          {mediaFiles.length > 0 && (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 animate-fade-in">
              {mediaFiles.map((media) => (
                <div
                  key={media.id}
                  className="relative group aspect-square rounded-lg overflow-hidden border border-border glass"
                >
                  {media.type === "image" && media.preview ? (
                    <img
                      src={media.preview}
                      alt={media.file.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-1 bg-secondary/50">
                      <FileVideo className="w-6 h-6 text-primary" />
                      <span className="text-xs text-muted-foreground font-mono truncate px-2 text-center">
                        {media.file.name.substring(0, 10)}
                      </span>
                    </div>
                  )}

                  {/* Scan line overlay on hover */}
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                  {/* File type badge */}
                  <div className="absolute bottom-1 left-1">
                    {media.type === "image" ? (
                      <ImageIcon className="w-3 h-3 text-primary/70" />
                    ) : (
                      <Video className="w-3 h-3 text-primary/70" />
                    )}
                  </div>

                  {/* Remove button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFile(media.id);
                    }}
                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-background/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive/20"
                  >
                    <X className="w-3 h-3 text-foreground" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quiz Title Input */}
        <div className="w-full space-y-2 animate-fade-in-up stagger-3">
          <Label htmlFor="quiz-title" className="text-sm font-medium text-muted-foreground">
            Quiz Title <span className="text-primary">*</span>
          </Label>
          <Input
            id="quiz-title"
            placeholder="e.g. World Geography Challenge"
            value={quizTitle}
            onChange={(e) => setQuizTitle(e.target.value)}
            className="glass border-border/60 focus:border-primary/60 bg-transparent text-foreground placeholder:text-muted-foreground/50 h-11"
            disabled={isProcessing}
          />
        </div>

        {/* Generate Button */}
        <div className="w-full animate-fade-in-up stagger-4">
          <Button
            onClick={handleGenerate}
            disabled={!canGenerate}
            className="w-full h-12 text-base font-semibold relative overflow-hidden group"
            style={{
              background: canGenerate
                ? "linear-gradient(135deg, oklch(0.72 0.18 200), oklch(0.65 0.2 200))"
                : undefined,
              color: canGenerate ? "oklch(0.1 0.02 265)" : undefined,
            }}
          >
            {isProcessing ? (
              <span className="flex items-center gap-3">
                <Loader2 className="w-4 h-4 animate-spin" />
                {processingStatus || "Processing..."}
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                Generate Quiz
              </span>
            )}
          </Button>

          {mediaFiles.length === 0 && (
            <p className="text-xs text-muted-foreground text-center mt-2 flex items-center justify-center gap-1">
              <AlertCircle className="w-3 h-3" />
              Upload at least one image or video to get started
            </p>
          )}
        </div>
      </main>

      {/* Processing Overlay */}
      {isProcessing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm animate-fade-in">
          <div className="glass-strong rounded-2xl p-8 flex flex-col items-center gap-6 max-w-sm mx-4 border border-primary/20 glow-cyan">
            {/* Brain animation */}
            <div className="relative">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center animate-float">
                <Brain className="w-8 h-8 text-primary" />
              </div>
              <div className="absolute inset-0 rounded-2xl border-2 border-primary/30 animate-ping" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="font-semibold text-foreground">Analyzing Media</h3>
              <p className="text-sm text-muted-foreground">{processingStatus}</p>
            </div>

            {/* Progress dots */}
            <div className="flex gap-2">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="w-2 h-2 rounded-full bg-primary animate-pulse"
                  style={{ animationDelay: `${i * 0.2}s` }}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="text-center py-4 text-xs text-muted-foreground/50">
        © 2026. Built with{" "}
        <span className="text-destructive/70">♥</span>{" "}
        using{" "}
        <a href="https://caffeine.ai" className="hover:text-primary transition-colors underline underline-offset-2">
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}
