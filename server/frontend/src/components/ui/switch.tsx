interface SwitchProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
}

export default function ToggleSwitch({ checked, onChange, label, ...props }: SwitchProps) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', gap: '10px' }}>
      <div
        onClick={() => onChange(!checked)}
        style={{
          width: '40px',
          height: '20px',
          backgroundColor: checked ? '#3b82f6' : '#d1d5db',
          borderRadius: '20px',
          position: 'relative',
          transition: 'background-color 0.2s',
        }}
        {...props}
      >
        <div
          style={{
            width: '16px',
            height: '16px',
            backgroundColor: 'white',
            borderRadius: '50%',
            position: 'absolute',
            top: '2px',
            left: checked ? '22px' : '2px',
            transition: 'left 0.2s',
          }}
        />
      </div>
      {label && <span>{label}</span>}
    </label>
  );
};