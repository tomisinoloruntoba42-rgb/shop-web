import { useState } from 'react';

export default function PasswordInput({ id, name, autoComplete, required, minLength, maxLength }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="password-input">
      <input
        id={id}
        name={name}
        type={visible ? 'text' : 'password'}
        autoComplete={autoComplete}
        required={required}
        minLength={minLength}
        maxLength={maxLength}
      />
      <button
        type="button"
        className="password-input__toggle"
        aria-label={`${visible ? 'Hide' : 'Show'} ${id.replaceAll('-', ' ')}`}
        aria-controls={id}
        aria-pressed={visible}
        onClick={() => setVisible((current) => !current)}
      >
        {visible ? 'Hide' : 'Show'}
      </button>
    </div>
  );
}
