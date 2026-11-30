import { createContext, useContext } from "react";

type SoundState = {
  enabled: boolean;
  toggleSound: () => void;
};

export const SoundContext = createContext<SoundState>({ enabled: true, toggleSound: () => {} });

/** Site-wide interface sound preference (components/SoundProvider.tsx). */
export const useSound = () => useContext(SoundContext);
