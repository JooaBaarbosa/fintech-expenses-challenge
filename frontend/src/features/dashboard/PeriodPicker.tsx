import type { DateRange } from '../../types/api'
import { currentMonthRange } from '../../utils/format'

interface PeriodPickerProps {
  range: DateRange
  onChange(range: DateRange): void
}

export function PeriodPicker({ range, onChange }: PeriodPickerProps) {
  return (
    <div className="filters">
      <div className="field">
        <label htmlFor="period-start">De</label>
        <input
          id="period-start"
          type="date"
          value={range.startDate ?? ''}
          max={range.endDate}
          onChange={(event) =>
            onChange({ ...range, startDate: event.target.value || undefined })
          }
        />
      </div>
      <div className="field">
        <label htmlFor="period-end">Até</label>
        <input
          id="period-end"
          type="date"
          value={range.endDate ?? ''}
          min={range.startDate}
          onChange={(event) => onChange({ ...range, endDate: event.target.value || undefined })}
        />
      </div>
      <button
        type="button"
        className="button button-ghost"
        onClick={() => onChange(currentMonthRange())}
      >
        Mês atual
      </button>
    </div>
  )
}
