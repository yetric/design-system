"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";

import { cn } from "../../lib/cn";
import { useMessages } from "../../lib/messages";

export interface AIModel {
  id: string;
  name: string;
  description?: string;
  provider?: string;
  badge?: string;
}

export interface ModelSelectorProps {
  models: AIModel[];
  value?: string;
  onChange?: (modelId: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  /** Name for screen readers. Not needed when a label points to `id`. */
  "aria-label"?: string;
  id?: string;
}

const formatModelOption = ({ name, badge, description }: AIModel) => {
  const badgeLabel = badge ? ` · ${badge}` : "";
  const descriptionLabel = description ? ` — ${description}` : "";

  return `${name}${badgeLabel}${descriptionLabel}`;
};

const groupModels = (models: AIModel[]) => {
  const ungrouped: AIModel[] = [];
  const groups = new Map<string, AIModel[]>();

  models.forEach((model) => {
    if (!model.provider) {
      ungrouped.push(model);
      return;
    }

    const providerModels = groups.get(model.provider) ?? [];
    providerModels.push(model);
    groups.set(model.provider, providerModels);
  });

  return { ungrouped, groups: Array.from(groups.entries()) };
};

/**
 * A field for choosing which model answers in a chat.
 *
 * @beta Chat is still finding its shape.
 */
const ModelSelector = ({
  models,
  value,
  onChange,
  placeholder,
  disabled = false,
  className,
  id,
  "aria-label": ariaLabel,
}: ModelSelectorProps) => {
  const messages = useMessages();
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = React.useState(value ?? "");
  const selectValue = isControlled ? value : internalValue;

  const groupedModels = React.useMemo(() => groupModels(models), [models]);

  const handleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    if (!isControlled) setInternalValue(event.target.value);
    onChange?.(event.target.value);
  };

  return (
    <div className={cn("relative", className)}>
      <select
        id={id}
        aria-label={ariaLabel ?? (id ? undefined : messages.model)}
        value={selectValue}
        onChange={handleChange}
        disabled={disabled}
        className={cn(
          "border-input bg-card rounded-control flex h-10 w-full appearance-none border px-3 pr-10 text-sm",
          "text-foreground transition-colors",
          "focus-ring",
          "disabled:cursor-not-allowed disabled:opacity-50"
        )}
      >
        <option value="" disabled>
          {placeholder ?? messages.selectModel}
        </option>
        {groupedModels.ungrouped.map((model) => (
          <option key={model.id} value={model.id}>
            {formatModelOption(model)}
          </option>
        ))}
        {groupedModels.groups.map(([provider, providerModels]) => (
          <optgroup key={provider} label={provider}>
            {providerModels.map((model) => (
              <option key={model.id} value={model.id}>
                {formatModelOption(model)}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
      <ChevronDown
        className="text-muted-foreground pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2"
        aria-hidden="true"
      />
    </div>
  );
};

ModelSelector.displayName = "ModelSelector";

export { ModelSelector };
