import { Volume1, Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** Recordings of "Zubayer Alam" in different voices (public/audio/name-*.m4a); one is picked at random per play. */
const VOICES = ["female", "male", "whisper", "robot", "alien", "grandpa", "sung"] as const;

type Voice = (typeof VOICES)[number];

const audioSrc = (voice: Voice) => `/audio/name-${voice}.m4a`;

/** Picks a random voice, never the one that played last. */
const pickVoice = (previous: Voice | null): Voice => {
  const pool = previous ? VOICES.filter((voice) => voice !== previous) : VOICES;
  return pool[Math.floor(Math.random() * pool.length)];
};

/** Speaker button that says "Zubayer Alam" in a random voice, with a phonetic spelling beside it. */
const NamePronunciation = ({ className }: { className?: string }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [voice, setVoice] = useState<Voice | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => () => audioRef.current?.pause(), []);

  const handlePlay = async () => {
    audioRef.current?.pause();
    const next = pickVoice(voice);
    const audio = new Audio(audioSrc(next));
    const stop = () => {
      if (audioRef.current === audio) setPlaying(false);
    };
    audio.addEventListener("ended", stop);
    audio.addEventListener("pause", stop);
    audioRef.current = audio;
    setVoice(next);
    setPlaying(true);
    try {
      await audio.play();
    } catch {
      stop();
    }
  };

  const Icon = playing ? Volume2 : Volume1;

  return (
    <button
      type="button"
      onClick={handlePlay}
      aria-label="Hear how to pronounce Zubayer Alam"
      title="Hear how to pronounce my name (a different voice each time)"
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
        zu·bai·yer
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "font-hand text-base text-ink transition-opacity duration-300",
          playing && voice ? "opacity-100" : "opacity-0",
        )}
      >
        {voice ? `(${voice})` : ""}
      </span>
    </button>
  );
};

export default NamePronunciation;
