import Icon from "./Icon";

export default function Check({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <button type="button" role="checkbox" aria-checked={checked} aria-label={label} className="check" data-checked={checked || undefined} onClick={onChange}>
      <Icon name="check" size={14} strokeWidth={3.2} />
    </button>
  );
}
