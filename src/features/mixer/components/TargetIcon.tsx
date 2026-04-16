import {
  AppWindow,
  ListMusic,
  Mic,
  Monitor,
  Speaker,
  Volume2,
} from "lucide-react";

import { TARGET_ICON_CLASS } from "@/features/mixer/constants";
import type { AudioTarget, AudioTargetCatalog } from "@/lib/types";

interface ProcessCatalogIconProps {
  iconDataUrl: string | null;
}

function ProcessCatalogIcon({ iconDataUrl }: ProcessCatalogIconProps) {
  if (iconDataUrl) {
    return <img src={iconDataUrl} alt="" className="w-4 h-4 rounded-[3px] shrink-0" />;
  }

  return <AppWindow className={TARGET_ICON_CLASS} />;
}

interface TargetIconProps {
  target: AudioTarget;
  catalog: AudioTargetCatalog;
}

export function TargetIcon({ target, catalog }: TargetIconProps) {
  if (target.kind === "process") {
    const process = catalog.runningProcesses.find(
      (item) => item.processName.toLowerCase() === target.name.toLowerCase(),
    );
    return <ProcessCatalogIcon iconDataUrl={process?.iconDataUrl ?? null} />;
  }

  if (target.kind === "master") {
    return <Volume2 className={TARGET_ICON_CLASS} />;
  }

  if (target.kind === "monitor" || target.kind === "system") {
    return <Monitor className={TARGET_ICON_CLASS} />;
  }

  if (["input_device", "microphone"].includes(target.kind)) {
    return <Mic className={TARGET_ICON_CLASS} />;
  }

  if (target.kind === "output_device") {
    return <Speaker className={TARGET_ICON_CLASS} />;
  }

  if (target.kind === "unmapped") {
    return <ListMusic className={TARGET_ICON_CLASS} />;
  }

  return <AppWindow className={TARGET_ICON_CLASS} />;
}
