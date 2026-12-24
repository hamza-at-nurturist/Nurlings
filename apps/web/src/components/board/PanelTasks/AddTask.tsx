import { useLingui } from "@lingui/react/macro";
import { TICKET_DESCRIPTION_MAX_LENGTH } from "@rakazo/contracts";
import { Input } from "@rakazo/ui-web";

/** One line and Enter hand the Nurling a task. The panel owns the text, so it outlives a screen. */
export function AddTask({
  value,
  onChange,
  onAdd,
  disabled,
}: {
  value: string;
  onChange: (value: string) => void;
  onAdd: () => void;
  disabled: boolean;
}) {
  const { t } = useLingui();
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onAdd();
      }}
    >
      <Input
        data-testid="panel-task-add"
        aria-label={t`Add a task`}
        placeholder={t`Add a task`}
        value={value}
        maxLength={TICKET_DESCRIPTION_MAX_LENGTH}
        readOnly={disabled}
        onChange={(event) => onChange(event.target.value)}
      />
    </form>
  );
}
