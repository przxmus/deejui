import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

interface SettingToggleProps {
  label: string;
  desc: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}

export function SettingToggle({
  label,
  desc,
  checked,
  disabled,
  onChange,
}: SettingToggleProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <Label className={cn("text-sm font-medium", disabled ? "text-zinc-600" : "text-zinc-200")}>
          {label}
        </Label>
        <p className="text-xs text-zinc-500 mt-0.5">{desc}</p>
      </div>
      <Switch
        checked={checked}
        disabled={disabled}
        onCheckedChange={onChange}
        className="data-[state=checked]:bg-indigo-500"
      />
    </div>
  );
}
