"use client";

import * as React from "react";

import { useMessages } from "../../lib/messages";
import { type Radius } from "../../lib/radius";
import { type Size } from "../../lib/size";
import { type FieldProps } from "../field/Field";
import { Select, type SelectOption, type SelectOptionGroup } from "../select/Select";

export interface AIModel {
  id: string;
  name: string;
  description?: string;
  /** Models with the same provider are shown as one group. */
  provider?: string;
  badge?: string;
}

export interface ModelSelectorProps extends FieldProps {
  models: AIModel[];
  value?: string;
  defaultValue?: string;
  onChange?: (modelId: string) => void;
  placeholder?: string;
  size?: Size;
  radius?: Radius;
  disabled?: boolean;
  /** Sends the id of the model with a form. */
  name?: string;
  className?: string;
  /** Name for screen readers. Not needed with `label`, or when a label points to `id`. */
  "aria-label"?: string;
  id?: string;
  /** The button that opens the list. */
  ref?: React.Ref<HTMLButtonElement>;
}

const toOption = ({ id, name, badge, description }: AIModel): SelectOption => ({
  value: id,
  label: `${name}${badge ? ` · ${badge}` : ""}${description ? ` — ${description}` : ""}`,
});

const toOptions = (models: AIModel[]) => {
  const groups = new Map<string, SelectOption[]>();
  const options: Array<SelectOption | SelectOptionGroup> = [];
  for (const model of models) {
    if (!model.provider) {
      options.push(toOption(model));
      continue;
    }
    let group = groups.get(model.provider);
    if (!group) {
      group = [];
      groups.set(model.provider, group);
      options.push({ label: model.provider, options: group });
    }
    group.push(toOption(model));
  }
  // Models without a provider come first.
  return [...options].sort((a, b) => Number("options" in a) - Number("options" in b));
};

/**
 * A Select with the models as options, grouped by provider.
 *
 * @beta Chat is still finding its shape.
 */
const ModelSelector = ({
  models,
  placeholder,
  id,
  label,
  "aria-label": ariaLabel,
  ...props
}: ModelSelectorProps) => {
  const messages = useMessages();
  const options = React.useMemo(() => toOptions(models), [models]);
  return (
    <Select
      {...props}
      id={id}
      label={label}
      aria-label={ariaLabel ?? (id || label ? undefined : messages.model)}
      placeholder={placeholder ?? messages.selectModel}
      options={options}
    />
  );
};

ModelSelector.displayName = "ModelSelector";

export { ModelSelector };
