import { useLingui } from "@lingui/react/macro";
import { TICKET_DESCRIPTION_MAX_LENGTH } from "@rakazo/contracts";
import { cn, Input } from "@rakazo/ui-web";
import { Plus } from "lucide-react";

/** One line and Enter hand the Nurling a task. The panel owns the text, so it outlives a screen. */
export function AddTask({
  value,
  onChange,
  onAdd,
  disabled,
  quiet,
  testId = "panel-task-add",
}: {
  value: string;
  onChange: (value: string) => void;
  onAdd: () => void;
  disabled: boolean;
  /** Without a box until it is pointed at or used, for a place that is not mainly for adding. */
  quiet?: boolean;
  testId?: string;
}) {
  const { t } = useLingui();
  return (
    <form
      className="relative"
      onSubmit={(event) => {
        event.preventDefault();
        onAdd();
      }}
    >
      {quiet ? (
        <Plus
          size={14}
          aria-hidden="true"
          className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground"
        />
      ) : null}
      <Input
        data-testid={testId}
        aria-label={t`Add a task`}
        placeholder={t`Add a task`}
        className={cn(
          quiet &&
            "border-transparent bg-transparent ps-8 shadow-none hover:bg-accent dark:bg-transparent",
        )}
        value={value}
        maxLength={TICKET_DESCRIPTION_MAX_LENGTH}
        readOnly={disabled}
        onChange={(event) => onChange(event.target.value)}
      />
    </form>
  );
}
