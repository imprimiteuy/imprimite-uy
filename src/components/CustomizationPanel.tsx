import type { CustomizationOption, Choice } from '@/types';

interface CustomizationPanelProps {
  options: CustomizationOption[];
  selectedOptions: Record<string, string>;
  onOptionChange: (optionId: string, value: string) => void;
}

export function CustomizationPanel({
  options,
  selectedOptions,
  onOptionChange,
}: CustomizationPanelProps) {
  const handleChoiceSelect = (optionId: string, choiceValue: string) => {
    onOptionChange(optionId, choiceValue);
  };

  const handleTextChange = (optionId: string, value: string) => {
    onOptionChange(optionId, value);
  };

  return (
    <div className="customization-panel">
      <h2>Personalización</h2>
      {options.map((option) => (
        <div key={option.id} className="customization-option">
          <label>
            <span className="option-name">{option.name}</span>
            {option.required && <span className="required">*</span>}
          </label>

          {option.type === 'color' && option.choices && (
            <div className="color-options">
              {option.choices.map((choice) => (
                <button
                  key={choice.id}
                  className={`color-swatch ${selectedOptions[option.id] === choice.value ? 'selected' : ''}`}
                  style={{ backgroundColor: choice.value }}
                  onClick={() => handleChoiceSelect(option.id, choice.value)}
                  title={choice.label}
                />
              ))}
            </div>
          )}

          {option.type === 'text' && (
            <input
              type="text"
              className="text-input"
              placeholder="Ingresa tu texto..."
              value={selectedOptions[option.id] || ''}
              onChange={(e) => handleTextChange(option.id, e.target.value)}
              maxLength={50}
            />
          )}

          {option.type === 'size' && option.choices && (
            <div className="size-options">
              {option.choices.map((choice) => (
                <button
                  key={choice.id}
                  className={`size-button ${selectedOptions[option.id] === choice.value ? 'selected' : ''}`}
                  onClick={() => handleChoiceSelect(option.id, choice.value)}
                >
                  {choice.label}
                </button>
              ))}
            </div>
          )}

          {option.type === 'image' && option.choices && (
            <div className="image-options">
              {option.choices.map((choice) => (
                <button
                  key={choice.id}
                  className={`image-option ${selectedOptions[option.id] === choice.value ? 'selected' : ''}`}
                  onClick={() => handleChoiceSelect(option.id, choice.value)}
                >
                  {choice.imageUrl && <img src={choice.imageUrl} alt={choice.label} />}
                  <span>{choice.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
