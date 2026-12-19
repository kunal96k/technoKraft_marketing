import React, { useEffect, useRef } from 'react';
import { Tooltip } from '../common/Tooltip';

interface SelectAllCheckboxProps {
  checked: boolean;
  indeterminate: boolean;
  onChange: () => void;
  disabled?: boolean;
}

export const SelectAllCheckbox: React.FC<SelectAllCheckboxProps> = ({
  checked,
  indeterminate,
  onChange,
  disabled = false,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  return (
    <Tooltip
      content={checked ? 'Deselect current page' : 'Select all rows on current page'}
      position="top"
      wrapDisabled={disabled}
    >
      <span className="inline-flex items-center justify-center">
        <input
          ref={inputRef}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={onChange}
          aria-label="Select all records on current page"
          data-testid="table-select-all"
          className="h-4 w-4 rounded border-slate-300 text-blue-600 accent-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-600 dark:bg-slate-900 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
        />
      </span>
    </Tooltip>
  );
};

interface RowSelectionCheckboxProps {
  rowId: string;
  rowLabel: string;
  checked: boolean;
  onChange: (rowId: string) => void;
}

export const RowSelectionCheckbox: React.FC<RowSelectionCheckboxProps> = ({
  rowId,
  rowLabel,
  checked,
  onChange,
}) => {
  return (
    <input
      type="checkbox"
      checked={checked}
      onChange={() => onChange(rowId)}
      aria-label={`Select ${rowLabel}`}
      data-testid={`row-select-${rowId}`}
      className="h-4 w-4 rounded border-slate-300 text-blue-600 accent-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-600 dark:bg-slate-900 cursor-pointer"
    />
  );
};
