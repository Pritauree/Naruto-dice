import { motion } from "framer-motion";
import { Banner } from "@/components/common/layout";

interface EventBannerProps {
  rollValue: number;
  position: number;
  eventLabel?: string;
}

export function EventBanner({ rollValue, position, eventLabel }: EventBannerProps) {
  return (
    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
      <Banner>
        <p className="text-lg font-bold text-primary">
          🎲 Vous avez fait {rollValue} ! Vous êtes sur la case {position}
        </p>
        <EventLine label={eventLabel} />
      </Banner>
    </motion.div>
  );
}

export function EventLine({ label }: { label?: string }) {
  return <p className="mt-2 text-xl font-black">⚡ {label ?? ""}</p>;
}
