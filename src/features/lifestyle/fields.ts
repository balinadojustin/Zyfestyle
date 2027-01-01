import type { Field } from '../../components/FormModal'
import { ACTIVITY_SUGGESTIONS, DRINK_TYPES, DRINK_UNITS, MEAL_TYPES } from '../../config/categories'

const when: Field = { name: 'happened_at', label: 'Date and time', type: 'datetime', required: true }
const who: Field = { name: 'person_id', label: 'Who', type: 'person', allowBoth: true }
const cost: Field = { name: 'cost', label: 'Estimated cost ₱', type: 'number', min: 0 }

export const LOG_FIELDS: Record<'meal' | 'drink' | 'activity', Field[]> = {
  meal: [
    { name: 'name', label: 'Meal name', required: true },
    { name: 'type', label: 'Meal', type: 'select', options: MEAL_TYPES },
    who, when,
    { name: 'notes', label: 'Food description', type: 'textarea' },
    { name: 'location', label: 'Location' }, cost,
    { name: 'photo_path', label: 'Photo', type: 'photo' },
  ],
  drink: [
    { name: 'name', label: 'Drink name', required: true },
    { name: 'type', label: 'Type', type: 'select', options: DRINK_TYPES },
    who,
    { name: 'quantity', label: 'Quantity', type: 'number', default: 1, required: true },
    { name: 'unit', label: 'Unit', type: 'select', options: DRINK_UNITS },
    when, cost,
  ],
  activity: [
    { name: 'name', label: 'Activity', required: true, suggestions: ACTIVITY_SUGGESTIONS },
    { name: 'minutes', label: 'Duration (minutes)', type: 'number', step: '1', required: true },
    who, when,
    { name: 'notes', label: 'Notes', type: 'textarea' },
  ],
}
export function validateLog(v: Record<string, any>) {
  if (v.quantity != null && v.quantity <= 0) return 'Quantity must be more than zero.'
  if (v.minutes != null && !(Number.isInteger(v.minutes) && v.minutes >= 1 && v.minutes <= 1440)) return 'Duration must be 1 to 1440 whole minutes.'
}
