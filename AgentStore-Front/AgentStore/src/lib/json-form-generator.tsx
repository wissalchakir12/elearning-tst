'use client';

import { useState } from 'react';

interface JsonFormGeneratorProps {
  data: any;
  onChange: (data: any) => void;
}

// Field labels and descriptions for better UX
const fieldDescriptions: Record<string, { label: string; description: string }> = {
  balance_sheet: {
    label: "Balance Sheet",
    description: "Assets and Liabilities with their maturities"
  },
  time_buckets: {
    label: "Time Buckets",
    description: "Time periods for liquidity gap analysis (e.g., 0, 30, 180, 365)"
  },
  asset_cf: {
    label: "Asset Cash Flows",
    description: "Cash flows from assets"
  },
  liability_cf: {
    label: "Liability Cash Flows",
    description: "Cash flows from liabilities"
  },
  delta_rate: {
    label: "Interest Rate Shock",
    description: "Interest rate change for sensitivity analysis (e.g., 0.01 = 1%)"
  }
};

export default function JsonFormGenerator({ data, onChange }: JsonFormGeneratorProps) {
  const [formData, setFormData] = useState(data);

  const updateFormData = (key: string, value: any) => {
    const newData = { ...formData, [key]: value };
    setFormData(newData);
    onChange(newData);
  };

  const renderField = (key: string, value: any) => {
    const fieldInfo = fieldDescriptions[key] || { label: key, description: '' };

    // Array of objects (Table)
    if (Array.isArray(value) && value.length > 0 && typeof value[0] === 'object') {
      return (
        <div key={key} className="border border-gray-950/10 rounded-lg overflow-hidden bg-white mb-6">
          <div className="bg-gray-50 px-6 py-3 border-b border-gray-950/10">
            <h4 className="text-sm/6 font-semibold text-gray-950">{fieldInfo.label}</h4>
            {fieldInfo.description && (
              <p className="text-xs/5 text-gray-600 mt-0.5">{fieldInfo.description}</p>
            )}
          </div>
          <div className="p-6">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-950">
                    {Object.keys(value[0]).map((col) => (
                      <th key={col} className="px-4 py-2.5 text-left text-xs font-medium text-white">
                        {col}
                      </th>
                    ))}
                    <th className="px-4 py-2.5 text-center text-xs font-medium text-white w-20">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {value.map((row: any, rowIdx: number) => (
                    <tr key={rowIdx} className="border-b border-gray-950/10 last:border-0">
                      {Object.keys(value[0]).map((col) => (
                        <td key={col} className="px-2 py-2">
                          <input
                            type="text"
                            value={row[col]}
                            onChange={(e) => {
                              const newValue = [...value];
                              const parsedValue = isNaN(Number(e.target.value)) ? e.target.value : Number(e.target.value);
                              newValue[rowIdx] = { ...newValue[rowIdx], [col]: parsedValue };
                              updateFormData(key, newValue);
                            }}
                            className="w-full px-3 py-1.5 border border-gray-950/10 rounded text-sm focus:outline-none focus:ring-2 focus:ring-gray-950 focus:border-transparent"
                          />
                        </td>
                      ))}
                      <td className="px-2 py-2 text-center">
                        <button
                          onClick={() => {
                            const newValue = value.filter((_: any, i: number) => i !== rowIdx);
                            updateFormData(key, newValue);
                          }}
                          className="text-gray-600 hover:text-gray-950 px-2 py-1 text-sm font-medium transition-colors"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button
              onClick={() => {
                const newRow = Object.keys(value[0]).reduce((acc, col) => {
                  acc[col] = typeof value[0][col] === 'number' ? 0 : '';
                  return acc;
                }, {} as any);
                updateFormData(key, [...value, newRow]);
              }}
              className="mt-4 px-4 py-2 bg-gray-950 text-white rounded-md text-sm font-medium hover:bg-gray-800 transition-colors"
            >
              Add Row
            </button>
          </div>
        </div>
      );
    }

    // Simple array of numbers (List)
    if (Array.isArray(value) && (value.length === 0 || typeof value[0] !== 'object')) {
      return (
        <div key={key} className="border border-gray-950/10 rounded-lg overflow-hidden bg-white mb-6">
          <div className="bg-gray-50 px-6 py-3 border-b border-gray-950/10">
            <h4 className="text-sm/6 font-semibold text-gray-950">{fieldInfo.label}</h4>
            {fieldInfo.description && (
              <p className="text-xs/5 text-gray-600 mt-0.5">{fieldInfo.description}</p>
            )}
          </div>
          <div className="p-6">
            <div className="space-y-3">
              {value.map((item: any, idx: number) => (
                <div key={idx} className="flex gap-3 items-center">
                  <input
                    type="number"
                    value={item}
                    onChange={(e) => {
                      const newValue = [...value];
                      newValue[idx] = Number(e.target.value);
                      updateFormData(key, newValue);
                    }}
                    step="any"
                    className="flex-1 px-3 py-2 border border-gray-950/10 rounded text-sm focus:outline-none focus:ring-2 focus:ring-gray-950 focus:border-transparent"
                  />
                  <button
                    onClick={() => {
                      const newValue = value.filter((_: any, i: number) => i !== idx);
                      updateFormData(key, newValue);
                    }}
                    className="text-gray-600 hover:text-gray-950 px-2 py-1 text-sm font-medium transition-colors"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
            <button
              onClick={() => {
                updateFormData(key, [...value, 0]);
              }}
              className="mt-4 px-4 py-2 bg-gray-950 text-white rounded-md text-sm font-medium hover:bg-gray-800 transition-colors"
            >
              Add Value
            </button>
          </div>
        </div>
      );
    }

    // Number field
    if (typeof value === 'number') {
      return (
        <div key={key} className="border border-gray-950/10 rounded-lg overflow-hidden bg-white mb-6">
          <div className="bg-gray-50 px-6 py-3 border-b border-gray-950/10">
            <h4 className="text-sm/6 font-semibold text-gray-950">{fieldInfo.label}</h4>
            {fieldInfo.description && (
              <p className="text-xs/5 text-gray-600 mt-0.5">{fieldInfo.description}</p>
            )}
          </div>
          <div className="p-6">
            <input
              type="number"
              value={value}
              onChange={(e) => updateFormData(key, Number(e.target.value))}
              step="0.001"
              className="w-full px-3 py-2 border border-gray-950/10 rounded text-sm focus:outline-none focus:ring-2 focus:ring-gray-950 focus:border-transparent"
            />
          </div>
        </div>
      );
    }

    // String field
    if (typeof value === 'string') {
      return (
        <div key={key} className="border border-gray-950/10 rounded-lg overflow-hidden bg-white mb-6">
          <div className="bg-gray-50 px-6 py-3 border-b border-gray-950/10">
            <h4 className="text-sm/6 font-semibold text-gray-950">{fieldInfo.label}</h4>
            {fieldInfo.description && (
              <p className="text-xs/5 text-gray-600 mt-0.5">{fieldInfo.description}</p>
            )}
          </div>
          <div className="p-6">
            <input
              type="text"
              value={value}
              onChange={(e) => updateFormData(key, e.target.value)}
              className="w-full px-3 py-2 border border-gray-950/10 rounded text-sm focus:outline-none focus:ring-2 focus:ring-gray-950 focus:border-transparent"
            />
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="space-y-0">
      {Object.keys(formData).map((key) => renderField(key, formData[key]))}
    </div>
  );
}

