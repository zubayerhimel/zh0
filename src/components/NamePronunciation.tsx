import { Volume1, Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const AUDIO_SRC = "/audio/zubayer-alam.m4a";

/** Speaker button that plays a recording of how "Zubayer Alam" is said, with a phonetic spelling beside it. */
const NamePronunciation = ({ className }: { className?: string }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => () => audioRef.current?.pause(), []);

  const handlePlay = async () => {
    if (!audioRef.current) {
      const audio = new Audio(AUDIO_SRC);
      audio.addEventListener("ended", () => setPlaying(false));
      audio.addEventListener("pause", () => setPlaying(false));
      audioRef.current = audio;
    }
    const audio = audioRef.current;
    audio.currentTime = 0;
    setPlaying(true);
    try {
      await audio.play();
    } catch {
      setPlaying(false);
    }
  };

  const Icon = playing ? Volume2 : Volume1;

  return (
    <button
      type="button"
      onClick={handlePlay}
      aria-label="Hear how to pronounce Zubayer Alam"
      title="Hear how to pronounce my name"
      className={cn(
        "group inline-flex items-center gap-2 rounded-full font-body text-sm text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-4 focus-visible:ring-offset-background",
        className,
      )}
    >
      <span
        className={cn(
          "flex h-7 w-7 items-center justify-center rounded-full border border-border transition-colors group-hover:border-foreground/30",
          playing && "border-primary/50 text-primary",
        )}
      >
        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
      <span aria-hidden="true" className="tracking-wide">
        zu·bai·yer aa·lom
      </span>
    </button>
  );
};

export default NamePronunciation;
